from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query

from app.auth import AuthenticatedUser, get_optional_authenticated_user
from app.database import db
from app.schemas import Opportunity
from app.services.date_utils import get_days_left, is_opportunity_expired
from app.services.matching_service import evaluate_matches_batch
from app.services.nlp_service import terms_match

router = APIRouter(prefix="/api/opportunities", tags=["Opportunities"])


@router.get("", response_model=List[Opportunity])
def list_opportunities(
    q: Optional[str] = Query(default=None),
    type: Optional[str] = Query(default=None),
    mode: Optional[str] = Query(default=None),
    location: Optional[str] = Query(default=None),
    skills: Optional[str] = Query(default=None),
    min_match: Optional[int] = Query(default=None),
    deadline_within: Optional[str] = Query(default=None),
    sort: Optional[str] = Query(default="match"),
    user: Optional[AuthenticatedUser] = Depends(get_optional_authenticated_user),
) -> List[Opportunity]:
    """List approved opportunities with search, filter, NLP skill matching, and ML match sorting."""
    items = db.list_opportunities(approval_status="approved")

    if q and q.strip():
        query_lower = q.strip().lower()
        items = [
            opp
            for opp in items
            if query_lower in opp.title.lower()
            or query_lower in opp.organization.lower()
            or query_lower in opp.description.lower()
            or any(
                query_lower in s.lower() or terms_match(q, s)
                for s in opp.skillsRequired
            )
            or any(
                query_lower in t.lower() or terms_match(q, t)
                for t in opp.interestsTags
            )
        ]

    if type and type.strip():
        allowed_types = {t.strip().lower() for t in type.split(",") if t.strip()}
        items = [opp for opp in items if opp.type.lower() in allowed_types]

    if mode and mode.strip():
        allowed_modes = {m.strip().lower() for m in mode.split(",") if m.strip()}
        items = [opp for opp in items if opp.mode.lower() in allowed_modes]

    if location and location.strip():
        loc = location.strip().lower()
        items = [
            opp
            for opp in items
            if loc in opp.location.lower()
            or (loc == "remote" and opp.mode.lower() == "remote")
        ]

    if skills and skills.strip():
        req_skills = [s.strip() for s in skills.split(",") if s.strip()]
        items = [
            opp
            for opp in items
            if any(
                terms_match(req_skill, opp_skill)
                for req_skill in req_skills
                for opp_skill in opp.skillsRequired
            )
        ]

    if deadline_within and deadline_within != "any":
        if deadline_within == "7":
            max_days = 7
        elif deadline_within == "30":
            max_days = 30
        else:
            try:
                max_days = int(deadline_within)
            except ValueError:
                max_days = 9999
        filtered_items = []
        for opp in items:
            days = get_days_left(opp.deadline)
            if days is not None and 0 <= days <= max_days:
                filtered_items.append(opp)
        items = filtered_items

    student = db.get_student_by_id(user.id) if user else None
    score_map = {}
    if student and items:
        matches = evaluate_matches_batch(student, items)
        score_map = {m.opportunityId: m.score for m in matches}

        if min_match is not None and min_match > 0:
            items = [opp for opp in items if score_map.get(opp.id, 0) >= min_match]

    if sort == "deadline":
        def _deadline_sort_key(opp: Opportunity):
            days = get_days_left(opp.deadline)
            return (0, days) if days is not None else (1, 999999)
        items.sort(key=_deadline_sort_key)
    elif sort == "newest":
        items.sort(key=lambda o: (o.postedAt or o.dateChecked or ""), reverse=True)
    elif student and (not sort or sort == "match"):
        items.sort(key=lambda o: score_map.get(o.id, 0), reverse=True)
    elif not sort or sort == "match":
        def _default_deadline_sort_key(opp: Opportunity):
            days = get_days_left(opp.deadline)
            return (0, days) if days is not None else (1, 999999)
        items.sort(key=_default_deadline_sort_key)

    return items


@router.get("/{opp_id}", response_model=Opportunity)
def get_opportunity_by_id(opp_id: str) -> Opportunity:
    opp = db.get_opportunity_by_id(opp_id)
    if not opp or is_opportunity_expired(opp.deadline):
        raise HTTPException(status_code=404, detail=f"Opportunity '{opp_id}' not found")
    return opp
