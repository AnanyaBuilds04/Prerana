from datetime import date, datetime, timedelta, timezone
from typing import Optional

# India Standard Time (UTC+05:30, no daylight saving transitions)
IST_TIMEZONE = timezone(timedelta(hours=5, minutes=30))


def get_today_ist(now_utc: Optional[datetime] = None) -> date:
    """Return today's calendar date in India Standard Time (IST / Asia/Kolkata)."""
    current = now_utc.astimezone(IST_TIMEZONE) if now_utc else datetime.now(IST_TIMEZONE)
    return current.date()


def parse_iso_date(date_str: Optional[str]) -> Optional[date]:
    """Parse a YYYY-MM-DD date string; return None for missing or 'Not specified'."""
    if not date_str:
        return None
    cleaned = str(date_str).strip()
    if not cleaned or cleaned.lower() == "not specified":
        return None
    try:
        return date.fromisoformat(cleaned[:10])
    except ValueError:
        return None


def get_days_left(
    deadline_str: Optional[str], today: Optional[date] = None
) -> Optional[int]:
    """
    Shared function returning whole calendar days left until deadline in IST.
    Returns None when deadline is missing or 'Not specified'.
    """
    target = parse_iso_date(deadline_str)
    if target is None:
        return None
    ref_today = today or get_today_ist()
    return (target - ref_today).days


def is_opportunity_expired(
    deadline_str: Optional[str], today: Optional[date] = None
) -> bool:
    """Return True only when a real deadline date is strictly before today (IST)."""
    days = get_days_left(deadline_str, today=today)
    return days is not None and days < 0


def normalize_deadline_for_db(deadline_str: Optional[str]) -> Optional[str]:
    """Normalize a deadline for DB storage (YYYY-MM-DD or None when Not specified)."""
    parsed = parse_iso_date(deadline_str)
    return parsed.isoformat() if parsed else None


def format_days_left_label(days: Optional[int]) -> str:
    """Format days left consistently across notifications and reminders."""
    if days is None:
        return "Deadline not specified"
    if days < 0:
        return "Expired"
    if days == 0:
        return "Closes today"
    if days == 1:
        return "1 day left"
    return f"{days} days left"
