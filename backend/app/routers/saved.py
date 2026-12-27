from typing import List, Optional
from fastapi import APIRouter, Header, HTTPException

from app.database import db
from app.schemas import NotificationItem, StudentProfile
from app.services.date_utils import format_days_left_label, get_days_left
from app.services.matching_service import evaluate_matches_batch

router = APIRouter(prefix="/api", tags=["Saved, Applications & Notifications"])


def _get_student_from_header(x_profile_id: Optional[str]) -> Optional[StudentProfile]:
    if not x_profile_id or not x_profile_id.strip():
        return None
    return db.get_student_by_id(x_profile_id.strip())


def _require_student_id(x_profile_id: Optional[str]) -> str:
    student = _get_student_from_header(x_profile_id)
    if not student:
        raise HTTPException(status_code=404, detail="No active student profile")
    return student.id


@router.get("/saved", response_model=List[str])
def get_saved_opportunity_ids(
    x_profile_id: Optional[str] = Header(default=None, alias="X-Profile-Id"),
) -> List[str]:
    student = _get_student_from_header(x_profile_id)
    if not student:
        return []
    return db.get_saved_ids(student.id)


@router.post("/saved/{opportunity_id}", response_model=List[str])
def save_opportunity(
    opportunity_id: str,
    x_profile_id: Optional[str] = Header(default=None, alias="X-Profile-Id"),
) -> List[str]:
    student_id = _require_student_id(x_profile_id)
    if not db.get_opportunity_by_id(opportunity_id):
        raise HTTPException(status_code=404, detail="Opportunity not found")
    return db.save_opportunity(student_id, opportunity_id)


@router.delete("/saved/{opportunity_id}", response_model=List[str])
def unsave_opportunity(
    opportunity_id: str,
    x_profile_id: Optional[str] = Header(default=None, alias="X-Profile-Id"),
) -> List[str]:
    student_id = _require_student_id(x_profile_id)
    return db.unsave_opportunity(student_id, opportunity_id)


@router.get("/applications", response_model=List[str])
def get_applied_opportunity_ids(
    x_profile_id: Optional[str] = Header(default=None, alias="X-Profile-Id"),
) -> List[str]:
    student = _get_student_from_header(x_profile_id)
    if not student:
        return []
    return db.get_applied_ids(student.id)


@router.post("/applications/{opportunity_id}", response_model=List[str])
def apply_opportunity(
    opportunity_id: str,
    x_profile_id: Optional[str] = Header(default=None, alias="X-Profile-Id"),
) -> List[str]:
    student_id = _require_student_id(x_profile_id)
    if not db.get_opportunity_by_id(opportunity_id):
        raise HTTPException(status_code=404, detail="Opportunity not found")
    return db.apply_opportunity(student_id, opportunity_id)


@router.get("/notifications", response_model=List[NotificationItem])
def get_notifications(
    x_profile_id: Optional[str] = Header(default=None, alias="X-Profile-Id"),
) -> List[NotificationItem]:
    student = _get_student_from_header(x_profile_id)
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
            id="notif-welcome",
            title="Welcome to PRERANA",
            message="FastAPI + ML matching engine connected. Deadlines and reminders are active.",
            type="system",
            timestamp="1 day ago",
            read=True,
        )
    )
    return notifs
