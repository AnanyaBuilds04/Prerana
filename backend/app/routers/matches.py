from typing import List
from fastapi import APIRouter, Depends, HTTPException

from app.auth import AuthenticatedUser, require_authenticated_user
from app.database import db
from app.schemas import MatchResult, StudentProfile
from app.services.matching_service import evaluate_matches_batch, evaluate_single_match

router = APIRouter(prefix="/api/matches", tags=["Matches"])


@router.get("", response_model=List[MatchResult])
def get_matches_for_student(
    user: AuthenticatedUser = Depends(require_authenticated_user),
) -> List[MatchResult]:
    """Compute ML + eligibility match results strictly for the verified logged-in user."""
    student = db.get_student_by_id(user.id)
    if not student:
        return []

    opportunities = db.list_opportunities(approval_status="approved")
    return evaluate_matches_batch(student, opportunities)


@router.post("/demo", response_model=List[MatchResult])
def evaluate_demo_matches(demo_profile: StudentProfile) -> List[MatchResult]:
    """Stateless ML match scoring for isolated demo preview without touching user accounts."""
    opportunities = db.list_opportunities(approval_status="approved")
    return evaluate_matches_batch(demo_profile, opportunities)


@router.get("/{opportunity_id}", response_model=MatchResult)
def get_match_for_opportunity(
    opportunity_id: str,
    user: AuthenticatedUser = Depends(require_authenticated_user),
) -> MatchResult:
    """Compute ML + eligibility match breakdown strictly for the verified logged-in user."""
    student = db.get_student_by_id(user.id)
    if not student:
        raise HTTPException(status_code=404, detail="No active student profile found")

    opp = db.get_opportunity_by_id(opportunity_id)
    if not opp:
        raise HTTPException(
            status_code=404, detail=f"Opportunity '{opportunity_id}' not found"
        )

    return evaluate_single_match(student, opp)
