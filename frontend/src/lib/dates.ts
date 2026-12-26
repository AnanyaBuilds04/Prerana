/**
 * Date and deadline utility functions for PRERANA.
 * Computes live offsets relative to today so demo closing-soon states are always fresh.
 */

export function getDateFromOffset(daysOffset: number): string {
  const target = new Date();
  target.setDate(target.getDate() + daysOffset);
  return target.toISOString().split('T')[0];
}

export function formatReadableDate(dateString: string): string {
  try {
    const d = new Date(dateString);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return dateString;
  }
}

export interface DeadlineBadgeData {
  text: string;
  shortText: string;
  urgency: 'critical' | 'soon' | 'safe' | 'closed';
  variant: 'danger' | 'warning' | 'success' | 'muted';
  dotColor: string;
  bgColor: string;
  textColor: string;
  borderColor: string;
}

export function getDeadlineData(daysOffset: number): DeadlineBadgeData {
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
    text: `${daysOffset}+ days remaining`,
    shortText: `${daysOffset}d left`,
    urgency: 'safe',
    variant: 'success',
    dotColor: 'bg-sage',
    bgColor: 'bg-sage/10',
    textColor: 'text-sage-dark',
    borderColor: 'border-sage/30',
  };
}
