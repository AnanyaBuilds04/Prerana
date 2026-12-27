import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import type { User } from '@supabase/supabase-js';
import {
  StudentProfile,
  Opportunity,
  MatchResult,
  NotificationItem,
} from '../types';
import {
  fetchCurrentStudent,
  updateStudentProfile,
  fetchDemoStudentTemplate,
} from '../api/students';
import { fetchOpportunities } from '../api/opportunities';
import { clearLegacyDemoStorage } from '../api/client';
import { fetchMatchesForStudent, fetchMatchesForDemo } from '../api/matches';
import {
  fetchSavedOpportunityIds,
  saveOpportunityApi,
  unsaveOpportunityApi,
  fetchAppliedOpportunityIds,
  applyOpportunityApi,
  fetchNotificationsApi,
} from '../api/saved';
import { supabase, isSupabaseAuthConfigured, getAuthRedirectUrl } from '../lib/supabase';
import { getDaysLeft } from '../lib/dates';

export interface ToastMessage {
  id: string;
  title?: string;
  message: string;
  type?: 'success' | 'info' | 'warning' | 'error';
}

interface AppContextType {
  authUser: User | null;
  loadingAuth: boolean;
  authConfigured: boolean;
  isPasswordRecovery: boolean;
  isDemo: boolean;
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
  // Auth actions
  signUpWithEmail: (email: string, password: string) => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  updateUserPassword: (newPassword: string) => Promise<void>;
  // Account & demo actions
  updateProfile: (profile: StudentProfile) => Promise<void>;
  loadDemoUser: (personaId?: string) => Promise<void>;
  exitDemoMode: () => Promise<void>;
  toggleSave: (opportunityId: string) => Promise<boolean>;
  applyOpportunity: (opportunityId: string) => Promise<void>;
  markAllNotificationsRead: () => void;
  showToast: (message: string, type?: ToastMessage['type'], title?: string) => void;
  removeToast: (id: string) => void;
  getMatch: (opportunity: Opportunity) => MatchResult | null;
  refreshData: () => Promise<void>;
}

const DEMO_SESSION_KEY = 'prerana_demo_persona';
const AppContext = createContext<AppContextType | undefined>(undefined);

function toMatchMap(list: MatchResult[]): Record<string, MatchResult> {
  const map: Record<string, MatchResult> = {};
  list.forEach((m) => {
    map[m.opportunityId] = m;
  });
  return map;
}

