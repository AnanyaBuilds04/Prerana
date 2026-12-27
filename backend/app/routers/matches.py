from typing import List, Optional
from fastapi import APIRouter, Header, HTTPException, Query

from app.database import db
from app.schemas import MatchResult
from app.services.matching_service import evaluate_matches_batch, evaluate_single_match

router = APIRouter(prefix="/api/matches", tags=["Matches"])


def _resolve_student(student_id: Optional[str], x_profile_id: Optional[str]):
    target_id = (student_id or "").strip() or (x_profile_id or "").strip()
    if not target_id:
        return None
    return db.get_student_by_id(target_id)


@router.get("", response_model=List[MatchResult])
def get_matches_for_student(
    student_id: Optional[str] = Query(default=None),
    x_profile_id: Optional[str] = Header(default=None, alias="X-Profile-Id"),
) -> List[MatchResult]:
    """Compute ML + eligibility match results for all approved opportunities."""
    student = _resolve_student(student_id, x_profile_id)
    if not student:
        return []

    opportunities = db.list_opportunities(approval_status="approved")
    return evaluate_matches_batch(student, opportunities)


@router.get("/{opportunity_id}", response_model=MatchResult)
def get_match_for_opportunity(
    opportunity_id: str,
    student_id: Optional[str] = Query(default=None),
    x_profile_id: Optional[str] = Header(default=None, alias="X-Profile-Id"),
) -> MatchResult:
    """Compute ML + eligibility match breakdown for a single opportunity."""
    student = _resolve_student(student_id, x_profile_id)
    if not student:
        raise HTTPException(status_code=404, detail="No active student profile found")

    opp = db.get_opportunity_by_id(opportunity_id)
    if not opp:
        raise HTTPException(
            status_code=404, detail=f"Opportunity '{opportunity_id}' not found"
        )

    return evaluate_single_match(student, opp)
