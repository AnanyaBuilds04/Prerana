import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Bookmark,
  Send,
  ExternalLink,
  MapPin,
  Calendar,
  Gift,
  CheckCircle2,
  Clock,
  ArrowLeft,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { fetchOpportunityById } from '../api/opportunities';
import { fetchMatchForOpportunity } from '../api/matches';
import { Opportunity, MatchResult } from '../types';
import { MatchScore } from '../components/MatchScore';
import { DeadlineBadge } from '../components/DeadlineBadge';
import { TypeChip, SkillChip } from '../components/Chips';
import { EligibilityCheck } from '../components/EligibilityCheck';
import { OpportunityCard } from '../components/OpportunityCard';
import { Modal } from '../components/FeedbackAndModals';
import { formatReadableDate } from '../lib/dates';

export const OpportunityDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    profile,
    savedIds,
    appliedIds,
    toggleSave,
    applyOpportunity,
    getMatch,
    opportunities,
  } = useApp();

  const [opp, setOpp] = useState<Opportunity | null>(null);
  const [apiMatch, setApiMatch] = useState<MatchResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [applyModalOpen, setApplyModalOpen] = useState(false);

  useEffect(() => {
    let isCancelled = false;
    async function load() {
      if (!id) return;
      setLoading(true);
      setLoadError(null);
      try {
        const res = await fetchOpportunityById(id);
        if (!isCancelled) {
          setOpp(res);
        }
        if (res && profile) {
          try {
            const m = await fetchMatchForOpportunity(profile, res.id);
            if (!isCancelled) {
              setApiMatch(m);
            }
          } catch (matchErr) {
            console.error('Failed to fetch match details:', matchErr);
          }
        }
      } catch (err) {
        if (!isCancelled) {
          setOpp(null);
          setLoadError(
            err instanceof Error ? err.message : 'Unable to load opportunity details.'
          );
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }
    load();
    return () => {
      isCancelled = true;
    };
  }, [id, profile, retryCount]);

  if (loading) {
    return (
      <div className="min-h-screen bg-cream py-16 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-sand border-t-warm-brown rounded-full animate-spin" />
          <span className="text-xs font-serif text-muted-brown">
            Loading opportunity criteria…
          </span>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen bg-cream py-16 px-4 text-center max-w-md mx-auto">
        <AlertCircle className="w-8 h-8 text-terracotta mx-auto mb-3" />
        <h2 className="font-serif text-2xl font-bold text-deep-brown mb-2">
          Couldn't Load Opportunity
        </h2>
        <p className="text-xs text-muted-brown mb-6">{loadError}</p>
        <button
          type="button"
          onClick={() => setRetryCount((c) => c + 1)}
          className="px-5 py-2.5 rounded-xl bg-warm-brown text-white text-xs font-semibold hover:bg-warm-brown-hover transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!opp) {
    return (
      <div className="min-h-screen bg-cream py-16 px-4 text-center">
        <h2 className="font-serif text-2xl font-bold text-deep-brown mb-2">
          Opportunity Not Found
        </h2>
        <p className="text-xs text-muted-brown mb-6">
          The opportunity you requested does not exist or may have expired.
        </p>
        <Link
          to="/opportunities"
          className="px-5 py-2.5 rounded-xl bg-warm-brown text-white text-xs font-bold"
        >
          Return to Opportunities
        </Link>
      </div>
    );
  }

  const isSaved = savedIds.includes(opp.id);
  const isApplied = appliedIds.includes(opp.id);
  const match = apiMatch || getMatch(opp);
  const officialUrl = opp.officialUrl || opp.applyUrl;

  const related = opportunities
    .filter((o) => o.id !== opp.id && (o.type === opp.type || o.mode === opp.mode))
    .slice(0, 3);

  const handleApplyConfirm = async () => {
    await applyOpportunity(opp.id);
    setApplyModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-cream pb-24 pt-6">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Back Link */}
        <div>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-brown hover:text-deep-brown transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to results</span>
          </button>
        </div>

        {/* Opportunity Hero Header Card */}
        <div className="bg-surface border border-sand rounded-3xl p-6 sm:p-8 shadow-warm-sm">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pb-6 border-b border-sand">
            <div className="space-y-3 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <TypeChip type={opp.type} />
                <span className="inline-flex items-center gap-1 text-xs text-muted-brown bg-beige/40 px-2.5 py-1 rounded-full border border-sand/70">
                  <MapPin className="w-3 h-3 text-warm-brown" />
                  <span>{opp.mode === 'Remote' ? 'Remote' : opp.location}</span>
                </span>
                <DeadlineBadge deadline={opp.deadline} />
              </div>

              <div>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-deep-brown">
                  {opp.title}
                </h1>
                <p className="text-sm font-semibold text-muted-brown mt-0.5">
                  {opp.organization}
                </p>
              </div>

              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-warm-brown bg-warm-brown/10 px-3 py-1 rounded-xl">
                <Gift className="w-3.5 h-3.5" />
                <span>{opp.stipendOrPrize || 'Not specified'}</span>
              </div>
            </div>

            {/* Match Ring + Action Buttons */}
            <div className="flex flex-col sm:flex-row md:flex-col items-start md:items-end gap-4 flex-shrink-0">
              {match && (
                <MatchScore
                  score={match.score}
                  band={match.band}
                  size="lg"
                  showBandLabel={true}
                />
              )}

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => toggleSave(opp.id)}
                  className={`px-4 py-2.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 ${
                    isSaved
                      ? 'bg-warm-brown/10 border-warm-brown text-warm-brown shadow-warm-sm'
                      : 'bg-surface border-sand text-deep-brown hover:bg-beige/40'
                  }`}
                  aria-label={isSaved ? 'Unsave opportunity' : 'Save opportunity'}
                >
                  <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-warm-brown' : ''}`} />
                  <span>{isSaved ? 'Saved' : 'Save'}</span>
                </button>

                {isApplied ? (
                  <div className="flex items-center gap-2">
                    <span className="px-5 py-2.5 rounded-xl bg-sage text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-warm-sm">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Applied</span>
                    </span>
                    <a
                      href={officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2.5 rounded-xl border border-sand bg-surface text-deep-brown text-xs font-bold hover:bg-beige/40 inline-flex items-center gap-1.5"
                    >
                      <span>Official Page</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                ) : (
                  <a
                    href={officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setApplyModalOpen(true)}
                    className="px-6 py-2.5 rounded-xl bg-warm-brown text-white text-xs font-bold hover:bg-warm-brown-hover transition-colors shadow-warm flex items-center gap-1.5"
                  >
                    <span>Apply Now</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Quick Meta Row */}
          <div className="pt-4 grid grid-cols-2 sm:grid-cols-5 gap-4 text-xs">
            <div>
              <span className="text-muted-brown block">Application Deadline</span>
              <strong className="text-deep-brown font-semibold">
                {formatReadableDate(opp.deadline)}
              </strong>
            </div>
            <div>
              <span className="text-muted-brown block">Experience Required</span>
              <strong className="text-deep-brown font-semibold">
                {!opp.eligibility.experience || opp.eligibility.experience === 'Any'
                  ? 'Not specified'
                  : opp.eligibility.experience}
              </strong>
            </div>
            <div>
              <span className="text-muted-brown block">Academic Requirement</span>
              <strong className="text-deep-brown font-semibold">
                {opp.eligibility.minCgpaText ||
                  (opp.eligibility.minCgpa && opp.eligibility.minCgpa > 0
                    ? `Min ${opp.eligibility.minCgpa.toFixed(2)} CGPA`
                    : 'Not specified')}
              </strong>
            </div>
            <div>
              <span className="text-muted-brown block">Eligible Years</span>
              <strong className="text-deep-brown font-semibold">
                {opp.eligibility.yearsText ||
                  (opp.eligibility.years?.length
                    ? `Year ${opp.eligibility.years.join(', ')}`
                    : 'Not specified')}
              </strong>
            </div>
            <div>
              <span className="text-muted-brown block">Date Checked</span>
              <strong className="text-deep-brown font-semibold">
                {opp.dateChecked ? formatReadableDate(opp.dateChecked) : 'Not specified'}
              </strong>
            </div>
          </div>
        </div>

        {/* HERO SECTION: "WHY AM I A MATCH?" (EligibilityCheck component) */}
        {match ? (
          <EligibilityCheck match={match} />
        ) : (
          <div className="bg-surface border border-sand rounded-2xl p-6 text-center">
            <Sparkles className="w-8 h-8 text-warm-brown mx-auto mb-2" />
            <h3 className="font-serif text-lg font-bold text-deep-brown">
              Unlock Eligibility Analysis
            </h3>
            <p className="text-xs text-muted-brown max-w-md mx-auto mb-4">
              Set up your student profile to view live criteria breakdown and personalized match scores.
            </p>
            <Link
              to="/onboarding"
              className="px-5 py-2.5 rounded-xl bg-warm-brown text-white text-xs font-bold inline-block"
            >
              Complete Profile Setup
            </Link>
          </div>
        )}

        {/* Details & Benefits Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Main Description */}
          <div className="md:col-span-8 space-y-6">
            <div className="bg-surface border border-sand rounded-2xl p-6 shadow-warm-sm">
              <h3 className="font-serif text-lg font-bold text-deep-brown mb-3">
                About the Opportunity
              </h3>
              <p className="text-sm text-deep-brown/85 leading-relaxed whitespace-pre-line">
                {opp.description}
              </p>
            </div>

            {/* Benefits & Perks */}
            {opp.benefits && opp.benefits.length > 0 && (
              <div className="bg-surface border border-sand rounded-2xl p-6 shadow-warm-sm">
                <h3 className="font-serif text-lg font-bold text-deep-brown mb-3">
                  Benefits & Recognition
                </h3>
                <ul className="space-y-2.5">
                  {opp.benefits.map((benefit, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs text-deep-brown/90 font-medium">
                      <CheckCircle2 className="w-4 h-4 text-sage flex-shrink-0 mt-0.5" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Skills & Prerequisites Sidebar */}
          <div className="md:col-span-4 space-y-6">
            <div className="bg-surface border border-sand rounded-2xl p-6 shadow-warm-sm">
              <h3 className="font-serif text-base font-bold text-deep-brown mb-3">
                Required Skills
              </h3>
              <p className="text-xs text-muted-brown mb-3">
                Matched skills are highlighted in warm brown based on your profile.
              </p>
              <div className="flex flex-wrap gap-1.5">
                {opp.skillsRequired.length > 0 ? (
                  opp.skillsRequired.map((skill) => {
                    const isMatched = match?.matchedSkills.some(
                      (s) => s.toLowerCase() === skill.toLowerCase()
                    );
                    return (
                      <SkillChip
                        key={skill}
                        skill={skill}
                        matched={isMatched}
                      />
                    );
                  })
                ) : (
                  <span className="text-xs text-muted-brown">Not specified</span>
                )}
              </div>
            </div>

            <div className="bg-surface border border-sand rounded-2xl p-6 shadow-warm-sm">
              <h3 className="font-serif text-base font-bold text-deep-brown mb-3">
                Target Disciplines & Eligibility
              </h3>
              {opp.eligibility.eligibilitySummary && (
                <p className="text-xs text-muted-brown mb-3 leading-relaxed">
                  {opp.eligibility.eligibilitySummary}
                </p>
              )}
              <div className="space-y-1.5 text-xs">
                {opp.eligibility.branches && opp.eligibility.branches.length > 0 ? (
                  opp.eligibility.branches.map((b) => (
                    <div key={b} className="p-2 rounded-lg bg-cream/70 border border-sand/60 text-deep-brown font-medium">
                      {b}
                    </div>
                  ))
                ) : (
                  <div className="p-2 rounded-lg bg-cream/70 border border-sand/60 text-deep-brown font-medium">
                    {opp.eligibility.branchesText || 'Not specified'}
                  </div>
                )}
              </div>
            </div>

            <div className="bg-surface border border-sand rounded-2xl p-6 shadow-warm-sm text-xs space-y-2">
              <h3 className="font-serif text-base font-bold text-deep-brown mb-2">
                Official Source Verification
              </h3>
              <div className="flex justify-between gap-2">
                <span className="text-muted-brown">Date Checked</span>
                <strong className="text-deep-brown">{opp.dateChecked || 'Not specified'}</strong>
              </div>
              <a
                href={officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-warm-brown font-bold hover:underline break-all pt-1"
              >
                <span>View Official Website</span>
                <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
              </a>
            </div>
          </div>
        </div>

        {/* Related Opportunities Row */}
        {related.length > 0 && (
          <div className="pt-6 border-t border-sand">
            <h3 className="font-serif text-xl font-bold text-deep-brown mb-4">
              Similar Opportunities You Might Like
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {related.map((item) => (
                <OpportunityCard
                  key={item.id}
                  opportunity={item}
                  match={getMatch(item)}
                  isSaved={savedIds.includes(item.id)}
                  isApplied={appliedIds.includes(item.id)}
                  onToggleSave={toggleSave}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Apply Confirmation Modal */}
      <Modal
        isOpen={applyModalOpen}
        onClose={() => setApplyModalOpen(false)}
        title="Application Submission"
      >
        <div className="space-y-4 text-deep-brown">
          <p className="text-sm text-muted-brown leading-relaxed">
            You will be redirected to the official external portal for{' '}
            <strong className="text-deep-brown">{opp.title}</strong> at{' '}
            <strong className="text-deep-brown">{opp.organization}</strong>.
          </p>

          <div className="p-4 rounded-xl bg-beige/40 border border-sand/70 text-xs text-muted-brown space-y-1">
            <div className="font-bold text-deep-brown">Tracking Tip:</div>
            <div>
              Click <strong>"I've applied"</strong> once submitted to track deadlines and application status in your Saved dashboard.
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-3 border-t border-sand">
            <a
              href={officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-2.5 px-4 rounded-xl border border-sand bg-surface text-center text-xs font-bold hover:bg-beige/40 flex items-center justify-center gap-1.5"
            >
              <span>Open official application</span>
              <ExternalLink className="w-3.5 h-3.5 text-muted-brown" />
            </a>

            <button
              type="button"
              onClick={handleApplyConfirm}
              className="flex-1 py-2.5 px-4 rounded-xl bg-warm-brown text-white text-xs font-bold hover:bg-warm-brown-hover transition-colors shadow-warm-sm flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4 text-cream" />
              <span>I've applied</span>
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
