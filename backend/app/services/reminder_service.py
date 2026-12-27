import smtplib
import ssl
from email.message import EmailMessage
from typing import List, Optional

from app.auth import create_unsubscribe_token, get_supabase_auth_user_by_id
from app.config import settings
from app.database import db, is_placeholder_email
from app.schemas import Opportunity, ReminderTriggerResponse, StudentProfile
from app.services.date_utils import format_days_left_label, get_days_left, get_today_ist


def build_unsubscribe_url(student_id: str) -> str:
    token = create_unsubscribe_token(student_id)
    return f"{settings.public_base_url}/api/reminders/unsubscribe?token={token}"


def resolve_verified_recipient_email(student_id: str) -> Optional[str]:
    """
    Verify right before sending any notification/reminder email that:
    1. The account is NOT a demo account (`is_demo == False` and not demo prefix/ID).
    2. The user has NOT unsubscribed from deadline reminders.
    3. The account exists in Supabase Auth and its Auth email is not a placeholder.
    Email address always comes from Supabase Auth (never a typed or demo profile email).
    """
    if db.is_demo_student(student_id):
        return None

    if db.is_student_unsubscribed(student_id):
        return None

    auth_user = get_supabase_auth_user_by_id(student_id)
    if not auth_user or auth_user.email_unsubscribed:
        return None

    auth_email = (auth_user.email or "").strip()
    if is_placeholder_email(auth_email):
        return None

    return auth_email


def _build_reminder_email(
    student: StudentProfile,
    urgent_opps: List[Opportunity],
    recipient_email: str,
    unsubscribe_url: Optional[str] = None,
) -> EmailMessage:
    unsub_link = unsubscribe_url or build_unsubscribe_url(student.id)
    msg = EmailMessage()
    msg["Subject"] = (
        f"PRERANA Deadline Reminder: {len(urgent_opps)} saved "
        f"opportunit{'y' if len(urgent_opps) == 1 else 'ies'} closing soon"
    )
    msg["From"] = settings.SMTP_FROM_EMAIL
    msg["To"] = recipient_email
    msg["List-Unsubscribe"] = f"<{unsub_link}>"

    lines = [
        f"Hi {student.name},",
        "",
        f"You have {len(urgent_opps)} saved opportunity/opportunities closing within the next {settings.REMINDER_WINDOW_DAYS} days:",
        "",
    ]
    for opp in urgent_opps:
        days = get_days_left(opp.deadline)
        due_text = format_days_left_label(days)
        deadline_suffix = f" ({opp.deadline})" if opp.deadline else ""
        lines.append(f"- {opp.title} ({opp.organization}) — {due_text}{deadline_suffix}")
        lines.append(f"  Apply link: {opp.officialUrl or opp.applyUrl}")
        lines.append("")

    lines.extend(
        [
            "Log into PRERANA to review your eligibility breakdown and submit on time.",
            "",
            "— PRERANA Opportunity Intelligence",
            f"Unsubscribe from reminder emails: {unsub_link}",
        ]
    )
    msg.set_content("\n".join(lines))
    return msg


def _send_smtp_email(msg: EmailMessage) -> None:
    recipient = str(msg["To"] or "").strip()
    if is_placeholder_email(recipient):
        raise ValueError(f"Refusing to send email to invalid or placeholder address: {recipient!r}")
    context = ssl.create_default_context()
    with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=15) as server:
        server.ehlo()
        if settings.SMTP_USE_TLS:
            server.starttls(context=context)
            server.ehlo()
        server.login(
            settings.SMTP_USER.strip(),
            settings.SMTP_PASSWORD.replace(" ", "").strip(),
        )
        server.send_message(msg)


def send_verified_notification_email(student_id: str, msg: EmailMessage) -> Optional[str]:
    """
    Central guard for all notification emails: verifies immediately before sending that the account
    is a real (non-demo) Supabase Auth user, not unsubscribed, with a valid Auth email.
    Returns delivery status ('sent', 'dry_run_logged', 'failed_smtp') or None if skipped.
    """
    verified_email = resolve_verified_recipient_email(student_id)
    if not verified_email:
        return None

    if "To" in msg:
        del msg["To"]
    msg["To"] = verified_email

    unsub_link = build_unsubscribe_url(student_id)
    if "List-Unsubscribe" not in msg:
        msg["List-Unsubscribe"] = f"<{unsub_link}>"

    if settings.is_smtp_configured:
        try:
            _send_smtp_email(msg)
            return "sent"
        except Exception as exc:
            print(f"[REMINDER] SMTP send failed for {verified_email}: {exc}")
            return "failed_smtp"

    print(f"[REMINDER DRY-RUN] Would email {verified_email}: {msg['Subject']}")
    return "dry_run_logged"


def send_daily_deadline_reminders() -> ReminderTriggerResponse:
    """
    Send daily deadline reminders ONLY to real logged-in Supabase Auth accounts
    that are not demo accounts and have not unsubscribed.
    """
    today_ist = get_today_ist()
    today_str = today_ist.isoformat()
    students = db.list_students_with_email()

    if not students:
        return ReminderTriggerResponse(
            sentCount=0,
            skippedDuplicates=0,
            mode="no_email_configured",
            recipientEmail=None,
            opportunitiesNotified=[],
            message="No real user profile is currently eligible for email reminders.",
        )

    opportunities = {o.id: o for o in db.list_opportunities(approval_status="approved")}
    total_sent = 0
    total_skipped = 0
    notified_ids: List[str] = []
    last_recipient = None
    delivery_mode = "smtp" if settings.is_smtp_configured else "dry_run_logged"

    for student in students:
        # Check right before sending: not demo, not unsubscribed, and uses Supabase Auth email
        verified_email = resolve_verified_recipient_email(student.id)
        if not verified_email:
            continue

        saved_ids = db.get_saved_ids(student.id)
        if not saved_ids:
            continue

        to_notify: List[Opportunity] = []
        for opp_id in saved_ids:
            opp = opportunities.get(opp_id)
            if not opp:
                continue
            days = get_days_left(opp.deadline, today=today_ist)
            if days is not None and 0 <= days <= settings.REMINDER_WINDOW_DAYS:
                if db.was_reminder_sent_today(student.id, opp_id, today_str):
                    total_skipped += 1
                else:
                    to_notify.append(opp)

        if not to_notify:
            continue

        msg = _build_reminder_email(student, to_notify, recipient_email=verified_email)
        status_label = send_verified_notification_email(student.id, msg)
        if not status_label:
            continue
        if status_label == "failed_smtp":
            delivery_mode = "smtp_error"

        if status_label in ("sent", "dry_run_logged"):
            for opp in to_notify:
                db.log_reminder_sent(
                    student_id=student.id,
                    opportunity_id=opp.id,
                    sent_date=today_str,
                    recipient_email=verified_email,
                    status=status_label,
                )
                notified_ids.append(opp.id)
            total_sent += len(to_notify)
            last_recipient = verified_email

    return ReminderTriggerResponse(
        sentCount=total_sent,
        skippedDuplicates=total_skipped,
        mode=delivery_mode,
        recipientEmail=last_recipient,
        opportunitiesNotified=notified_ids,
        message=(
            f"Processed daily deadline reminders ({delivery_mode}): "
            f"{total_sent} sent, {total_skipped} duplicate(s) skipped today."
        ),
    )
