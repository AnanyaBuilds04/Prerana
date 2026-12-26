from typing import List
from fastapi import APIRouter, HTTPException

from app.database import db
from app.schemas import NotificationItem
from app.services.matching_service import evaluate_matches_batch

router = APIRouter(prefix="/api", tags=["Saved, Applications & Notifications"])


def _require_current_student_id() -> str:
    student = db.get_current_student()
    if not student:
        raise HTTPException(status_code=404, detail="No active student profile")
    return student.id


@router.get("/saved", response_model=List[str])
def get_saved_opportunity_ids() -> List[str]:
    student = db.get_current_student()
    if not student:
        return []
    return db.get_saved_ids(student.id)


@router.post("/saved/{opportunity_id}", response_model=List[str])
def save_opportunity(opportunity_id: str) -> List[str]:
    student_id = _require_current_student_id()
    if not db.get_opportunity_by_id(opportunity_id):
        raise HTTPException(status_code=404, detail="Opportunity not found")
    return db.save_opportunity(student_id, opportunity_id)


@router.delete("/saved/{opportunity_id}", response_model=List[str])
def unsave_opportunity(opportunity_id: str) -> List[str]:
    student_id = _require_current_student_id()
    return db.unsave_opportunity(student_id, opportunity_id)


@router.get("/applications", response_model=List[str])
def get_applied_opportunity_ids() -> List[str]:
    student = db.get_current_student()
    if not student:
        return []
    return db.get_applied_ids(student.id)


@router.post("/applications/{opportunity_id}", response_model=List[str])
def apply_opportunity(opportunity_id: str) -> List[str]:
    student_id = _require_current_student_id()
    if not db.get_opportunity_by_id(opportunity_id):
        raise HTTPException(status_code=404, detail="Opportunity not found")
    return db.apply_opportunity(student_id, opportunity_id)


@router.get("/notifications", response_model=List[NotificationItem])
def get_notifications() -> List[NotificationItem]:
    student = db.get_current_student()
    opportunities = db.list_opportunities(approval_status="approved")
    opp_map = {o.id: o for o in opportunities}
    notifs: List[NotificationItem] = []

    if student:
        saved_ids = db.get_saved_ids(student.id)
        for opp_id in saved_ids:
            opp = opp_map.get(opp_id)
            if opp and 0 <= opp.deadlineDaysOffset <= 7:
                day_label = (
                    "today"
                    if opp.deadlineDaysOffset == 0
                    else "tomorrow"
                    if opp.deadlineDaysOffset == 1
                    else f"in {opp.deadlineDaysOffset} days"
                )
                notifs.append(
                    NotificationItem(
                        id=f"notif-deadline-{opp.id}",
                        title=f"Deadline Urgency: {opp.title}",
                        message=f"Applications close {day_label}! Complete your submission on time.",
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
