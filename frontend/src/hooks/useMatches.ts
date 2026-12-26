import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Opportunity, MatchResult } from '../types';

export function useMatches(opportunity?: Opportunity | null) {
  const { profile, matchesById, getMatch } = useApp();

  const singleMatch = useMemo<MatchResult | null>(() => {
    if (!profile || !opportunity) return null;
    return getMatch(opportunity);
  }, [profile, opportunity, getMatch]);

  return {
    match: singleMatch,
    allMatches: matchesById,
    hasProfile: !!profile,
  };
}
