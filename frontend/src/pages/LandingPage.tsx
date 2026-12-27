import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Zap,
  Target,
  Clock,
  Layers,
  CheckCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MatchingPipelineVisualization } from '../components/MatchingPipelineVisualization';
import { OpportunityCard } from '../components/OpportunityCard';
import { getDeadlineData } from '../lib/dates';

export const LandingPage: React.FC = () => {
  const { authUser, isDemo, loadDemoUser, opportunities, getMatch } = useApp();
  const navigate = useNavigate();

  const handleDemoClick = async () => {
    await loadDemoUser('demo-ananya');
    navigate('/dashboard');
  };

  const flagshipOpp =
    opportunities.find((o) => o.id === 'opp-jncasr-srfp-2027') || opportunities[0];
  const flagshipBadge = flagshipOpp ? getDeadlineData(flagshipOpp.deadline) : null;

  return (
    <div className="min-h-screen bg-cream selection:bg-warm-brown selection:text-white pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 md:pt-20 pb-16 md:pb-24 border-b border-sand/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Pitch & CTAs */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface border border-sand shadow-warm-sm">
                <span className="w-2 h-2 rounded-full bg-sage animate-ping" />
                <span className="text-xs font-bold uppercase tracking-wider text-deep-brown">
                  Live Opportunity Intelligence
                </span>
              </div>

              <div className="space-y-3">
                <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-deep-brown leading-[1.15] tracking-tight">
                  Right Opportunity. <br />
                  <span className="text-warm-brown italic font-normal">Right Student.</span> <br />
                  Right Time.
                </h1>
                <p className="text-base sm:text-lg text-muted-brown max-w-xl leading-relaxed">
                  Discover internships, scholarships, hackathons, research programs and more, personalized for you. Unifying fragmented student opportunities with transparent, live eligibility proof.
                </p>
              </div>

              {/* Main CTAs */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                {authUser && !isDemo ? (
                  <Link
                    to="/dashboard"
                    className="px-7 py-3.5 rounded-2xl bg-warm-brown text-white text-sm font-bold hover:bg-warm-brown-hover transition-all shadow-warm hover:shadow-warm-md flex items-center gap-2"
                  >
                    <span>Go to Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/signup"
                      className="px-7 py-3.5 rounded-2xl bg-warm-brown text-white text-sm font-bold hover:bg-warm-brown-hover transition-all shadow-warm hover:shadow-warm-md flex items-center gap-2"
                    >
                      <span>Create Free Account</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>

                    <Link
                      to="/login"
                      className="px-6 py-3.5 rounded-2xl bg-surface border border-sand hover:border-warm-brown/60 text-deep-brown text-sm font-bold transition-all shadow-warm-sm"
                    >
                      Log In
                    </Link>
                  </>
                )}

                <button
                  type="button"
                  onClick={handleDemoClick}
                  className="px-6 py-3.5 rounded-2xl bg-beige/60 border border-sand hover:border-warm-brown/60 text-deep-brown text-sm font-bold transition-all shadow-warm-sm flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-warm-brown" />
                  <span>Try Demo Profile</span>
                </button>

                <Link
                  to="/opportunities"
                  className="px-5 py-3.5 text-sm font-semibold text-muted-brown hover:text-deep-brown transition-colors"
                >
                  Explore Opportunities →
                </Link>
              </div>

              {/* Pitch Highlights Checklist */}
              <div className="pt-4 border-t border-sand/60 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-muted-brown font-medium">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-sage flex-shrink-0" />
                  <span>Deterministic live matching</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-sage flex-shrink-0" />
                  <span>Transparent criteria proof</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-sage flex-shrink-0" />
                  <span>Deadline urgency alerts</span>
                </div>
              </div>
            </div>

            {/* Right Column: Live Interactive Floating Preview */}
            <div className="lg:col-span-5 relative flex justify-center">
              <div className="relative w-full max-w-md transform lg:rotate-2 hover:rotate-0 transition-transform duration-500 ease-out">
                {/* Floating decorative badge */}
                {flagshipBadge && (
                  <div className="absolute -top-4 -right-2 z-20 bg-surface border border-sand rounded-xl p-2.5 shadow-warm-md flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${flagshipBadge.dotColor}`} />
                    <span className="text-xs font-bold text-deep-brown">{flagshipBadge.text}</span>
                  </div>
                )}

                {/* Floating Preview Card using real OpportunityCard component */}
                {flagshipOpp && (
                  <div className="bg-surface/90 backdrop-blur-sm p-2 rounded-3xl shadow-warm-lg border border-sand">
                    <div className="bg-cream/40 p-3 rounded-2xl mb-2 flex items-center justify-between border border-sand/50">
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-warm-brown" />
                        <span className="text-xs font-serif font-bold text-deep-brown">
                          PRERANA Live Engine
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-sage bg-sage/15 px-2 py-0.5 rounded-full">
                        Verified Official Source
                      </span>
                    </div>

                    <OpportunityCard
                      opportunity={flagshipOpp}
                      match={getMatch(flagshipOpp)}
                      isSaved={false}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <section className="py-8 bg-beige/40 border-b border-sand/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div className="space-y-1">
              <div className="font-serif text-3xl font-bold text-deep-brown">
                6 Opportunity Types
              </div>
              <p className="text-xs text-muted-brown">
                Internships, Scholarships, Hackathons, Research, Competitions, Fellowships
              </p>
            </div>
            <div className="space-y-1 md:border-x md:border-sand">
              <div className="font-serif text-3xl font-bold text-deep-brown">
                1 Unified Feed
              </div>
              <p className="text-xs text-muted-brown">
                Zero scattered portals, cross-platform aggregation with instant filter sync
              </p>
            </div>
            <div className="space-y-1">
              <div className="font-serif text-3xl font-bold text-deep-brown">
                Explained Matches
              </div>
              <p className="text-xs text-muted-brown">
                Clear eligibility checklists showing exactly why you qualify or what you need
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* "How PRERANA Works" in 4 Steps */}
      <section className="py-16 md:py-24 border-b border-sand/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-warm-brown/10 text-warm-brown text-xs font-bold uppercase tracking-wider mb-2">
              <Target className="w-3.5 h-3.5" />
              <span>Simple Workflow</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-deep-brown">
              How PRERANA Works
            </h2>
            <p className="text-sm text-muted-brown mt-2">
              From disparate requirements to high-confidence applications in minutes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                title: 'Build your profile',
                desc: 'Enter your degree, year, CGPA, technical skills, and target opportunities in 4 fast steps.',
                icon: <Zap className="w-5 h-5 text-warm-brown" />,
              },
              {
                step: '02',
                title: 'AI matches you',
                desc: 'Deterministic multi-factor algorithm scores each opportunity across skills, cutoff, and goals.',
                icon: <Sparkles className="w-5 h-5 text-amber-status" />,
              },
              {
                step: '03',
                title: 'See why you match',
                desc: 'Inspect granular eligibility criteria breakdown with transparent verification for every single item.',
                icon: <ShieldCheck className="w-5 h-5 text-sage" />,
              },
              {
                step: '04',
                title: 'Never miss a deadline',
                desc: 'Automated urgency alerts prioritize opportunities closing in 2 to 5 days so you submit on time.',
                icon: <Clock className="w-5 h-5 text-terracotta" />,
              },
            ].map((item) => (
              <div
                key={item.step}
                className="bg-surface border border-sand rounded-2xl p-6 shadow-warm-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-serif text-2xl font-bold text-sand-dark">
                      {item.step}
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-cream border border-sand flex items-center justify-center">
                      {item.icon}
                    </div>
                  </div>
                  <h3 className="font-serif text-lg font-bold text-deep-brown mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-muted-brown leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Embedded Matching Engine Pipeline Visualization */}
      <section className="py-16 md:py-20 border-b border-sand/70 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <MatchingPipelineVisualization isEmbedded />
        </div>
      </section>

      {/* Footer */}
      <footer className="pt-16 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-sand">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-xl font-bold text-deep-brown">PRERANA</span>
                <span className="w-1.5 h-1.5 rounded-full bg-warm-brown" />
              </div>
              <p className="text-xs text-muted-brown mt-1">
                Right Opportunity. Right Student. Right Time.
              </p>
            </div>

            <div className="flex items-center gap-6 text-xs font-semibold text-muted-brown">
              <Link to="/opportunities" className="hover:text-deep-brown">
                All Opportunities
              </Link>
              <Link to="/how-it-matches" className="hover:text-deep-brown">
                Matching Pipeline
              </Link>
              <Link to="/onboarding" className="hover:text-deep-brown">
                Student Onboarding
              </Link>
              <button
                type="button"
                onClick={handleDemoClick}
                className="text-warm-brown hover:underline"
              >
                Launch Demo
              </button>
            </div>
          </div>

          <div className="pt-6 text-center text-[11px] text-muted-brown flex flex-col sm:flex-row items-center justify-between gap-2">
            <span>© 2026 PRERANA Inc. Built for Ideathon Pitch Presentation.</span>
            <span>FastAPI Architecture Ready · Pure TypeScript Matching Engine</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