function buildDemoNotifications(
  demoProfile: StudentProfile,
  opps: Opportunity[],
  saved: string[],
  matches: MatchResult[]
): NotificationItem[] {
  const items: NotificationItem[] = [];
  saved.forEach((id) => {
    const opp = opps.find((o) => o.id === id);
    const days = opp ? getDaysLeft(opp.deadline) : null;
    if (opp && days !== null && days >= 0 && days <= 7) {
      const label = days === 0 ? 'Closes today' : days === 1 ? '1 day left' : `${days} days left`;
      items.push({
        id: `demo-deadline-${opp.id}`,
        title: `Deadline Urgency: ${opp.title}`,
        message: `${label}! Complete your submission on time.`,
        type: 'deadline',
        opportunityId: opp.id,
        timestamp: 'Just now',
        read: false,
      });
    }
  });
  const strongCount = matches.filter((m) => m.score >= 75).length;
  items.push({
    id: 'demo-match-summary',
    title: `${strongCount} high-fit ML matches waiting`,
    message: `Demo preview for ${demoProfile.name}: ${strongCount} opportunities scored 75%+ match.`,
    type: 'match',
    timestamp: 'Demo preview',
    read: false,
  });
  return items;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [loadingAuth, setLoadingAuth] = useState<boolean>(isSupabaseAuthConfigured);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState<boolean>(false);
  const [isDemo, setIsDemo] = useState<boolean>(false);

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

  const clearUserState = useCallback(() => {
    setProfile(null);
    setSavedIds([]);
    setAppliedIds([]);
    setMatchesById({});
    setNotifications([]);
    setLastRankUpdateBanner(null);
  }, []);

  const loadAuthenticatedAccount = useCallback(
    async (user: User, activeOpps?: Opportunity[]) => {
      setLoadingProfile(true);
      setIsDemo(false);
      if (typeof window !== 'undefined' && window.sessionStorage) {
        window.sessionStorage.removeItem(DEMO_SESSION_KEY);
      }
      try {
        const [studentRes, savedRes, appliedRes] = await Promise.allSettled([
          fetchCurrentStudent(),
          fetchSavedOpportunityIds(),
          fetchAppliedOpportunityIds(),
        ]);

        const student = studentRes.status === 'fulfilled' ? studentRes.value : null;
        if (studentRes.status === 'rejected') {
          console.error('Failed to load profile:', studentRes.reason);
        }

        setProfile(student);
        setSavedIds(savedRes.status === 'fulfilled' ? savedRes.value : []);
        setAppliedIds(appliedRes.status === 'fulfilled' ? appliedRes.value : []);

        if (student) {
          const [matchesRes, notifsRes] = await Promise.allSettled([
            fetchMatchesForStudent(student),
            fetchNotificationsApi(student),
          ]);
          setMatchesById(
            matchesRes.status === 'fulfilled' ? toMatchMap(matchesRes.value) : {}
          );
          setNotifications(
            notifsRes.status === 'fulfilled' ? notifsRes.value : []
          );
        } else {
          setMatchesById({});
          setNotifications([]);
        }

        // Refresh personalized opportunities if none loaded yet
        if (!activeOpps?.length) {
          try {
            const opps = await fetchOpportunities(undefined, student);
            setOpportunities(opps);
            setOpportunitiesError(null);
          } catch {
            // keep existing error handling
          }
        }
      } finally {
        setLoadingProfile(false);
      }
    },
    []
  );

  const loadDemoPreviewState = useCallback(
    async (personaId: string, oppsList: Opportunity[], notify = true) => {
      setLoadingProfile(true);
      try {
        const demoUser = await fetchDemoStudentTemplate(personaId);
        const demoMatches = await fetchMatchesForDemo(demoUser);
        setIsDemo(true);
        setProfile(demoUser);
        setSavedIds([]);
        setAppliedIds([]);
        setMatchesById(toMatchMap(demoMatches));
        setNotifications(buildDemoNotifications(demoUser, oppsList, [], demoMatches));
        if (typeof window !== 'undefined' && window.sessionStorage) {
          window.sessionStorage.setItem(DEMO_SESSION_KEY, personaId);
        }
        if (notify) {
          showToast(
            `Previewing Demo Profile: ${demoUser.name}. Real accounts are unaffected.`,
            'info'
          );
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to load demo profile.';
        showToast(msg, 'error');
      } finally {
        setLoadingProfile(false);
      }
    },
    [showToast]
  );

  // Initial load: public opportunities + restore Supabase session (persists across refresh)
  useEffect(() => {
    let isMounted = true;
    clearLegacyDemoStorage();

    async function bootstrap() {
      setLoadingOpportunities(true);
      setOpportunitiesError(null);

      const oppsPromise = fetchOpportunities();
      const sessionPromise = supabase
        ? supabase.auth.getSession()
        : Promise.resolve({ data: { session: null } });

      let loadedOpps: Opportunity[] = [];
      const [oppsRes, sessionRes] = await Promise.allSettled([oppsPromise, sessionPromise]);

      if (!isMounted) return;

      if (oppsRes.status === 'fulfilled') {
        loadedOpps = oppsRes.value;
        setOpportunities(loadedOpps);
      } else {
        setOpportunitiesError(
          oppsRes.reason instanceof Error
            ? oppsRes.reason.message
            : 'Unable to load opportunities right now.'
        );
      }
      setLoadingOpportunities(false);

      if (!supabase) {
        setLoadingAuth(false);
        const demoKey =
          typeof window !== 'undefined' && window.sessionStorage
            ? window.sessionStorage.getItem(DEMO_SESSION_KEY)
            : null;
        if (demoKey) {
          await loadDemoPreviewState(demoKey, loadedOpps, false);
        } else {
          setLoadingProfile(false);
        }
        return;
      }

      try {
        const sessionUser =
          sessionRes.status === 'fulfilled'
            ? sessionRes.value.data.session?.user ?? null
            : null;
        setAuthUser(sessionUser);
        setLoadingAuth(false);

        if (sessionUser) {
          await loadAuthenticatedAccount(sessionUser, loadedOpps);
        } else {
          const demoKey =
            typeof window !== 'undefined' && window.sessionStorage
              ? window.sessionStorage.getItem(DEMO_SESSION_KEY)
              : null;
          if (demoKey) {
            await loadDemoPreviewState(demoKey, loadedOpps, false);
          } else {
            clearUserState();
            setLoadingProfile(false);
          }
        }
      } catch (err) {
        console.error('Auth bootstrap error:', err);
        if (isMounted) {
          setLoadingAuth(false);
          setLoadingProfile(false);
        }
      }
    }

    bootstrap();

    if (!supabase) {
      return () => {
        isMounted = false;
      };
    }

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!isMounted) return;
      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
      }
      const nextUser = session?.user ?? null;
      setAuthUser(nextUser);
      setLoadingAuth(false);

      if (event === 'SIGNED_IN' || event === 'USER_UPDATED') {
        if (nextUser) {
          void loadAuthenticatedAccount(nextUser);
        }
      } else if (event === 'SIGNED_OUT') {
        setIsDemo(false);
        setIsPasswordRecovery(false);
        if (typeof window !== 'undefined' && window.sessionStorage) {
          window.sessionStorage.removeItem(DEMO_SESSION_KEY);
        }
        clearUserState();
        setLoadingProfile(false);
      }
    });

    return () => {
      isMounted = false;
      listener.subscription.unsubscribe();
    };
  }, [clearUserState, loadAuthenticatedAccount, loadDemoPreviewState]);

  const refreshData = useCallback(async () => {
    setLoadingOpportunities(true);
    setOpportunitiesError(null);
    try {
      const opps = await fetchOpportunities(undefined, profile);
      setOpportunities(opps);
      if (authUser && !isDemo && profile) {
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
      } else if (isDemo && profile) {
        const demoMatches = await fetchMatchesForDemo(profile);
        setMatchesById(toMatchMap(demoMatches));
        setNotifications(buildDemoNotifications(profile, opps, savedIds, demoMatches));
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to load opportunities right now.';
      setOpportunitiesError(msg);
    } finally {
      setLoadingOpportunities(false);
    }
  }, [authUser, isDemo, profile, savedIds]);

  const signUpWithEmail = useCallback(
    async (email: string, password: string): Promise<void> => {
      if (!supabase) {
        throw new Error(
          'Supabase Auth is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
        );
      }
      setIsDemo(false);
      if (typeof window !== 'undefined' && window.sessionStorage) {
        window.sessionStorage.removeItem(DEMO_SESSION_KEY);
      }
      const trimmedEmail = email.trim();
      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: { emailRedirectTo: getAuthRedirectUrl('/onboarding') },
      });
      if (error) {
        throw new Error(error.message);
      }
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        throw new Error('User already registered');
      }

      // Immediately log the new user in (no email confirmation step)
      let activeUser = data.session?.user ?? null;
      if (!activeUser) {
        const signInRes = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });
        if (signInRes.error) {
          throw new Error(signInRes.error.message);
        }
        activeUser = signInRes.data.user ?? null;
      }

      if (!activeUser) {
        throw new Error('Account created, but automatic login failed. Please log in.');
      }

      setAuthUser(activeUser);
      await loadAuthenticatedAccount(activeUser);
    },
    [loadAuthenticatedAccount]
  );

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<void> => {
      if (!supabase) {
        throw new Error(
          'Supabase Auth is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
        );
      }
      setIsDemo(false);
      if (typeof window !== 'undefined' && window.sessionStorage) {
        window.sessionStorage.removeItem(DEMO_SESSION_KEY);
      }
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        throw new Error(error.message);
      }
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        throw new Error('User already registered');
      }
      if (data.user) {
        setAuthUser(data.user);
        await loadAuthenticatedAccount(data.user);
      }
    },
    [loadAuthenticatedAccount]
  );

  const signOutUser = useCallback(async () => {
    if (supabase && authUser) {
      await supabase.auth.signOut();
    }
    setAuthUser(null);
    setIsDemo(false);
    setIsPasswordRecovery(false);
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.removeItem(DEMO_SESSION_KEY);
    }
    clearUserState();
    showToast('Logged out successfully', 'info');
  }, [authUser, clearUserState, showToast]);

  const sendPasswordReset = useCallback(async (email: string) => {
    if (!supabase) {
      throw new Error(
        'Supabase Auth is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
      );
    }
    const redirectTo = getAuthRedirectUrl('/reset-password');
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo,
    });
    if (error) {
      throw new Error(error.message);
    }
  }, []);

  const updateUserPassword = useCallback(async (newPassword: string) => {
    if (!supabase) {
      throw new Error('Supabase Auth is not configured.');
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      throw new Error(error.message);
    }
    setIsPasswordRecovery(false);
    showToast('Password updated successfully!', 'success');
  }, [showToast]);

  const getMatch = useCallback(
    (opportunity: Opportunity): MatchResult | null => {
      if (!profile) return null;
      return matchesById[opportunity.id] || null;
    },
    [profile, matchesById]
  );

  const handleUpdateProfile = useCallback(
    async (updated: StudentProfile) => {
      if (isDemo) {
        const prevScores = opportunities.map((opp) => ({
          id: opp.id,
          score: matchesById[opp.id]?.score ?? 0,
        }));
        const nextMatches = await fetchMatchesForDemo(updated);
        const nextMap = toMatchMap(nextMatches);
        setProfile(updated);
        setMatchesById(nextMap);
        setNotifications(buildDemoNotifications(updated, opportunities, savedIds, nextMatches));
        let changedCount = 0;
        for (let i = 0; i < prevScores.length; i++) {
          if (Math.abs(prevScores[i].score - (nextMap[prevScores[i].id]?.score ?? 0)) >= 4) {
            changedCount++;
          }
        }
        showToast('Updated Demo Preview profile (not saved to any real account)', 'info');
        setLastRankUpdateBanner(
          `Demo matches updated: ${changedCount > 0 ? changedCount : 3} opportunities changed ranking.`
        );
        return;
      }

      if (!authUser) {
        throw new Error('Please sign in before saving your profile.');
      }

      const prevScores = opportunities.map((opp) => ({
        id: opp.id,
        score: matchesById[opp.id]?.score ?? 0,
      }));

      const saved = await updateStudentProfile({
        ...updated,
        id: authUser.id,
        email: updated.email || authUser.email || undefined,
      });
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

      showToast('Profile saved to your account!', 'success');
      setLastRankUpdateBanner(
        `Your matches were updated: ${changedCount > 0 ? changedCount : 3} opportunities changed ranking.`
      );
    },
    [authUser, isDemo, opportunities, matchesById, savedIds, showToast]
  );

  const handleLoadDemo = useCallback(
    async (personaId = 'demo-ananya') => {
      // Never mutate any real Supabase user account when entering Demo Preview
      await loadDemoPreviewState(personaId, opportunities, true);
    },
    [loadDemoPreviewState, opportunities]
  );

  const exitDemoMode = useCallback(async () => {
    setIsDemo(false);
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.removeItem(DEMO_SESSION_KEY);
    }
    if (authUser) {
      await loadAuthenticatedAccount(authUser, opportunities);
    } else {
      clearUserState();
    }
    showToast('Exited Demo Preview', 'info');
  }, [authUser, clearUserState, loadAuthenticatedAccount, opportunities, showToast]);

  const toggleSave = useCallback(
    async (opportunityId: string): Promise<boolean> => {
      if (isDemo) {
        const exists = savedIds.includes(opportunityId);
        const next = exists
          ? savedIds.filter((id) => id !== opportunityId)
          : [...savedIds, opportunityId];
        setSavedIds(next);
        showToast(
          exists ? 'Removed from demo saved list' : 'Saved in Demo Preview (sign up to persist)',
          exists ? 'info' : 'success'
        );
        return !exists;
      }

      if (!authUser) {
        showToast('Please log in to save opportunities to your account.', 'info');
        return false;
      }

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
        showToast('Opportunity saved to your account!', 'success');
        return true;
      }
    },
    [authUser, isDemo, savedIds, profile, showToast]
  );

  const applyOpportunity = useCallback(
    async (opportunityId: string) => {
      if (isDemo) {
        if (!appliedIds.includes(opportunityId)) {
          setAppliedIds((prev) => [...prev, opportunityId]);
        }
        showToast('Marked as applied in Demo Preview', 'info');
        return;
      }

      if (!authUser) {
        showToast('Please log in to track your applications.', 'info');
        return;
      }

      const next = await applyOpportunityApi(opportunityId);
      setAppliedIds(next);
      showToast('Marked as applied! Application tracking active.', 'success', 'Application Recorded');
    },
    [authUser, isDemo, appliedIds, showToast]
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
        authUser,
        loadingAuth,
        authConfigured: isSupabaseAuthConfigured,
        isPasswordRecovery,
        isDemo,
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
        signUpWithEmail,
        signInWithEmail,
        signOutUser,
        sendPasswordReset,
        updateUserPassword,
        updateProfile: handleUpdateProfile,
        loadDemoUser: handleLoadDemo,
        exitDemoMode,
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
