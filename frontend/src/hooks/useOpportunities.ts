import { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Opportunity, FilterState } from '../types';
import { fetchOpportunities } from '../api/opportunities';
import { getDaysUntilDeadline, isDeadlineExpired } from '../lib/dates';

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

  const activeOpportunities = useMemo(() => {
    return opportunities.filter((o) => !isDeadlineExpired(o.deadline));
  }, [opportunities]);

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
    activeOpportunities.forEach((o) => {
      if (counts[o.type] !== undefined) {
        counts[o.type]++;
      }
    });
    return counts;
  }, [activeOpportunities]);

  // Top matches
  const topMatches = useMemo(() => {
    if (!profile) return activeOpportunities.slice(0, 4);
    return [...activeOpportunities]
      .map((opp) => ({ opp, match: getMatch(opp) }))
      .sort((a, b) => (b.match?.score || 0) - (a.match?.score || 0))
      .map((item) => item.opp)
      .slice(0, 4);
  }, [activeOpportunities, profile, getMatch]);

  // Closing soon opportunities
  const closingSoon = useMemo(() => {
    return [...activeOpportunities]
      .filter((o) => {
        const days = getDaysUntilDeadline(o.deadline);
        return days !== null && days >= 0 && days <= 7;
      })
      .sort((a, b) => {
        const da = getDaysUntilDeadline(a.deadline) ?? 9999;
        const db = getDaysUntilDeadline(b.deadline) ?? 9999;
        return da - db;
      });
  }, [activeOpportunities]);

  // Total high-fit matches (score >= 75)
  const highFitCount = useMemo(() => {
    if (!profile) return 0;
    return activeOpportunities.filter((o) => {
      const m = getMatch(o);
      return (m?.score || 0) >= 75;
    }).length;
  }, [activeOpportunities, profile, getMatch]);

  return {
    opportunities: data.filter((o) => !isDeadlineExpired(o.deadline)),
    allOpportunities: activeOpportunities,
    loading: loadingOpportunities || internalLoading,
    filters,
    setFilters,
    countsByType,
    topMatches,
    closingSoon,
    highFitCount,
  };
}
