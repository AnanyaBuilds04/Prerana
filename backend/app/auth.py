from typing import Optional
from fastapi import Header, HTTPException, status
from pydantic import BaseModel

from app.database import db


class AuthenticatedUser(BaseModel):
    id: str
    email: Optional[str] = None
    email_confirmed: bool = False


def _parse_supabase_user(user) -> Optional[AuthenticatedUser]:
    if not user or not getattr(user, "id", None):
        return None
    confirmed = bool(
        getattr(user, "email_confirmed_at", None) or getattr(user, "confirmed_at", None)
    )
    return AuthenticatedUser(
        id=str(user.id),
        email=getattr(user, "email", None),
        email_confirmed=confirmed,
    )


def _extract_bearer_token(authorization: Optional[str]) -> Optional[str]:
    if not authorization:
        return None
    parts = authorization.strip().split(" ", 1)
    if len(parts) != 2 or parts[0].lower() != "bearer":
        return None
    token = parts[1].strip()
    return token or None


def verify_supabase_token(token: str) -> AuthenticatedUser:
    """
    Verify a Supabase Auth JWT using Supabase Auth.
    In unit tests with local SQLite fallback, tests may patch `verify_supabase_token`.
    Never trusts client-supplied user IDs without token verification.
    """
    if not db.supabase:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication service is not configured",
            headers={"WWW-Authenticate": "Bearer"},
        )

    try:
        user_response = db.supabase.auth.get_user(token)
        parsed = _parse_supabase_user(getattr(user_response, "user", None))
        if not parsed:
            raise ValueError("Missing user in token verification response")
        return parsed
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
    Used right before sending notification/reminder emails so only confirmed Auth emails are used.
    """
    if not user_id or not db.supabase:
        return None
    try:
        user_response = db.supabase.auth.admin.get_user_by_id(user_id)
        return _parse_supabase_user(getattr(user_response, "user", None))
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
