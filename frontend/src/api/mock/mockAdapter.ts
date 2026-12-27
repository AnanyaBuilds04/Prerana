import rawOpportunities from '../../data/opportunities.json';
import rawProfiles from '../../data/studentProfiles.json';
import {
  Opportunity,
  StudentProfile,
  MatchResult,
  FilterState,
  NotificationItem,
} from '../../types';
import { evaluateMatch } from '../../lib/matching';
import { getDaysLeft, isDeadlineExpired } from '../../lib/dates';
import { getOrCreateBrowserProfileId, resetBrowserProfileId } from '../client';

const getProfileStorageKey = () => `prerana_student_profile_${getOrCreateBrowserProfileId()}`;
const getSavedStorageKey = () => `prerana_saved_ids_${getOrCreateBrowserProfileId()}`;
const getAppliedStorageKey = () => `prerana_applied_ids_${getOrCreateBrowserProfileId()}`;
const getNotifsStorageKey = () => `prerana_notifications_${getOrCreateBrowserProfileId()}`;

// Helper to simulate network latency between 300ms and 700ms
const delay = (ms?: number) =>
  new Promise((res) => setTimeout(res, ms ?? Math.floor(Math.random() * 400 + 300)));

// Load real opportunities (and never invent fake offsets)
function hydrateOpportunities(): Opportunity[] {
  return (rawOpportunities as unknown as Opportunity[]).map((opp) => ({
    ...opp,
    deadline: opp.deadline || 'Not specified',
    officialUrl: opp.officialUrl || opp.applyUrl,
  }));
}

export class MockApiAdapter {
  private static getActiveOpportunities(): Opportunity[] {
    return hydrateOpportunities().filter((opp) => !isDeadlineExpired(opp.deadline));
  }

