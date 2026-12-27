from fastapi import APIRouter, Depends, Query
from fastapi.responses import HTMLResponse

from app.auth import AuthenticatedUser, require_authenticated_user, verify_unsubscribe_token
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
        "unsubscribed": db.is_student_unsubscribed(user.id) or user.email_unsubscribed,
        "recentLogs": db.list_reminder_logs(limit=20, student_id=user.id),
    }


@router.get("/unsubscribe", response_class=HTMLResponse, include_in_schema=False)
def unsubscribe_from_reminders(token: str = Query(default="")) -> HTMLResponse:
    """Allow users to unsubscribe from deadline reminder emails via the signed email link."""
    user_id = verify_unsubscribe_token(token)
    if not user_id or not db.set_student_unsubscribed(user_id, True):
        return HTMLResponse(
            content="""
            <!doctype html>
            <html>
              <head><title>PRERANA — Unsubscribe</title></head>
              <body style="font-family: Georgia, serif; background:#FAF7F2; color:#2D241E; padding:48px 20px; text-align:center;">
                <div style="max-width:480px; margin:0 auto; background:#FFFFFF; border:1px solid #E8DFD3; border-radius:20px; padding:32px;">
                  <h1 style="margin-top:0;">Invalid or Expired Link</h1>
                  <p style="font-family: system-ui, sans-serif; color:#6D5F53; font-size:14px;">
                    We could not verify this unsubscribe link.
                  </p>
                  <a href="/" style="display:inline-block; margin-top:16px; padding:10px 20px; background:#8B5E3C; color:#fff; border-radius:10px; text-decoration:none; font-family: system-ui, sans-serif; font-size:13px; font-weight:600;">
                    Return to PRERANA
                  </a>
                </div>
              </body>
            </html>
            """,
            status_code=400,
        )

    return HTMLResponse(
        content="""
        <!doctype html>
        <html>
          <head><title>PRERANA — Unsubscribed</title></head>
          <body style="font-family: Georgia, serif; background:#FAF7F2; color:#2D241E; padding:48px 20px; text-align:center;">
            <div style="max-width:480px; margin:0 auto; background:#FFFFFF; border:1px solid #E8DFD3; border-radius:20px; padding:32px;">
              <h1 style="margin-top:0;">You're unsubscribed</h1>
              <p style="font-family: system-ui, sans-serif; color:#6D5F53; font-size:14px; line-height:1.5;">
                You will no longer receive deadline reminder emails from PRERANA.
              </p>
              <a href="/" style="display:inline-block; margin-top:16px; padding:10px 20px; background:#8B5E3C; color:#fff; border-radius:10px; text-decoration:none; font-family: system-ui, sans-serif; font-size:13px; font-weight:600;">
                Return to PRERANA
              </a>
            </div>
          </body>
        </html>
        """,
        status_code=200,
    )
