from fastapi import APIRouter

from app.config import settings
from app.database import db
from app.schemas import ReminderTriggerResponse
from app.services.reminder_service import send_daily_deadline_reminders

router = APIRouter(prefix="/api/reminders", tags=["Email Reminders"])


@router.post("/send-daily", response_model=ReminderTriggerResponse)
def trigger_daily_reminders() -> ReminderTriggerResponse:
    """
    Manually trigger the daily deadline reminder job for saved opportunities.
    Duplicate reminders for the same student, opportunity, and date are automatically skipped.
    """
    return send_daily_deadline_reminders()


@router.get("/status")
def get_reminder_status() -> dict:
    return {
        "schedulerEnabled": settings.ENABLE_SCHEDULER,
        "cronTime": f"{settings.REMINDER_CRON_HOUR:02d}:{settings.REMINDER_CRON_MINUTE:02d}",
        "windowDays": settings.REMINDER_WINDOW_DAYS,
        "smtpConfigured": settings.is_smtp_configured,
        "recentLogs": db.list_reminder_logs(limit=20),
    }
