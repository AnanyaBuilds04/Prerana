from typing import Optional
from fastapi import APIRouter, Depends, HTTPException

from app.auth import AuthenticatedUser, require_authenticated_user
from app.database import db
from app.schemas import StudentProfile

router = APIRouter(prefix="/api/students", tags=["Students"])


@router.get("/me", response_model=Optional[StudentProfile])
def get_current_student(
    user: AuthenticatedUser = Depends(require_authenticated_user),
) -> Optional[StudentProfile]:
    """Return the profile belonging to the verified logged-in user, or None before onboarding."""
    return db.get_student_by_id(user.id)


@router.put("/me", response_model=StudentProfile)
def update_current_student(
    profile: StudentProfile,
    user: AuthenticatedUser = Depends(require_authenticated_user),
) -> StudentProfile:
    """Create or update only the authenticated user's profile; never trusts frontend-supplied IDs."""
    scoped_profile = profile.model_copy(
        update={
            "id": user.id,
            "email": profile.email or user.email,
        }
    )
    return db.upsert_current_student(scoped_profile, is_demo=False)


@router.get("/demo/{persona_id}", response_model=StudentProfile)
def get_demo_student_template(persona_id: str = "demo-ananya") -> StudentProfile:
    """Return a read-only demo persona without modifying any database accounts."""
    student = db.get_demo_persona(persona_id)
    if not student:
        raise HTTPException(status_code=404, detail=f"Demo persona '{persona_id}' not found")
    return student


@router.post("/reset")
def reset_authenticated_student(
    user: AuthenticatedUser = Depends(require_authenticated_user),
) -> dict:
    """Delete only the verified authenticated user's own profile and saved/applied items."""
    db.reset_current_student(profile_id=user.id)
    return {"status": "reset"}