  // Student Profile
  static async getCurrentStudent(): Promise<StudentProfile | null> {
    await delay(350);
    const stored = localStorage.getItem(getProfileStorageKey());
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        return null;
      }
    }
    return null;
  }

  static async updateCurrentStudent(profile: StudentProfile): Promise<StudentProfile> {
    await delay(400);
    const scopedProfile: StudentProfile = {
      ...profile,
      id: getOrCreateBrowserProfileId(),
    };
    localStorage.setItem(getProfileStorageKey(), JSON.stringify(scopedProfile));
    return scopedProfile;
  }

  static async loadDemoStudent(personaId = 'demo-ananya'): Promise<StudentProfile> {
    await delay(300);
    const persona =
      rawProfiles.find((p) => p.id === personaId) || rawProfiles[0];
    const cloned = {
      ...(persona as unknown as StudentProfile),
      id: getOrCreateBrowserProfileId(),
    };
    localStorage.setItem(getProfileStorageKey(), JSON.stringify(cloned));
    return cloned;
  }

  static async resetDemo(): Promise<void> {
    await delay(250);
    localStorage.removeItem(getProfileStorageKey());
    localStorage.removeItem(getSavedStorageKey());
    localStorage.removeItem(getAppliedStorageKey());
    localStorage.removeItem(getNotifsStorageKey());
    resetBrowserProfileId();
  }

  // Opportunities
  static async getOpportunities(filters?: Partial<FilterState>, student?: StudentProfile | null): Promise<Opportunity[]> {
    await delay(450);
    let list = [...this.getActiveOpportunities()];

    if (!filters) return list;

    // Filter by Search Query
    if (filters.query && filters.query.trim()) {
      const q = filters.query.toLowerCase().trim();
      list = list.filter(
        (opp) =>
          opp.title.toLowerCase().includes(q) ||
          opp.organization.toLowerCase().includes(q) ||
          opp.skillsRequired.some((s) => s.toLowerCase().includes(q)) ||
          opp.description.toLowerCase().includes(q)
      );
    }

    // Filter by Types
    if (filters.types && filters.types.length > 0) {
      list = list.filter((opp) => filters.types!.includes(opp.type));
    }

    // Filter by Modes
    if (filters.modes && filters.modes.length > 0) {
      list = list.filter((opp) => filters.modes!.includes(opp.mode));
    }

    // Filter by Location
    if (filters.location && filters.location.trim()) {
      const loc = filters.location.toLowerCase().trim();
      list = list.filter(
        (opp) =>
          opp.location.toLowerCase().includes(loc) ||
          (loc === 'remote' && opp.mode === 'Remote')
      );
    }

    // Filter by Skills
    if (filters.skills && filters.skills.length > 0) {
      list = list.filter((opp) =>
        filters.skills!.some((reqSkill) =>
          opp.skillsRequired.some((s) => s.toLowerCase() === reqSkill.toLowerCase())
        )
      );
    }

    // Filter by Deadline
    if (filters.deadlineWithin && filters.deadlineWithin !== 'any') {
      const maxDays = filters.deadlineWithin === '7' ? 7 : 30;
      list = list.filter((opp) => {
        const days = getDaysLeft(opp.deadline);
        return days !== null && days >= 0 && days <= maxDays;
      });
    }

    // Filter by Min Match Score
    if (student && typeof filters.minMatch === 'number' && filters.minMatch > 0) {
      list = list.filter((opp) => {
        const match = evaluateMatch(student, opp);
        return match.score >= filters.minMatch!;
      });
    }

    // Sorting
    if (filters.sort === 'deadline') {
      list.sort((a, b) => {
        const da = getDaysLeft(a.deadline);
        const db = getDaysLeft(b.deadline);
        if (da === null && db === null) return 0;
        if (da === null) return 1;
        if (db === null) return -1;
        return da - db;
      });
    } else if (filters.sort === 'newest') {
      list.sort((a, b) =>
        (b.postedAt || b.dateChecked || '').localeCompare(a.postedAt || a.dateChecked || '')
      );
    } else if (student && (!filters.sort || filters.sort === 'match')) {
      list.sort((a, b) => {
        const scoreA = evaluateMatch(student, a).score;
        const scoreB = evaluateMatch(student, b).score;
        return scoreB - scoreA;
      });
    }

    return list;
  }

  static async getOpportunityById(id: string): Promise<Opportunity | null> {
    await delay(300);
    const item = this.getActiveOpportunities().find((o) => o.id === id);
    return item ? { ...item } : null;
  }

  // Matches
  static async getMatches(student: StudentProfile): Promise<MatchResult[]> {
    await delay(400);
    return this.getActiveOpportunities().map((opp) => evaluateMatch(student, opp));
  }

  static async getMatchForOpportunity(
    student: StudentProfile,
    opportunityId: string
  ): Promise<MatchResult | null> {
    await delay(300);
    const opp = this.getActiveOpportunities().find((o) => o.id === opportunityId);
    if (!opp) return null;
    return evaluateMatch(student, opp);
  }

  // Saved & Applied
  static getSavedIds(): string[] {
    const s = localStorage.getItem(getSavedStorageKey());
    return s ? JSON.parse(s) : [];
  }

  static getAppliedIds(): string[] {
    const s = localStorage.getItem(getAppliedStorageKey());
    return s ? JSON.parse(s) : [];
  }

  static async saveOpportunity(id: string): Promise<string[]> {
    await delay(200);
    const ids = this.getSavedIds();
    if (!ids.includes(id)) {
      ids.push(id);
      localStorage.setItem(getSavedStorageKey(), JSON.stringify(ids));
    }
    return ids;
  }

  static async unsaveOpportunity(id: string): Promise<string[]> {
    await delay(200);
    const ids = this.getSavedIds().filter((i) => i !== id);
    localStorage.setItem(getSavedStorageKey(), JSON.stringify(ids));
    return ids;
  }

  static async applyOpportunity(id: string): Promise<string[]> {
    await delay(250);
    const ids = this.getAppliedIds();
    if (!ids.includes(id)) {
      ids.push(id);
      localStorage.setItem(getAppliedStorageKey(), JSON.stringify(ids));
    }
    return ids;
  }

  // Notifications
  static async getNotifications(student: StudentProfile | null): Promise<NotificationItem[]> {
    await delay(300);
    const saved = this.getSavedIds();
    const activeOpps = this.getActiveOpportunities();
    const notifs: NotificationItem[] = [];

    // 1. Check closing soon saved items
    saved.forEach((id) => {
      const opp = activeOpps.find((o) => o.id === id);
      const days = opp ? getDaysLeft(opp.deadline) : null;
      if (opp && days !== null && days <= 7 && days >= 0) {
        const urgencyText =
          days === 0 ? 'Closes today' : days === 1 ? '1 day left' : `${days} days left`;
        notifs.push({
          id: `notif-deadline-${id}`,
          title: `Deadline Urgency: ${opp.title}`,
          message: `${urgencyText}! Complete your submission soon.`,
          type: 'deadline',
          opportunityId: opp.id,
          timestamp: 'Just now',
          read: false,
        });
      }
    });

    // 2. High match count notification
    if (student) {
      const strongCount = activeOpps.filter(
        (o) => evaluateMatch(student, o).score >= 75
      ).length;

      notifs.push({
        id: 'notif-match-weekly',
        title: `${strongCount} high-fit matches waiting`,
        message: `Based on your ${student.branch} background, you have ${strongCount} opportunities with match scores ≥ 75%.`,
        type: 'match',
        timestamp: '2 hours ago',
        read: false,
      });
    }

    // 3. Welcome notification
    notifs.push({
      id: 'notif-welcome',
      title: 'Welcome to PRERANA',
      message: 'AI matching engine active. Your personalized recommendation feed is continuously updated.',
      type: 'system',
      timestamp: '1 day ago',
      read: true,
    });

    return notifs;
  }
}
