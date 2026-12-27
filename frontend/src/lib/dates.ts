/**
 * Date and deadline utility functions for PRERANA.
 * Uses real ISO dates (YYYY-MM-DD) and today's calendar date in India (IST, UTC+05:30).
 */

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const MS_PER_DAY = 1000 * 60 * 60 * 24;

/**
 * Returns today's calendar date in India Standard Time (IST, Asia/Kolkata) as a UTC midnight Date.
 * Accepts an optional reference timestamp (ms since epoch) for deterministic testing.
 */
export function getTodayInIST(nowMs: number = Date.now()): Date {
  const ist = new Date(nowMs + IST_OFFSET_MS);
  return new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()));
}

function parseIsoDateUtc(dateString?: string | null): Date | null {
  if (!dateString) return null;
  const cleaned = String(dateString).trim();
  if (!cleaned || cleaned.toLowerCase() === 'not specified') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(cleaned);
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const dt = new Date(Date.UTC(year, month, day));
  if (
    dt.getUTCFullYear() !== year ||
    dt.getUTCMonth() !== month ||
    dt.getUTCDate() !== day
  ) {
    return null;
  }
  return dt;
}

/**
 * Shared function returning whole calendar days left until deadline in India (IST).
 * Returns null when deadline is missing or "Not specified".
 */
export function getDaysLeft(
  deadline?: string | null,
  nowMs: number = Date.now()
): number | null {
  const target = parseIsoDateUtc(deadline);
  if (!target) return null;
  const todayIst = getTodayInIST(nowMs);
  return Math.round((target.getTime() - todayIst.getTime()) / MS_PER_DAY);
}

export const getDaysUntilDeadline = getDaysLeft;

export function isDeadlineExpired(
  deadline?: string | null,
  nowMs: number = Date.now()
): boolean {
  const days = getDaysLeft(deadline, nowMs);
  return days !== null && days < 0;
}

export function formatReadableDate(dateString?: string | null): string {
  if (!dateString || String(dateString).trim().toLowerCase() === 'not specified') {
    return 'Not specified';
  }
  const d = parseIsoDateUtc(dateString);
  if (!d) return String(dateString);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export interface DeadlineBadgeData {
  text: string;
  shortText: string;
  urgency: 'critical' | 'soon' | 'safe' | 'closed' | 'unspecified';
  variant: 'danger' | 'warning' | 'success' | 'muted';
  dotColor: string;
  bgColor: string;
  textColor: string;
  borderColor: string;
}

export function getDeadlineData(
  deadline?: string | null,
  nowMs: number = Date.now()
): DeadlineBadgeData {
  const daysLeft = getDaysLeft(deadline, nowMs);

  if (daysLeft === null) {
    return {
      text: 'Deadline not specified',
      shortText: 'Deadline not specified',
      urgency: 'unspecified',
      variant: 'muted',
      dotColor: 'bg-muted-brown/60',
      bgColor: 'bg-sand/30',
      textColor: 'text-muted-brown',
      borderColor: 'border-sand',
    };
  }

  if (daysLeft < 0) {
    return {
      text: 'Expired',
      shortText: 'Expired',
      urgency: 'closed',
      variant: 'muted',
      dotColor: 'bg-muted-brown/50',
      bgColor: 'bg-sand/30',
      textColor: 'text-muted-brown',
      borderColor: 'border-sand',
    };
  }

  if (daysLeft === 0) {
    return {
      text: 'Closes today',
      shortText: 'Closes today',
      urgency: 'critical',
      variant: 'danger',
      dotColor: 'bg-terracotta animate-ping',
      bgColor: 'bg-terracotta/10',
      textColor: 'text-terracotta',
      borderColor: 'border-terracotta/30',
    };
  }

  if (daysLeft === 1) {
    return {
      text: '1 day left',
      shortText: '1 day left',
      urgency: 'critical',
      variant: 'danger',
      dotColor: 'bg-terracotta',
      bgColor: 'bg-terracotta/10',
      textColor: 'text-terracotta',
      borderColor: 'border-terracotta/30',
    };
  }

  if (daysLeft <= 3) {
    return {
      text: `${daysLeft} days left`,
      shortText: `${daysLeft} days left`,
      urgency: 'critical',
      variant: 'danger',
      dotColor: 'bg-terracotta',
      bgColor: 'bg-terracotta/10',
      textColor: 'text-terracotta',
      borderColor: 'border-terracotta/30',
    };
  }

  if (daysLeft <= 7) {
    return {
      text: `${daysLeft} days left`,
      shortText: `${daysLeft} days left`,
      urgency: 'soon',
      variant: 'warning',
      dotColor: 'bg-amber-status',
      bgColor: 'bg-amber-status/10',
      textColor: 'text-amber-status-dark',
      borderColor: 'border-amber-status/30',
    };
  }

  return {
    text: `${daysLeft} days left`,
    shortText: `${daysLeft} days left`,
    urgency: 'safe',
    variant: 'success',
    dotColor: 'bg-sage',
    bgColor: 'bg-sage/10',
    textColor: 'text-sage-dark',
    borderColor: 'border-sage/30',
  };
}
