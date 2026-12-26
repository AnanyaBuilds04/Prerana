from typing import Optional
from fastapi import APIRouter, HTTPException

from app.database import db
from app.schemas import StudentProfile

router = APIRouter(prefix="/api/students", tags=["Students"])


@router.get("/me", response_model=Optional[StudentProfile])
def get_current_student() -> Optional[StudentProfile]:
    """Return the single active student profile (no login required)."""
    return db.get_current_student()


@router.put("/me", response_model=StudentProfile)
def update_current_student(profile: StudentProfile) -> StudentProfile:
    """Create or update the active student profile."""
    return db.upsert_current_student(profile)


@router.post("/demo/{persona_id}", response_model=StudentProfile)
def load_demo_student(persona_id: str = "demo-ananya") -> StudentProfile:
    """Switch the active student to one of the seeded demo personas."""
    student = db.activate_demo_student(persona_id)
    if not student:
        raise HTTPException(status_code=404, detail=f"Demo persona '{persona_id}' not found")
    return student


@router.post("/reset")
def reset_demo_profile() -> dict:
    """Clear the active student session and its saved/applied selections."""
    db.reset_current_student()
    return {"status": "reset"}
