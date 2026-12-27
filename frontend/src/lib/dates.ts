/**
 * Date and deadline utility functions for PRERANA.
 * Uses real ISO dates (YYYY-MM-DD) or "Not specified" instead of relative offsets.
 */

function parseLocalIsoDate(dateString?: string | null): Date | null {
  if (!dateString) return null;
  const cleaned = dateString.trim();
  if (!cleaned || cleaned.toLowerCase() === 'not specified') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(cleaned);
  if (!match) {
    const parsed = new Date(cleaned);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  return new Date(year, month, day);
}

export function getDaysUntilDeadline(deadline?: string | null): number | null {
  const target = parseLocalIsoDate(deadline);
  if (!target) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const targetDay = new Date(target.getFullYear(), target.getMonth(), target.getDate());
  return Math.round((targetDay.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function isDeadlineExpired(deadline?: string | null): boolean {
  const days = getDaysUntilDeadline(deadline);
  return days !== null && days < 0;
}

export function formatReadableDate(dateString?: string | null): string {
  if (!dateString || dateString.trim().toLowerCase() === 'not specified') {
    return 'Not specified';
  }
  const d = parseLocalIsoDate(dateString);
  if (!d) return dateString;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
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

export function getDeadlineData(deadline?: string | null): DeadlineBadgeData {
  const daysOffset = getDaysUntilDeadline(deadline);

  if (daysOffset === null) {
    return {
      text: 'Deadline: Not specified',
      shortText: 'Not specified',
      urgency: 'unspecified',
      variant: 'muted',
      dotColor: 'bg-muted-brown/60',
      bgColor: 'bg-sand/30',
      textColor: 'text-muted-brown',
      borderColor: 'border-sand',
    };
  }

  if (daysOffset < 0) {
    return {
      text: 'Applications closed',
      shortText: 'Closed',
      urgency: 'closed',
      variant: 'muted',
      dotColor: 'bg-muted-brown/50',
      bgColor: 'bg-sand/30',
      textColor: 'text-muted-brown',
      borderColor: 'border-sand',
    };
  }

  if (daysOffset === 0) {
    return {
      text: 'Closes today',
      shortText: 'Today',
      urgency: 'critical',
      variant: 'danger',
      dotColor: 'bg-terracotta animate-ping',
      bgColor: 'bg-terracotta/10',
      textColor: 'text-terracotta',
      borderColor: 'border-terracotta/30',
    };
  }

  if (daysOffset === 1) {
    return {
      text: 'Closes tomorrow',
      shortText: 'Tomorrow',
      urgency: 'critical',
      variant: 'danger',
      dotColor: 'bg-terracotta',
      bgColor: 'bg-terracotta/10',
      textColor: 'text-terracotta',
      borderColor: 'border-terracotta/30',
    };
  }

  if (daysOffset <= 3) {
    return {
      text: `Closes in ${daysOffset} days`,
      shortText: `${daysOffset}d left`,
      urgency: 'critical',
      variant: 'danger',
      dotColor: 'bg-terracotta',
      bgColor: 'bg-terracotta/10',
      textColor: 'text-terracotta',
      borderColor: 'border-terracotta/30',
    };
  }

  if (daysOffset <= 7) {
    return {
      text: `Closes in ${daysOffset} days`,
      shortText: `${daysOffset}d left`,
      urgency: 'soon',
      variant: 'warning',
      dotColor: 'bg-amber-status',
      bgColor: 'bg-amber-status/10',
      textColor: 'text-amber-status-dark',
      borderColor: 'border-amber-status/30',
    };
  }

  return {
    text: `${daysOffset} days remaining`,
    shortText: `${daysOffset}d left`,
    urgency: 'safe',
    variant: 'success',
    dotColor: 'bg-sage',
    bgColor: 'bg-sage/10',
    textColor: 'text-sage-dark',
    borderColor: 'border-sage/30',
  };
}
