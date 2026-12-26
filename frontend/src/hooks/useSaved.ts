import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Opportunity } from '../types';

export function useSaved() {
  const { savedIds, appliedIds, opportunities, toggleSave, applyOpportunity } = useApp();

  const savedOpportunities = useMemo(() => {
    return opportunities.filter((o) => savedIds.includes(o.id));
  }, [opportunities, savedIds]);

  const appliedOpportunities = useMemo(() => {
    return opportunities.filter((o) => appliedIds.includes(o.id));
  }, [opportunities, appliedIds]);

  // Grouped upcoming deadlines timeline
  const deadlinesTimeline = useMemo(() => {
    const list = [...savedOpportunities].sort(
      (a, b) => a.deadlineDaysOffset - b.deadlineDaysOffset
    );

    const thisWeek: Opportunity[] = [];
    const thisMonth: Opportunity[] = [];
    const later: Opportunity[] = [];

    list.forEach((item) => {
      if (item.deadlineDaysOffset <= 7) {
        thisWeek.push(item);
      } else if (item.deadlineDaysOffset <= 30) {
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
