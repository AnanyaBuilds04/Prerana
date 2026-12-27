import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  TrendingUp,
  Clock,
  Layers,
  CheckCircle2,
  X,
  Target,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useOpportunities } from '../hooks/useOpportunities';
import { useProfile } from '../hooks/useProfile';
import { OpportunityCard } from '../components/OpportunityCard';
import { DashboardCard } from '../components/DashboardCard';
import { OpportunityCardSkeleton, EmptyState } from '../components/FeedbackAndModals';

export const DashboardPage: React.FC = () => {
  const {
    isDemo,
    exitDemoMode,
    profile,
    loadingProfile,
    lastRankUpdateBanner,
    dismissRankBanner,
    savedIds,
    appliedIds,
    toggleSave,
    getMatch,
  } = useApp();

  const {
    opportunities,
    loading,
    error,
    retry,
    countsByType,
    topMatches,
    closingSoon,
    highFitCount,
  } = useOpportunities();

  const savedClosingSoonCount = closingSoon.filter((o) => savedIds.includes(o.id)).length;

  const { completeness, completenessNudge } = useProfile();

  if (!loadingProfile && !profile) {
    return <Navigate to="/onboarding" replace />;
  }

  return (
    <div className="min-h-screen bg-cream pb-24 pt-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Isolated Demo Preview Banner */}
        {isDemo && (
          <div className="p-3.5 rounded-2xl bg-amber-status/10 border border-amber-status/30 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-deep-brown">
              <Sparkles className="w-4 h-4 text-amber-status-dark flex-shrink-0" />
              <span>
                <strong>Demo Preview Mode:</strong> Changes here never affect real accounts.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to="/signup"
                className="px-3 py-1.5 rounded-lg bg-warm-brown text-white text-xs font-bold hover:bg-warm-brown-hover"
              >
                Create Account
              </Link>
              <button
                type="button"
                onClick={exitDemoMode}
                className="px-3 py-1.5 rounded-lg bg-surface border border-sand text-xs font-semibold text-deep-brown hover:border-warm-brown"
              >
                Exit Demo
              </button>
            </div>
          </div>
        )}

        {/* Dynamic Match Rank Shift Banner */}
        {lastRankUpdateBanner && (
          <div className="p-4 rounded-2xl bg-warm-brown/10 border border-warm-brown/30 flex items-center justify-between gap-4 animate-slide-up">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-warm-brown flex-shrink-0" />
              <span className="text-sm font-semibold text-deep-brown">
                {lastRankUpdateBanner}
              </span>
            </div>
            <button
              type="button"
              onClick={dismissRankBanner}
              className="text-muted-brown hover:text-deep-brown p-1"
              aria-label="Dismiss banner"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Saved Upcoming Deadlines Highlight Banner */}
        {savedClosingSoonCount > 0 && (
          <div className="p-4 rounded-2xl bg-terracotta/10 border border-terracotta/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Clock className="w-5 h-5 text-terracotta flex-shrink-0" />
              <span className="text-sm font-semibold text-deep-brown">
                Urgent Deadlines: {savedClosingSoonCount} saved opportunit
                {savedClosingSoonCount === 1 ? 'y closes' : 'ies close'} within 7 days.
              </span>
            </div>
            <Link
              to="/saved"
              className="text-xs font-bold text-terracotta hover:underline flex items-center gap-1 flex-shrink-0"
            >
              <span>Review Deadlines Timeline</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* Welcome Header & Headline Stat */}
        <div className="bg-surface border border-sand rounded-3xl p-6 sm:p-8 shadow-warm-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-warm-brown bg-warm-brown/10 px-3 py-1 rounded-full mb-2">
              <Target className="w-3.5 h-3.5" />
              <span>Personalized Opportunity Intelligence</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-deep-brown">
              Welcome back, {profile?.name || 'Student'}
            </h1>
            <p className="text-base text-muted-brown mt-1">
              <strong className="text-deep-brown font-serif text-lg font-bold">
                {highFitCount} opportunities
              </strong>{' '}
              match your profile with strong confidence (75%+).
            </p>
          </div>

          {/* Profile Completeness Mini-Card */}
          <div className="bg-cream/80 border border-sand rounded-2xl p-4 min-w-[240px]">
            <div className="flex justify-between items-center text-xs font-semibold mb-1.5">
              <span className="text-muted-brown">Profile Strength</span>
              <span className="text-deep-brown font-bold">{completeness}%</span>
            </div>
            <div className="w-full bg-sand/60 h-2 rounded-full overflow-hidden mb-2">
              <div
                className="bg-warm-brown h-full rounded-full transition-all duration-500"
                style={{ width: `${completeness}%` }}
              />
            </div>
            <p className="text-[11px] text-muted-brown font-medium leading-snug">
              {completenessNudge}
            </p>
            <Link
              to="/profile"
              className="text-[11px] font-bold text-warm-brown hover:underline inline-block mt-2"
            >
              Update profile →
            </Link>
          </div>
        </div>

        {/* Counts By Type Row */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-xl font-bold text-deep-brown">
              Explore by Format
            </h2>
            <Link
              to="/opportunities"
              className="text-xs font-semibold text-warm-brown hover:underline"
            >
              View all formats →
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            <DashboardCard type="Internship" count={countsByType.Internship || 0} />
            <DashboardCard type="Scholarship" count={countsByType.Scholarship || 0} />
            <DashboardCard type="Hackathon" count={countsByType.Hackathon || 0} />
            <DashboardCard type="Research" count={countsByType.Research || 0} />
            <DashboardCard type="Competition" count={countsByType.Competition || 0} />
            <DashboardCard type="Fellowship" count={countsByType.Fellowship || 0} />
          </div>
        </div>

        {/* Best Matches Grid */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-warm-brown" />
              <h2 className="font-serif text-xl font-bold text-deep-brown">
                Best Matches
              </h2>
            </div>
            <Link
              to="/opportunities?sort=match"
              className="text-xs font-semibold text-warm-brown hover:underline flex items-center gap-1"
            >
              <span>View all ranked matches</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <OpportunityCardSkeleton key={n} />
              ))}
            </div>
          ) : error ? (
            <EmptyState
              icon={<AlertCircle className="w-5 h-5 text-terracotta" />}
              title="Couldn't load opportunities"
              description={error}
              actionText="Retry"
              onAction={retry}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {topMatches.map((opp) => (
                <OpportunityCard
                  key={opp.id}
                  opportunity={opp}
                  match={getMatch(opp)}
                  isSaved={savedIds.includes(opp.id)}
                  isApplied={appliedIds.includes(opp.id)}
                  onToggleSave={toggleSave}
                />
              ))}
            </div>
          )}
        </div>

        {/* Closing Soon Strip */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-terracotta" />
              <h2 className="font-serif text-xl font-bold text-deep-brown">
                Closing Soon (Next 7 Days)
              </h2>
            </div>
            <Link
              to="/opportunities?deadline_within=7&sort=deadline"
              className="text-xs font-semibold text-warm-brown hover:underline"
            >
              View urgency tracker →
            </Link>
          </div>

          {closingSoon.length === 0 ? (
            <div className="bg-surface border border-sand rounded-2xl p-6 text-center text-sm text-muted-brown">
              No deadlines in the next 7 days
            </div>
          ) : (
            <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar">
              {closingSoon.slice(0, 5).map((opp) => (
                <div key={opp.id} className="min-w-[300px] sm:min-w-[340px] flex-shrink-0">
                  <OpportunityCard
                    opportunity={opp}
                    match={getMatch(opp)}
                    isSaved={savedIds.includes(opp.id)}
                    isApplied={appliedIds.includes(opp.id)}
                    onToggleSave={toggleSave}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Opportunities Recommended For You */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-xl font-bold text-deep-brown">
              Opportunities Recommended For You
            </h2>
            <Link
              to="/opportunities"
              className="text-xs font-semibold text-warm-brown hover:underline"
            >
              Browse entire feed ({opportunities.length}) →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {opportunities.slice(0, 6).map((opp) => (
              <OpportunityCard
                key={opp.id}
                opportunity={opp}
                match={getMatch(opp)}
                isSaved={savedIds.includes(opp.id)}
                isApplied={appliedIds.includes(opp.id)}
                onToggleSave={toggleSave}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
