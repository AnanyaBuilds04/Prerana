import React from 'react';
import { Clock, AlertCircle, CheckCircle2 } from 'lucide-react';
import { getDeadlineData } from '../lib/dates';

export interface DeadlineBadgeProps {
  /** Real deadline ISO date (YYYY-MM-DD) or "Not specified" */
  deadline?: string | null;
  /** Compact display mode for dense lists */
  compact?: boolean;
  /** Optional custom class name */
  className?: string;
}

export const DeadlineBadge: React.FC<DeadlineBadgeProps> = ({
  deadline,
  compact = false,
  className = '',
}) => {
  const data = getDeadlineData(deadline);

  const getIcon = () => {
    switch (data.urgency) {
      case 'critical':
        return <AlertCircle className="w-3.5 h-3.5 text-terracotta flex-shrink-0" aria-hidden="true" />;
      case 'soon':
        return <Clock className="w-3.5 h-3.5 text-amber-status flex-shrink-0" aria-hidden="true" />;
      case 'safe':
        return <CheckCircle2 className="w-3.5 h-3.5 text-sage flex-shrink-0" aria-hidden="true" />;
      case 'closed':
      case 'unspecified':
      default:
        return <Clock className="w-3.5 h-3.5 text-muted-brown flex-shrink-0" aria-hidden="true" />;
    }
  };

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${data.bgColor} ${data.textColor} ${data.borderColor} ${className}`}
      title={`Deadline status: ${data.text}`}
      role="status"
    >
      <span className="flex items-center gap-1.5">
        <span className={`w-1.5 h-1.5 rounded-full ${data.dotColor}`} aria-hidden="true" />
        {getIcon()}
      </span>
      <span>{compact ? data.shortText : data.text}</span>
    </div>
  );
};
