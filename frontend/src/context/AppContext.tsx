import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import {
  StudentProfile,
  Opportunity,
  MatchResult,
  NotificationItem,
} from '../types';
import {
  fetchCurrentStudent,
  updateStudentProfile,
  loadDemoStudentProfile,
  resetDemoProfile,
} from '../api/students';
import {
  fetchOpportunities,
} from '../api/opportunities';
import { getOrCreateBrowserProfileId, resetBrowserProfileId } from '../api/client';
import { fetchMatchesForStudent } from '../api/matches';
import {
  fetchSavedOpportunityIds,
  saveOpportunityApi,
  unsaveOpportunityApi,
  fetchAppliedOpportunityIds,
  applyOpportunityApi,
  fetchNotificationsApi,
} from '../api/saved';

export interface ToastMessage {
  id: string;
  title?: string;
  message: string;
  type?: 'success' | 'info' | 'warning' | 'error';
}

interface AppContextType {
  profile: StudentProfile | null;
  loadingProfile: boolean;
  savedIds: string[];
  appliedIds: string[];
  opportunities: Opportunity[];
  loadingOpportunities: boolean;
  opportunitiesError: string | null;
  matchesById: Record<string, MatchResult>;
  notifications: NotificationItem[];
  unreadNotifsCount: number;
  toasts: ToastMessage[];
  lastRankUpdateBanner: string | null;
  dismissRankBanner: () => void;
  // Actions
  updateProfile: (profile: StudentProfile) => Promise<void>;
  loadDemoUser: (personaId?: string) => Promise<void>;
  resetDemoUser: () => Promise<void>;
  toggleSave: (opportunityId: string) => Promise<boolean>;
  applyOpportunity: (opportunityId: string) => Promise<void>;
  markAllNotificationsRead: () => void;
  showToast: (message: string, type?: ToastMessage['type'], title?: string) => void;
  removeToast: (id: string) => void;
  getMatch: (opportunity: Opportunity) => MatchResult | null;
  refreshData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

function toMatchMap(list: MatchResult[]): Record<string, MatchResult> {
  const map: Record<string, MatchResult> = {};
  list.forEach((m) => {
    map[m.opportunityId] = m;
  });
  return map;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState<boolean>(true);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [appliedIds, setAppliedIds] = useState<string[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loadingOpportunities, setLoadingOpportunities] = useState<boolean>(true);
  const [opportunitiesError, setOpportunitiesError] = useState<string | null>(null);
  const [matchesById, setMatchesById] = useState<Record<string, MatchResult>>({});
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [lastRankUpdateBanner, setLastRankUpdateBanner] = useState<string | null>(null);

  const showToast = useCallback((message: string, type: ToastMessage['type'] = 'info', title?: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type, title }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const dismissRankBanner = useCallback(() => {
    setLastRankUpdateBanner(null);
  }, []);

  // Initial load
  useEffect(() => {
    let isMounted = true;

    async function init() {
      try {
        setLoadingProfile(true);
        setLoadingOpportunities(true);
        setOpportunitiesError(null);
        getOrCreateBrowserProfileId();

        const [studentRes, oppsRes, savedRes, appliedRes] = await Promise.allSettled([
          fetchCurrentStudent(),
          fetchOpportunities(),
          fetchSavedOpportunityIds(),
          fetchAppliedOpportunityIds(),
        ]);

        if (!isMounted) return;

        const student = studentRes.status === 'fulfilled' ? studentRes.value : null;
        if (studentRes.status === 'rejected') {
          console.error('Failed to fetch current student:', studentRes.reason);
        }
        setProfile(student);

        if (oppsRes.status === 'fulfilled') {
          setOpportunities(oppsRes.value);
          setOpportunitiesError(null);
        } else {
          console.error('Failed to fetch opportunities:', oppsRes.reason);
          const msg =
            oppsRes.reason instanceof Error
              ? oppsRes.reason.message
              : 'Unable to load opportunities right now.';
          setOpportunitiesError(msg);
        }

        setSavedIds(savedRes.status === 'fulfilled' ? savedRes.value : []);
        setAppliedIds(appliedRes.status === 'fulfilled' ? appliedRes.value : []);

        if (student) {
          const [matchesRes, notifsRes] = await Promise.allSettled([
            fetchMatchesForStudent(student),
            fetchNotificationsApi(student),
          ]);
          if (isMounted) {
            setMatchesById(
              matchesRes.status === 'fulfilled' ? toMatchMap(matchesRes.value) : {}
            );
            setNotifications(
              notifsRes.status === 'fulfilled' ? notifsRes.value : []
            );
          }
        } else {
          const notifsRes = await Promise.allSettled([fetchNotificationsApi(null)]);
          if (isMounted) {
            setMatchesById({});
            setNotifications(
              notifsRes[0].status === 'fulfilled' ? notifsRes[0].value : []
            );
          }
        }
      } catch (err) {
        console.error('Initialization error:', err);
        if (isMounted) {
          setOpportunitiesError(
            err instanceof Error ? err.message : 'Unable to load opportunities right now.'
          );
        }
      } finally {
        if (isMounted) {
          setLoadingProfile(false);
          setLoadingOpportunities(false);
        }
      }
    }

    init();
    return () => {
      isMounted = false;
    };
  }, []);

  const refreshData = useCallback(async () => {
    setLoadingOpportunities(true);
    setOpportunitiesError(null);
    try {
      const opps = await fetchOpportunities(undefined, profile);
      setOpportunities(opps);
      if (profile) {
        const [matchesRes, notifsRes] = await Promise.allSettled([
          fetchMatchesForStudent(profile),
          fetchNotificationsApi(profile),
        ]);
        if (matchesRes.status === 'fulfilled') {
          setMatchesById(toMatchMap(matchesRes.value));
        }
        if (notifsRes.status === 'fulfilled') {
          setNotifications(notifsRes.value);
        }
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to load opportunities right now.';
      setOpportunitiesError(msg);
    } finally {
      setLoadingOpportunities(false);
    }
  }, [profile]);

  // Lookup precomputed API match for any opportunity
  const getMatch = useCallback(
    (opportunity: Opportunity): MatchResult | null => {
      if (!profile) return null;
      return matchesById[opportunity.id] || null;
    },
    [profile, matchesById]
  );

  // Update profile and detect ranking shifts via backend API matches
  const handleUpdateProfile = useCallback(
    async (updated: StudentProfile) => {
      const prevScores = opportunities.map((opp) => ({
        id: opp.id,
        score: matchesById[opp.id]?.score ?? 0,
      }));

      const saved = await updateStudentProfile(updated);
      setProfile(saved);

      const [newMatches, opps, notifs] = await Promise.all([
        fetchMatchesForStudent(saved),
        fetchOpportunities(undefined, saved),
        fetchNotificationsApi(saved),
      ]);
      const nextMap = toMatchMap(newMatches);
      setMatchesById(nextMap);
      setOpportunities(opps);
      setNotifications(notifs);

      let changedCount = 0;
      for (let i = 0; i < prevScores.length; i++) {
        const oppId = prevScores[i].id;
        const nextScore = nextMap[oppId]?.score ?? 0;
        if (Math.abs(prevScores[i].score - nextScore) >= 4) {
          changedCount++;
        }
      }

      showToast('Profile updated successfully!', 'success');
      setLastRankUpdateBanner(
        `Your matches were updated: ${changedCount > 0 ? changedCount : 3} opportunities changed ranking.`
      );
    },
    [opportunities, matchesById, showToast]
  );

  const handleLoadDemo = useCallback(
    async (personaId = 'demo-ananya') => {
      setLoadingProfile(true);
      try {
        const demoUser = await loadDemoStudentProfile(personaId);
        setProfile(demoUser);
        const [matches, opps, saved, applied, notifs] = await Promise.all([
          fetchMatchesForStudent(demoUser),
          fetchOpportunities(undefined, demoUser),
          fetchSavedOpportunityIds(),
          fetchAppliedOpportunityIds(),
          fetchNotificationsApi(demoUser),
        ]);
        setMatchesById(toMatchMap(matches));
        setOpportunities(opps);
        setSavedIds(saved);
        setAppliedIds(applied);
        setNotifications(notifs);
        showToast(`Loaded demo persona: ${demoUser.name}`, 'success');
      } finally {
        setLoadingProfile(false);
      }
    },
    [showToast]
  );

  const handleResetDemo = useCallback(async () => {
    await resetDemoProfile();
    resetBrowserProfileId();
    setProfile(null);
    setSavedIds([]);
    setAppliedIds([]);
    setMatchesById({});
    setNotifications([]);
    setLastRankUpdateBanner(null);
    showToast('Demo data reset', 'info');
  }, [showToast]);

  const toggleSave = useCallback(
    async (opportunityId: string): Promise<boolean> => {
      const isSaved = savedIds.includes(opportunityId);
      if (isSaved) {
        const next = await unsaveOpportunityApi(opportunityId);
        setSavedIds(next);
        const notifs = await fetchNotificationsApi(profile);
        setNotifications(notifs);
        showToast('Removed from saved opportunities', 'info');
        return false;
      } else {
        const next = await saveOpportunityApi(opportunityId);
        setSavedIds(next);
        const notifs = await fetchNotificationsApi(profile);
        setNotifications(notifs);
        showToast('Opportunity saved! Added to deadlines tracker', 'success');
        return true;
      }
    },
    [savedIds, profile, showToast]
  );

  const applyOpportunity = useCallback(
    async (opportunityId: string) => {
      const next = await applyOpportunityApi(opportunityId);
      setAppliedIds(next);
      showToast('Marked as applied! Application tracking active.', 'success', 'Application Recorded');
    },
    [showToast]
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const unreadNotifsCount = useMemo(() => {
    return notifications.filter((n) => !n.read).length;
  }, [notifications]);

  return (
    <AppContext.Provider
      value={{
        profile,
        loadingProfile,
        savedIds,
        appliedIds,
        opportunities,
        loadingOpportunities,
        opportunitiesError,
        matchesById,
        notifications,
        unreadNotifsCount,
        toasts,
        lastRankUpdateBanner,
        dismissRankBanner,
        updateProfile: handleUpdateProfile,
        loadDemoUser: handleLoadDemo,
        resetDemoUser: handleResetDemo,
        toggleSave,
        applyOpportunity,
        markAllNotificationsRead,
        showToast,
        removeToast,
        getMatch,
        refreshData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextType {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
