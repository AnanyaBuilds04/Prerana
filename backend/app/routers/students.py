from typing import Optional
from fastapi import APIRouter, Header, HTTPException

from app.database import db
from app.schemas import StudentProfile

router = APIRouter(prefix="/api/students", tags=["Students"])


def _normalize_profile_id(x_profile_id: Optional[str]) -> Optional[str]:
    if not x_profile_id:
        return None
    cleaned = x_profile_id.strip()
    return cleaned or None


@router.get("/me", response_model=Optional[StudentProfile])
def get_current_student(
    x_profile_id: Optional[str] = Header(default=None, alias="X-Profile-Id"),
) -> Optional[StudentProfile]:
    """Return the student profile for this browser's profile ID, or None for new visitors."""
    profile_id = _normalize_profile_id(x_profile_id)
    if not profile_id:
        return None
    return db.get_student_by_id(profile_id)


@router.put("/me", response_model=StudentProfile)
def update_current_student(
    profile: StudentProfile,
    x_profile_id: Optional[str] = Header(default=None, alias="X-Profile-Id"),
) -> StudentProfile:
    """Create or update the student profile scoped to this browser's profile ID."""
    profile_id = _normalize_profile_id(x_profile_id)
    if profile_id:
        profile.id = profile_id
    return db.upsert_current_student(profile, is_demo=False)


@router.post("/demo/{persona_id}", response_model=StudentProfile)
def load_demo_student(
    persona_id: str = "demo-ananya",
    x_profile_id: Optional[str] = Header(default=None, alias="X-Profile-Id"),
) -> StudentProfile:
    """Clone a demo persona into this browser's own profile ID (only on explicit demo action)."""
    profile_id = _normalize_profile_id(x_profile_id)
    student = db.activate_demo_student(persona_id, browser_profile_id=profile_id)
    if not student:
        raise HTTPException(status_code=404, detail=f"Demo persona '{persona_id}' not found")
    return student


@router.post("/reset")
def reset_demo_profile(
    x_profile_id: Optional[str] = Header(default=None, alias="X-Profile-Id"),
) -> dict:
    """Clear only this browser's profile and its saved/applied selections."""
    profile_id = _normalize_profile_id(x_profile_id)
    db.reset_current_student(profile_id=profile_id)
    return {"status": "reset"}
