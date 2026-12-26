import { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Opportunity, FilterState } from '../types';
import { fetchOpportunities } from '../api/opportunities';

export function useOpportunities(initialFilters?: Partial<FilterState>) {
  const { opportunities, loadingOpportunities, profile, getMatch } = useApp();
  const [filters, setFilters] = useState<Partial<FilterState>>(initialFilters || {});
  const [internalLoading, setInternalLoading] = useState(false);
  const [data, setData] = useState<Opportunity[]>([]);

  // Apply filters whenever filters, profile, or opportunities change
  useEffect(() => {
    let isCancelled = false;
    async function filterList() {
      setInternalLoading(true);
      try {
        const res = await fetchOpportunities(filters, profile);
        if (!isCancelled) {
          setData(res);
        }
      } finally {
        if (!isCancelled) {
          setInternalLoading(false);
        }
      }
    }

    filterList();
    return () => {
      isCancelled = true;
    };
  }, [filters, profile, opportunities]);

  // Counts by opportunity type
  const countsByType = useMemo(() => {
    const counts: Record<string, number> = {
      Internship: 0,
      Scholarship: 0,
      Hackathon: 0,
      Research: 0,
      Competition: 0,
      Fellowship: 0,
    };
    opportunities.forEach((o) => {
      if (counts[o.type] !== undefined) {
        counts[o.type]++;
      }
    });
    return counts;
  }, [opportunities]);

  // Top matches
  const topMatches = useMemo(() => {
    if (!profile) return opportunities.slice(0, 4);
    return [...opportunities]
      .map((opp) => ({ opp, match: getMatch(opp) }))
      .sort((a, b) => (b.match?.score || 0) - (a.match?.score || 0))
      .map((item) => item.opp)
      .slice(0, 4);
  }, [opportunities, profile, getMatch]);

  // Closing soon opportunities
  const closingSoon = useMemo(() => {
    return [...opportunities]
      .filter((o) => o.deadlineDaysOffset >= 0 && o.deadlineDaysOffset <= 7)
      .sort((a, b) => a.deadlineDaysOffset - b.deadlineDaysOffset);
  }, [opportunities]);

  // Total high-fit matches (score >= 75)
  const highFitCount = useMemo(() => {
    if (!profile) return 0;
    return opportunities.filter((o) => {
      const m = getMatch(o);
      return (m?.score || 0) >= 75;
    }).length;
  }, [opportunities, profile, getMatch]);

  return {
    opportunities: data,
    allOpportunities: opportunities,
    loading: loadingOpportunities || internalLoading,
    filters,
    setFilters,
    countsByType,
    topMatches,
    closingSoon,
    highFitCount,
  };
}
