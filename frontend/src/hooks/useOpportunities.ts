import { useState, useEffect, useMemo, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { Opportunity, FilterState } from '../types';
import { fetchOpportunities } from '../api/opportunities';
import { getDaysLeft, isDeadlineExpired } from '../lib/dates';

function hasServerFilters(filters: Partial<FilterState>): boolean {
  return Boolean(
    (filters.query && filters.query.trim()) ||
      (filters.types && filters.types.length > 0) ||
      (filters.modes && filters.modes.length > 0) ||
      (filters.location && filters.location.trim()) ||
      (filters.skills && filters.skills.length > 0) ||
      (filters.minMatch && filters.minMatch > 0) ||
      (filters.deadlineWithin && filters.deadlineWithin !== 'any') ||
      (filters.sort && filters.sort !== 'match')
  );
}

export function useOpportunities(initialFilters?: Partial<FilterState>) {
  const {
    opportunities,
    loadingOpportunities,
    opportunitiesError,
    profile,
    getMatch,
    refreshData,
  } = useApp();
  const [filters, setFilters] = useState<Partial<FilterState>>(initialFilters || {});
  const [internalLoading, setInternalLoading] = useState(false);
  const [internalError, setInternalError] = useState<string | null>(null);
  const [filteredData, setFilteredData] = useState<Opportunity[] | null>(null);
  const [retryTick, setRetryTick] = useState(0);

  const activeOpportunities = useMemo(() => {
    return opportunities.filter((o) => !isDeadlineExpired(o.deadline));
  }, [opportunities]);

  const usingFilteredFetch = hasServerFilters(filters);

  // Fetch from API only when active filters or custom sort require backend filtering
  useEffect(() => {
    if (loadingOpportunities) return;
    if (!usingFilteredFetch) {
      setFilteredData(null);
      setInternalError(null);
      setInternalLoading(false);
      return;
    }

    let isCancelled = false;
    async function filterList() {
      setInternalLoading(true);
      setInternalError(null);
      try {
        const res = await fetchOpportunities(filters, profile);
        if (!isCancelled) {
          setFilteredData(res);
        }
      } catch (err) {
        if (!isCancelled) {
          setInternalError(
            err instanceof Error ? err.message : 'Unable to load opportunities right now.'
          );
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
  }, [filters, profile, loadingOpportunities, usingFilteredFetch, retryTick]);

  const retry = useCallback(() => {
    if (opportunitiesError) {
      refreshData();
    } else if (usingFilteredFetch) {
      setRetryTick((t) => t + 1);
    } else {
      refreshData();
    }
  }, [opportunitiesError, refreshData, usingFilteredFetch]);

  const defaultSortedOpportunities = useMemo(() => {
    if (!profile) return activeOpportunities;
    return [...activeOpportunities].sort(
      (a, b) => (getMatch(b)?.score || 0) - (getMatch(a)?.score || 0)
    );
  }, [activeOpportunities, profile, getMatch]);

  const visibleOpportunities = useMemo(() => {
    const base = usingFilteredFetch
      ? (filteredData || []).filter((o) => !isDeadlineExpired(o.deadline))
      : defaultSortedOpportunities;
    return base;
  }, [usingFilteredFetch, filteredData, defaultSortedOpportunities]);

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
    return defaultSortedOpportunities.slice(0, 4);
  }, [activeOpportunities, defaultSortedOpportunities, profile]);

  // Closing soon opportunities
  const closingSoon = useMemo(() => {
    return [...activeOpportunities]
      .filter((o) => {
        const days = getDaysLeft(o.deadline);
        return days !== null && days >= 0 && days <= 7;
      })
      .sort((a, b) => {
        const da = getDaysLeft(a.deadline) ?? 9999;
        const db = getDaysLeft(b.deadline) ?? 9999;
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
    opportunities: visibleOpportunities,
    allOpportunities: activeOpportunities,
    loading: loadingOpportunities || (usingFilteredFetch && internalLoading),
    error: opportunitiesError || internalError,
    retry,
    filters,
    setFilters,
    countsByType,
    topMatches,
    closingSoon,
    highFitCount,
  };
}
