import smtplib
import ssl
from email.message import EmailMessage
from typing import List

from app.config import settings
from app.database import db
from app.schemas import Opportunity, ReminderTriggerResponse, StudentProfile
from app.services.date_utils import format_days_left_label, get_days_left, get_today_ist


def _build_reminder_email(
    student: StudentProfile, urgent_opps: List[Opportunity]
) -> EmailMessage:
    msg = EmailMessage()
    msg["Subject"] = (
        f"PRERANA Deadline Reminder: {len(urgent_opps)} saved "
        f"opportunit{'y' if len(urgent_opps) == 1 else 'ies'} closing soon"
    )
    msg["From"] = settings.SMTP_FROM_EMAIL
    msg["To"] = student.email or ""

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
        ]
    )
    msg.set_content("\n".join(lines))
    return msg


def _send_smtp_email(msg: EmailMessage) -> None:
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


def send_daily_deadline_reminders() -> ReminderTriggerResponse:
    """
    Send daily deadline reminders for saved opportunities closing within REMINDER_WINDOW_DAYS.
    Checks deadline_reminder_logs so each (student, opportunity, date) is sent at most once per day.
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
            message="No student profile has an email address set yet.",
        )

    opportunities = {o.id: o for o in db.list_opportunities(approval_status="approved")}
    total_sent = 0
    total_skipped = 0
    notified_ids: List[str] = []
    last_recipient = None
    delivery_mode = "smtp" if settings.is_smtp_configured else "dry_run_logged"

    for student in students:
        if not student.email:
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

        msg = _build_reminder_email(student, to_notify)
        status_label = "sent"

        if settings.is_smtp_configured:
            try:
                _send_smtp_email(msg)
                status_label = "sent"
            except Exception as exc:
                print(f"[REMINDER] SMTP send failed for {student.email}: {exc}")
                status_label = "failed_smtp"
                delivery_mode = "smtp_error"
        else:
            print(
                f"[REMINDER DRY-RUN] Would email {student.email} about: "
                f"{[o.title for o in to_notify]}"
            )
            status_label = "dry_run_logged"

        if status_label in ("sent", "dry_run_logged"):
            for opp in to_notify:
                db.log_reminder_sent(
                    student_id=student.id,
                    opportunity_id=opp.id,
                    sent_date=today_str,
                    recipient_email=student.email,
                    status=status_label,
                )
                notified_ids.append(opp.id)
            total_sent += len(to_notify)
            last_recipient = student.email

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
