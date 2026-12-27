import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  CheckCircle2,
  Clock,
  Trash2,
  ExternalLink,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useSaved } from '../hooks/useSaved';
import { OpportunityCard } from '../components/OpportunityCard';
import { DeadlineBadge } from '../components/DeadlineBadge';
import { EmptyState } from '../components/FeedbackAndModals';
import { formatReadableDate } from '../lib/dates';

export const SavedPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'saved' | 'applied' | 'deadlines'>('saved');
  const { profile, authUser, isDemo, getMatch } = useApp();
  const {
    savedOpportunities,
    appliedOpportunities,
    deadlinesTimeline,
    toggleSave,
    applyOpportunity,
  } = useSaved();

  return (
    <div className="min-h-screen bg-cream pb-24 pt-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="font-serif text-3xl font-bold text-deep-brown">
            Saved & Applications
          </h1>
          <p className="text-xs text-muted-brown mt-0.5">
            Monitor upcoming closing deadlines and manage your active application pipeline.
          </p>
        </div>

        {/* Tab Bar Navigation */}
        <div className="flex border-b border-sand mb-8 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('saved')}
            className={`py-3 px-4 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
              activeTab === 'saved'
                ? 'border-warm-brown text-deep-brown'
                : 'border-transparent text-muted-brown hover:text-deep-brown'
            }`}
          >
            <Bookmark className="w-4 h-4" />
            <span>Saved Opportunities ({savedOpportunities.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('applied')}
            className={`py-3 px-4 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
              activeTab === 'applied'
                ? 'border-warm-brown text-deep-brown'
                : 'border-transparent text-muted-brown hover:text-deep-brown'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Applied ({appliedOpportunities.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('deadlines')}
            className={`py-3 px-4 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
              activeTab === 'deadlines'
                ? 'border-warm-brown text-deep-brown'
                : 'border-transparent text-muted-brown hover:text-deep-brown'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Upcoming Deadlines Timeline</span>
          </button>
        </div>

        {/* TAB 1: SAVED */}
        {activeTab === 'saved' && (
          <div>
            {savedOpportunities.length === 0 ? (
              <EmptyState
                title="No saved opportunities yet"
                description="Save opportunities from your dashboard or browse feed to keep track of closing dates and requirements."
                actionText="Explore Opportunities"
                onAction={() => window.location.assign('/opportunities')}
                icon={<Bookmark className="w-5 h-5 text-warm-brown" />}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {savedOpportunities.map((opp) => (
                  <div key={opp.id} className="relative group">
                    <OpportunityCard
                      opportunity={opp}
                      match={getMatch(opp)}
                      isSaved={true}
                      isApplied={appliedOpportunities.some((a) => a.id === opp.id)}
                      onToggleSave={toggleSave}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: APPLIED */}
        {activeTab === 'applied' && (
          <div>
            {appliedOpportunities.length === 0 ? (
              <EmptyState
                title="No applications tracked yet"
                description="When applying through PRERANA, confirm your submission to automatically log it here."
                actionText="View Best Matches"
                onAction={() => window.location.assign('/dashboard')}
                icon={<CheckCircle2 className="w-5 h-5 text-sage" />}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {appliedOpportunities.map((opp) => (
                  <OpportunityCard
                    key={opp.id}
                    opportunity={opp}
                    match={getMatch(opp)}
                    isSaved={savedOpportunities.some((s) => s.id === opp.id)}
                    isApplied={true}
                    onToggleSave={toggleSave}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: UPCOMING DEADLINES TIMELINE */}
        {activeTab === 'deadlines' && (
          <div className="space-y-8 max-w-4xl mx-auto">
            <div className="p-4 rounded-2xl bg-surface border border-sand flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs">
                <Calendar className="w-4 h-4 text-warm-brown flex-shrink-0" />
                <span className="text-deep-brown font-medium">
                  {isDemo
                    ? 'Email reminders are disabled in Demo Preview (confirmed real accounts only).'
                    : authUser?.email || profile?.email
                    ? `Daily deadline email reminders active for ${authUser?.email || profile?.email}`
                    : 'Confirm your login email to receive daily deadline reminder emails.'}
                </span>
              </div>
              <Link
                to="/profile"
                className="text-xs font-bold text-warm-brown hover:underline flex-shrink-0"
              >
                {profile?.email ? 'Manage Email' : 'Add Email →'}
              </Link>
            </div>
            {deadlinesTimeline.all.length === 0 ? (
              <EmptyState
                title="Your deadline tracker is empty"
                description="Bookmark opportunities to track their closing dates across weekly and monthly schedules."
                actionText="Browse Feed"
                onAction={() => window.location.assign('/opportunities')}
                icon={<Clock className="w-5 h-5 text-terracotta" />}
              />
            ) : (
              <>
                {/* Urgent This Week */}
                {deadlinesTimeline.thisWeek.length > 0 && (
                  <div className="bg-surface border border-sand rounded-2xl p-6 shadow-warm-sm">
                    <div className="flex items-center gap-2 mb-4 pb-3 border-b border-sand">
                      <span className="w-2.5 h-2.5 rounded-full bg-terracotta animate-pulse" />
                      <h3 className="font-serif text-lg font-bold text-deep-brown">
                        Urgent: Closing This Week (≤ 7 Days)
                      </h3>
                    </div>

                    <div className="space-y-3">
                      {deadlinesTimeline.thisWeek.map((opp) => (
                        <div
                          key={opp.id}
                          className="p-4 rounded-xl border border-terracotta/25 bg-terracotta/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-deep-brown">{opp.title}</span>
                              <DeadlineBadge deadline={opp.deadline} compact />
                            </div>
                            <div className="text-xs text-muted-brown mt-0.5">
                              {opp.organization} · {opp.mode} · Deadline: {formatReadableDate(opp.deadline)}
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <Link
                              to={`/opportunities/${opp.id}`}
                              className="px-4 py-1.5 rounded-lg bg-surface border border-sand text-xs font-semibold hover:bg-beige/40"
                            >
                              Review & Apply
                            </Link>
                            <button
                              type="button"
                              onClick={() => toggleSave(opp.id)}
                              className="p-2 text-muted-brown hover:text-terracotta"
                              title="Remove from saved"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* This Month */}
                {deadlinesTimeline.thisMonth.length > 0 && (
                  <div className="bg-surface border border-sand rounded-2xl p-6 shadow-warm-sm">
                    <div className="flex items-center gap-2 mb-4 pb-3 border-b border-sand">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-status" />
                      <h3 className="font-serif text-lg font-bold text-deep-brown">
                        This Month (8–30 Days)
                      </h3>
                    </div>

                    <div className="space-y-3">
                      {deadlinesTimeline.thisMonth.map((opp) => (
                        <div
                          key={opp.id}
                          className="p-4 rounded-xl border border-sand/70 bg-cream/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-deep-brown">{opp.title}</span>
                              <DeadlineBadge deadline={opp.deadline} compact />
                            </div>
                            <div className="text-xs text-muted-brown mt-0.5">
                              {opp.organization} · Deadline: {formatReadableDate(opp.deadline)}
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <Link
                              to={`/opportunities/${opp.id}`}
                              className="px-4 py-1.5 rounded-lg bg-surface border border-sand text-xs font-semibold hover:bg-beige/40"
                            >
                              Details
                            </Link>
                            <button
                              type="button"
                              onClick={() => toggleSave(opp.id)}
                              className="p-2 text-muted-brown hover:text-terracotta"
                              title="Remove from saved"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Later */}
                {deadlinesTimeline.later.length > 0 && (
                  <div className="bg-surface border border-sand rounded-2xl p-6 shadow-warm-sm">
                    <div className="flex items-center gap-2 mb-4 pb-3 border-b border-sand">
                      <span className="w-2.5 h-2.5 rounded-full bg-sage" />
                      <h3 className="font-serif text-lg font-bold text-deep-brown">
                        Later (30+ Days Remaining)
                      </h3>
                    </div>

                    <div className="space-y-3">
                      {deadlinesTimeline.later.map((opp) => (
                        <div
                          key={opp.id}
                          className="p-4 rounded-xl border border-sand/70 bg-cream/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-deep-brown">{opp.title}</span>
                              <DeadlineBadge deadline={opp.deadline} compact />
                            </div>
                            <div className="text-xs text-muted-brown mt-0.5">
                              {opp.organization} · Deadline: {formatReadableDate(opp.deadline)}
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <Link
                              to={`/opportunities/${opp.id}`}
                              className="px-4 py-1.5 rounded-lg bg-surface border border-sand text-xs font-semibold hover:bg-beige/40"
                            >
                              Details
                            </Link>
                            <button
                              type="button"
                              onClick={() => toggleSave(opp.id)}
                              className="p-2 text-muted-brown hover:text-terracotta"
                              title="Remove from saved"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
