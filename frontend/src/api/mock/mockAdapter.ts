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
import { getDateFromOffset } from '../../lib/dates';

const STORAGE_KEY_PROFILE = 'prerana_student_profile';
const STORAGE_KEY_SAVED = 'prerana_saved_ids';
const STORAGE_KEY_APPLIED = 'prerana_applied_ids';
const STORAGE_KEY_NOTIFS = 'prerana_notifications';

// Helper to simulate network latency between 300ms and 700ms
const delay = (ms?: number) =>
  new Promise((res) => setTimeout(res, ms ?? Math.floor(Math.random() * 400 + 300)));

// Compute dynamic dates on opportunities based on offsets
function hydrateOpportunities(): Opportunity[] {
  return (rawOpportunities as unknown as Opportunity[]).map((opp) => ({
    ...opp,
    deadline: getDateFromOffset(opp.deadlineDaysOffset),
    postedAt: getDateFromOffset(opp.postedAtDaysOffset),
  }));
}

export class MockApiAdapter {
  private static opportunities: Opportunity[] = hydrateOpportunities();

  // Student Profile
  static async getCurrentStudent(): Promise<StudentProfile | null> {
    await delay(350);
    const stored = localStorage.getItem(STORAGE_KEY_PROFILE);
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
    localStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(profile));
    // Trigger notification update
    return profile;
  }

  static async loadDemoStudent(personaId = 'demo-ananya'): Promise<StudentProfile> {
    await delay(300);
    const persona =
      rawProfiles.find((p) => p.id === personaId) || rawProfiles[0];
    localStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(persona));
    return persona as unknown as StudentProfile;
  }

  static async resetDemo(): Promise<void> {
    await delay(250);
    localStorage.removeItem(STORAGE_KEY_PROFILE);
    localStorage.removeItem(STORAGE_KEY_SAVED);
    localStorage.removeItem(STORAGE_KEY_APPLIED);
    localStorage.removeItem(STORAGE_KEY_NOTIFS);
  }

  // Opportunities
  static async getOpportunities(filters?: Partial<FilterState>, student?: StudentProfile | null): Promise<Opportunity[]> {
    await delay(450);
    let list = [...this.opportunities];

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
      list = list.filter((opp) => opp.deadlineDaysOffset <= maxDays && opp.deadlineDaysOffset >= 0);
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
      list.sort((a, b) => a.deadlineDaysOffset - b.deadlineDaysOffset);
    } else if (filters.sort === 'newest') {
      list.sort((a, b) => b.postedAtDaysOffset - a.postedAtDaysOffset);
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
    const item = this.opportunities.find((o) => o.id === id);
    return item ? { ...item } : null;
  }

  // Matches
  static async getMatches(student: StudentProfile): Promise<MatchResult[]> {
    await delay(400);
    return this.opportunities.map((opp) => evaluateMatch(student, opp));
  }

  static async getMatchForOpportunity(
    student: StudentProfile,
    opportunityId: string
  ): Promise<MatchResult | null> {
    await delay(300);
    const opp = this.opportunities.find((o) => o.id === opportunityId);
    if (!opp) return null;
    return evaluateMatch(student, opp);
  }

  // Saved & Applied
  static getSavedIds(): string[] {
    const s = localStorage.getItem(STORAGE_KEY_SAVED);
    return s ? JSON.parse(s) : ['opp-flagship-aiml']; // default save flagship for demo
  }

  static getAppliedIds(): string[] {
    const s = localStorage.getItem(STORAGE_KEY_APPLIED);
    return s ? JSON.parse(s) : [];
  }

  static async saveOpportunity(id: string): Promise<string[]> {
    await delay(200);
    const ids = this.getSavedIds();
    if (!ids.includes(id)) {
      ids.push(id);
      localStorage.setItem(STORAGE_KEY_SAVED, JSON.stringify(ids));
    }
    return ids;
  }

  static async unsaveOpportunity(id: string): Promise<string[]> {
    await delay(200);
    const ids = this.getSavedIds().filter((i) => i !== id);
    localStorage.setItem(STORAGE_KEY_SAVED, JSON.stringify(ids));
    return ids;
  }

  static async applyOpportunity(id: string): Promise<string[]> {
    await delay(250);
    const ids = this.getAppliedIds();
    if (!ids.includes(id)) {
      ids.push(id);
      localStorage.setItem(STORAGE_KEY_APPLIED, JSON.stringify(ids));
    }
    return ids;
  }

  // Notifications
  static async getNotifications(student: StudentProfile | null): Promise<NotificationItem[]> {
    await delay(300);
    const saved = this.getSavedIds();
    const notifs: NotificationItem[] = [];

    // 1. Check closing soon saved items
    saved.forEach((id) => {
      const opp = this.opportunities.find((o) => o.id === id);
      if (opp && opp.deadlineDaysOffset <= 5 && opp.deadlineDaysOffset >= 0) {
        notifs.push({
          id: `notif-deadline-${id}`,
          title: `Deadline Urgency: ${opp.title}`,
          message: `Applications close in ${opp.deadlineDaysOffset} day${opp.deadlineDaysOffset > 1 ? 's' : ''}! Complete your submission today.`,
          type: 'deadline',
          opportunityId: opp.id,
          timestamp: 'Just now',
          read: false,
        });
      }
    });

    // 2. High match count notification
    if (student) {
      const strongCount = this.opportunities.filter(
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
