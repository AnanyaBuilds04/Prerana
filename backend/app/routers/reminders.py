from fastapi import APIRouter, Depends

from app.auth import AuthenticatedUser, require_authenticated_user
from app.config import settings
from app.database import db
from app.schemas import ReminderTriggerResponse
from app.services.reminder_service import send_daily_deadline_reminders

router = APIRouter(prefix="/api/reminders", tags=["Email Reminders"])


@router.post("/send-daily", response_model=ReminderTriggerResponse)
def trigger_daily_reminders(
    _user: AuthenticatedUser = Depends(require_authenticated_user),
) -> ReminderTriggerResponse:
    """
    Trigger the daily deadline reminder job for saved opportunities.
    Requires an authenticated user session.
    """
    return send_daily_deadline_reminders()


@router.get("/status")
def get_reminder_status(
    user: AuthenticatedUser = Depends(require_authenticated_user),
) -> dict:
    return {
        "schedulerEnabled": settings.ENABLE_SCHEDULER,
        "cronTime": f"{settings.REMINDER_CRON_HOUR:02d}:{settings.REMINDER_CRON_MINUTE:02d}",
        "windowDays": settings.REMINDER_WINDOW_DAYS,
        "smtpConfigured": settings.is_smtp_configured,
        "recentLogs": db.list_reminder_logs(limit=20, student_id=user.id),
    }
