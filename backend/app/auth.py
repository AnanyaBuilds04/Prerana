import base64
import hashlib
import hmac
import threading
from functools import lru_cache
from typing import Optional

import httpx
import jwt
from fastapi import Header, HTTPException, status
from jwt import PyJWKClient
from pydantic import BaseModel

from app.config import settings
from app.database import db

_SUPABASE_AUTH_LOCK = threading.Lock()


class AuthenticatedUser(BaseModel):
    id: str
    email: Optional[str] = None
    email_unsubscribed: bool = False


def _parse_supabase_user(user) -> Optional[AuthenticatedUser]:
    if not user or not getattr(user, "id", None):
        return None
    metadata = getattr(user, "user_metadata", None) or {}
    return AuthenticatedUser(
        id=str(user.id),
        email=getattr(user, "email", None),
        email_unsubscribed=bool(metadata.get("email_reminders_unsubscribed", False)),
    )


def _extract_bearer_token(authorization: Optional[str]) -> Optional[str]:
    if not authorization:
        return None
    parts = authorization.strip().split(" ", 1)
    if len(parts) != 2 or parts[0].lower() != "bearer":
        return None
    token = parts[1].strip()
    return token or None


@lru_cache(maxsize=4)
def _get_jwks_client(supabase_url: str) -> PyJWKClient:
    jwks_url = f"{supabase_url.rstrip('/')}/auth/v1/.well-known/jwks.json"
    return PyJWKClient(jwks_url, cache_keys=True)


def verify_supabase_token(token: str) -> AuthenticatedUser:
    """
    Verify a Supabase Auth JWT cleanly and thread-safely:
    1. Prefer Supabase's official JWKS endpoint (ES256/RS256) with PyJWT.
    2. Fall back to a thread-safe `/auth/v1/user` verification call if needed.
    Never trusts client-supplied user IDs without token verification.
    """
    if not db.supabase:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication service is not configured",
            headers={"WWW-Authenticate": "Bearer"},
        )

    base_url = settings.SUPABASE_URL.rstrip("/")

    # Primary fast path: thread-safe JWKS signature verification
    try:
        header = jwt.get_unverified_header(token)
        alg = str(header.get("alg") or "")
        if alg in ("ES256", "RS256", "EdDSA") and header.get("kid"):
            signing_key = _get_jwks_client(base_url).get_signing_key_from_jwt(token)
            payload = jwt.decode(
                token,
                signing_key.key,
                algorithms=[alg],
                audience="authenticated",
                issuer=f"{base_url}/auth/v1",
            )
            uid = str(payload.get("sub") or "").strip()
            if not uid:
                raise ValueError("Token missing sub claim")
            meta = payload.get("user_metadata") or {}
            return AuthenticatedUser(
                id=uid,
                email=payload.get("email"),
                email_unsubscribed=bool(meta.get("email_reminders_unsubscribed", False)),
            )
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired authentication token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    except HTTPException:
        raise
    except Exception:
        # Clear cached JWKS keys once or fall through to authoritative /auth/v1/user check
        _get_jwks_client.cache_clear()

    # Fallback path: dedicated per-request httpx call (safe across FastAPI worker threads)
    try:
        api_key = settings.SUPABASE_ANON_KEY.strip() or settings.SUPABASE_SERVICE_ROLE_KEY.strip()
        resp = httpx.get(
            f"{base_url}/auth/v1/user",
            headers={"Authorization": f"Bearer {token}", "apikey": api_key},
            timeout=10.0,
        )
        if resp.status_code != 200:
            raise ValueError(f"Supabase auth returned {resp.status_code}")
        data = resp.json()
        uid = str(data.get("id") or "").strip()
        if not uid:
            raise ValueError("Missing id in user response")
        meta = data.get("user_metadata") or {}
        return AuthenticatedUser(
            id=uid,
            email=data.get("email"),
            email_unsubscribed=bool(meta.get("email_reminders_unsubscribed", False)),
        )
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired authentication token",
            headers={"WWW-Authenticate": "Bearer"},
        )


def get_supabase_auth_user_by_id(user_id: str) -> Optional[AuthenticatedUser]:
    """
    Look up an account directly in Supabase Auth by UUID.
    Used right before sending reminder/notification emails so only real Auth emails are used.
    """
    if not user_id or not db.supabase:
        return None
    try:
        with _SUPABASE_AUTH_LOCK:
            user_response = db.supabase.auth.admin.get_user_by_id(user_id)
        return _parse_supabase_user(getattr(user_response, "user", None))
    except Exception:
        return None


def _sign_unsubscribe_payload(encoded_uid: str) -> str:
    digest = hmac.new(
        settings.unsubscribe_signing_key.encode("utf-8"),
        encoded_uid.encode("utf-8"),
        hashlib.sha256,
    ).digest()
    return base64.urlsafe_b64encode(digest).decode("ascii").rstrip("=")


def create_unsubscribe_token(user_id: str) -> str:
    encoded_uid = base64.urlsafe_b64encode(user_id.encode("utf-8")).decode("ascii").rstrip("=")
    sig = _sign_unsubscribe_payload(encoded_uid)
    return f"{encoded_uid}.{sig}"


def verify_unsubscribe_token(token: str) -> Optional[str]:
    if not token or "." not in token:
        return None
    try:
        encoded_uid, provided_sig = token.strip().split(".", 1)
        expected_sig = _sign_unsubscribe_payload(encoded_uid)
        if not hmac.compare_digest(provided_sig, expected_sig):
            return None
        padded = encoded_uid + "=" * (-len(encoded_uid) % 4)
        user_id = base64.urlsafe_b64decode(padded.encode("ascii")).decode("utf-8").strip()
        return user_id or None
    except Exception:
        return None


def require_authenticated_user(
    authorization: Optional[str] = Header(default=None, alias="Authorization"),
) -> AuthenticatedUser:
    """FastAPI dependency that enforces a valid Supabase Bearer token on private routes."""
    token = _extract_bearer_token(authorization)
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return verify_supabase_token(token)


def get_optional_authenticated_user(
    authorization: Optional[str] = Header(default=None, alias="Authorization"),
) -> Optional[AuthenticatedUser]:
    """Optional auth dependency for public endpoints (opportunities feed)."""
    if not authorization or not authorization.strip():
        return None
    token = _extract_bearer_token(authorization)
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Authorization header format",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return verify_supabase_token(token)
