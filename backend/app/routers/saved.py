from typing import List
from fastapi import APIRouter, Depends, HTTPException, status

from app.auth import AuthenticatedUser, require_authenticated_user
from app.database import db
from app.schemas import NotificationItem
from app.services.date_utils import format_days_left_label, get_days_left
from app.services.matching_service import evaluate_matches_batch

router = APIRouter(prefix="/api", tags=["Saved, Applications & Notifications"])


def _ensure_student_profile_exists(user_id: str) -> None:
    if not db.get_student_by_id(user_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please complete onboarding before saving or applying to opportunities.",
        )


@router.get("/saved", response_model=List[str])
def get_saved_opportunity_ids(
    user: AuthenticatedUser = Depends(require_authenticated_user),
) -> List[str]:
    return db.get_saved_ids(user.id)


@router.post("/saved/{opportunity_id}", response_model=List[str])
def save_opportunity(
    opportunity_id: str,
    user: AuthenticatedUser = Depends(require_authenticated_user),
) -> List[str]:
    _ensure_student_profile_exists(user.id)
    if not db.get_opportunity_by_id(opportunity_id):
        raise HTTPException(status_code=404, detail="Opportunity not found")
    return db.save_opportunity(user.id, opportunity_id)


@router.delete("/saved/{opportunity_id}", response_model=List[str])
def unsave_opportunity(
    opportunity_id: str,
    user: AuthenticatedUser = Depends(require_authenticated_user),
) -> List[str]:
    return db.unsave_opportunity(user.id, opportunity_id)


@router.get("/applications", response_model=List[str])
def get_applied_opportunity_ids(
    user: AuthenticatedUser = Depends(require_authenticated_user),
) -> List[str]:
    return db.get_applied_ids(user.id)


@router.post("/applications/{opportunity_id}", response_model=List[str])
def apply_opportunity(
    opportunity_id: str,
    user: AuthenticatedUser = Depends(require_authenticated_user),
) -> List[str]:
    _ensure_student_profile_exists(user.id)
    if not db.get_opportunity_by_id(opportunity_id):
        raise HTTPException(status_code=404, detail="Opportunity not found")
    return db.apply_opportunity(user.id, opportunity_id)


@router.get("/notifications", response_model=List[NotificationItem])
def get_notifications(
    user: AuthenticatedUser = Depends(require_authenticated_user),
) -> List[NotificationItem]:
    student = db.get_student_by_id(user.id)
    opportunities = db.list_opportunities(approval_status="approved")
    opp_map = {o.id: o for o in opportunities}
    notifs: List[NotificationItem] = []

    if student:
        saved_ids = db.get_saved_ids(student.id)
        for opp_id in saved_ids:
            opp = opp_map.get(opp_id)
            days = get_days_left(opp.deadline) if opp else None
            if opp and days is not None and 0 <= days <= 7:
                day_label = format_days_left_label(days)
                notifs.append(
                    NotificationItem(
                        id=f"notif-deadline-{opp.id}",
                        title=f"Deadline Urgency: {opp.title}",
                        message=(
                            f"{day_label} ({opp.deadline})! Complete your submission on time."
                            if days > 0
                            else f"{day_label}! Complete your submission on time."
                        ),
                        type="deadline",
                        opportunityId=opp.id,
                        timestamp="Just now",
                        read=False,
                    )
                )

        matches = evaluate_matches_batch(student, opportunities)
        strong_count = sum(1 for m in matches if m.score >= 75)
        notifs.append(
            NotificationItem(
                id="notif-match-weekly",
                title=f"{strong_count} high-fit ML matches waiting",
                message=(
                    f"Based on your {student.branch} profile, the ML model scored "
                    f"{strong_count} opportunities at 75%+ match."
                ),
                type="match",
                timestamp="2 hours ago",
                read=False,
            )
        )

    notifs.append(
        NotificationItem(
            id="notif-sys-live",
            title="Live matching and eligibility active",
            message="All approved opportunities are live-scored against your account profile and real deadlines.",
            type="system",
            timestamp="Today",
            read=True,
        )
    )
    return notifs
