export type OpportunityType = 
  | 'Internship'
  | 'Scholarship'
  | 'Hackathon'
  | 'Research'
  | 'Competition'
  | 'Fellowship';

export type WorkMode = 'Remote' | 'On-site' | 'Hybrid';

export type ExperienceLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Any';

export interface EligibilityRules {
  years: number[]; // e.g. [1, 2, 3]
  branches: string[]; // e.g. ["Computer Science", "AI & Data Science", "Information Technology", "Any Engineering"]
  minCgpa: number; // e.g. 7.5 or 8.0
  mandatoryFlags: {
    years?: boolean;
    branches?: boolean;
    minCgpa?: boolean;
    skills?: boolean;
    location?: boolean;
    experience?: boolean;
  };
  countries: string[];
  experience: ExperienceLevel;
}

export interface Opportunity {
  id: string;
  title: string;
  organization: string;
  type: OpportunityType;
  mode: WorkMode;
  location: string;
  deadlineDaysOffset: number; // e.g. 2, 5, 14
  deadline?: string; // computed date string e.g. "2026-10-06"
  postedAtDaysOffset: number;
  postedAt?: string;
  description: string;
  benefits: string[];
  applyUrl: string;
  skillsRequired: string[];
  interestsTags: string[];
  eligibility: EligibilityRules;
  stipendOrPrize?: string;
  sourceName?: string;
  sourceUrl?: string;
}

export interface StudentProfile {
  id: string;
  name: string;
  email?: string;
  branch: string;
  degree: string;
  year: number; // 1 to 5
  cgpa: number; // e.g. 7.6
  cgpaScale: '10' | 'percentage';
  location: string;
  openToRemote: boolean;
  skills: string[];
  interests: string[];
  careerGoal: string;
  preferredTypes: OpportunityType[];
  experienceLevel: 'Beginner' | 'Intermediate' | 'Advanced';
}

export type CriterionStatus = 'met' | 'partial' | 'unmet';

export interface Criterion {
  id: string;
  label: string;
  status: CriterionStatus;
  detail: string;
  mandatory: boolean;
  studentValue: string;
  requiredValue: string;
}

export type MatchBand = 'Excellent Match' | 'Strong Match' | 'Good Match' | 'Low Match';

export interface MatchResult {
  opportunityId: string;
  score: number; // 0-100
  band: MatchBand;
  criteriaMet: number;
  criteriaTotal: number;
  criteria: Criterion[];
  matchedSkills: string[];
  missingSkills: string[];
  aiSummary: string;
  isLikelyIneligible: boolean;
  hasOnlyNonMandatoryCgpaFail: boolean;
  improvementInsights: {
    text: string;
    newScore?: number;
  }[];
}

export interface SavedApplicationState {
  savedOpportunityIds: string[];
  appliedOpportunityIds: string[];
  applicationDates: Record<string, string>; // opportunityId -> ISO date
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'deadline' | 'match' | 'system';
  opportunityId?: string;
  timestamp: string;
  read: boolean;
}

export interface FilterState {
  query: string;
  types: OpportunityType[];
  modes: WorkMode[];
  location: string;
  skills: string[];
  minMatch: number;
  deadlineWithin: '7' | '30' | 'any';
  sort: 'match' | 'deadline' | 'newest';
}
