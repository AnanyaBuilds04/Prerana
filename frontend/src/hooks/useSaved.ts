import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Opportunity } from '../types';
import { getDaysUntilDeadline, isDeadlineExpired } from '../lib/dates';

export function useSaved() {
  const { savedIds, appliedIds, opportunities, toggleSave, applyOpportunity } = useApp();

  const savedOpportunities = useMemo(() => {
    return opportunities.filter(
      (o) => savedIds.includes(o.id) && !isDeadlineExpired(o.deadline)
    );
  }, [opportunities, savedIds]);

  const appliedOpportunities = useMemo(() => {
    return opportunities.filter((o) => appliedIds.includes(o.id));
  }, [opportunities, appliedIds]);

  // Grouped upcoming deadlines timeline
  const deadlinesTimeline = useMemo(() => {
    const list = [...savedOpportunities].sort((a, b) => {
      const da = getDaysUntilDeadline(a.deadline);
      const db = getDaysUntilDeadline(b.deadline);
      if (da === null && db === null) return 0;
      if (da === null) return 1;
      if (db === null) return -1;
      return da - db;
    });

    const thisWeek: Opportunity[] = [];
    const thisMonth: Opportunity[] = [];
    const later: Opportunity[] = [];

    list.forEach((item) => {
      const days = getDaysUntilDeadline(item.deadline);
      if (days !== null && days <= 7) {
        thisWeek.push(item);
      } else if (days !== null && days <= 30) {
        thisMonth.push(item);
      } else {
        later.push(item);
      }
    });

    return {
      all: list,
      thisWeek,
      thisMonth,
      later,
    };
  }, [savedOpportunities]);

  return {
    savedIds,
    appliedIds,
    savedOpportunities,
    appliedOpportunities,
    deadlinesTimeline,
    toggleSave,
    applyOpportunity,
    isSaved: (id: string) => savedIds.includes(id),
    isApplied: (id: string) => appliedIds.includes(id),
  };
}
