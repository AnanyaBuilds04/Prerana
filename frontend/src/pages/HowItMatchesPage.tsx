import React from 'react';
import {
  Layers,
  Cpu,
  ShieldCheck,
  Sparkles,
  Sliders,
  CheckCircle2,
} from 'lucide-react';
import { MatchingPipelineVisualization } from '../components/MatchingPipelineVisualization';

export const HowItMatchesPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-cream pb-24 pt-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-warm-brown bg-warm-brown/10 px-3 py-1 rounded-full mb-2">
            <Cpu className="w-3.5 h-3.5" />
            <span>Deterministic Scoring Architecture</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-deep-brown">
            How PRERANA Matches Opportunities
          </h1>
          <p className="text-sm text-muted-brown mt-2 leading-relaxed">
            Unlike black-box recommendation engines, PRERANA combines deterministic eligibility gates with multi-factor weighted heuristics to explain precisely why you match or where you have an addressable gap.
          </p>
        </div>

        {/* The 4-Stage Interactive Pipeline */}
        <MatchingPipelineVisualization />

        {/* Algorithm Weighting Formula */}
        <div className="bg-surface border border-sand rounded-3xl p-6 sm:p-8 shadow-warm-sm">
          <h2 className="font-serif text-2xl font-bold text-deep-brown mb-2">
            Multi-Variable Weighted Blend Formula
          </h2>
          <p className="text-xs text-muted-brown mb-6">
            Every opportunity calculates a dynamic 0 to 100 score on each profile update:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                weight: '35%',
                title: 'Technical & Academic Skills',
                desc: 'Coverage ratio of hard prerequisite skills (e.g. Python, SQL, Machine Learning) against listed requirements.',
                color: 'border-warm-brown bg-warm-brown/5 text-warm-brown',
              },
              {
                weight: '30%',
                title: 'Hard Eligibility Gates',
                desc: 'Academic year (1–5), eligible branch/discipline list, and minimum academic CGPA cutoff.',
                color: 'border-sage bg-sage/5 text-sage-dark',
              },
              {
                weight: '15%',
                title: 'Interest & Goal Alignment',
                desc: 'Semantic overlap with student career objectives (e.g. ML Engineer) and chosen domain tags.',
                color: 'border-amber-status bg-amber-status/5 text-amber-status-dark',
              },
              {
                weight: '10%',
                title: 'Location & Work Mode',
                desc: 'Geographic proximity or remote preference verification for on-site, hybrid, and remote roles.',
                color: 'border-sand bg-cream text-deep-brown',
              },
              {
                weight: '5%',
                title: 'Format Preference',
                desc: 'Alignment with target opportunity types (Internships, Scholarships, Hackathons, etc.).',
                color: 'border-sand bg-cream text-deep-brown',
              },
              {
                weight: '5%',
                title: 'Experience Level',
                desc: 'Ensures opportunities tailored for Beginners, Intermediates, or Advanced specialists match student history.',
                color: 'border-sand bg-cream text-deep-brown',
              },
            ].map((item) => (
              <div
                key={item.title}
                className={`p-5 rounded-2xl border ${item.color} flex flex-col justify-between`}
              >
                <div>
                  <div className="font-serif text-3xl font-bold mb-1">{item.weight}</div>
                  <h4 className="text-sm font-bold text-deep-brown mb-1">{item.title}</h4>
                  <p className="text-xs text-muted-brown leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Mandatory Rules & Fail-Safe Logic */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-surface border border-sand rounded-2xl p-6 shadow-warm-sm">
            <div className="flex items-center gap-2 pb-3 mb-3 border-b border-sand">
              <ShieldCheck className="w-5 h-5 text-terracotta" />
              <h3 className="font-serif text-lg font-bold text-deep-brown">
                Mandatory Prerequisite Capping
              </h3>
            </div>
            <p className="text-xs text-muted-brown leading-relaxed mb-3">
              If an opportunity marks an eligibility criterion as <strong>mandatory</strong> (such as strict graduating year or specialized branch prerequisites) and the student does not satisfy it:
            </p>
            <ul className="space-y-2 text-xs text-deep-brown">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-terracotta flex-shrink-0 mt-0.5" />
                <span>The overall match score is immediately capped at <strong>55%</strong> maximum.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-terracotta flex-shrink-0 mt-0.5" />
                <span>A prominent <strong>"Likely Ineligible"</strong> warning banner is displayed.</span>
              </li>
            </ul>
          </div>

          <div className="bg-surface border border-sand rounded-2xl p-6 shadow-warm-sm">
            <div className="flex items-center gap-2 pb-3 mb-3 border-b border-sand">
              <Sparkles className="w-5 h-5 text-warm-brown" />
              <h3 className="font-serif text-lg font-bold text-deep-brown">
                Flexible CGPA Advisory
              </h3>
            </div>
            <p className="text-xs text-muted-brown leading-relaxed mb-3">
              When an opportunity has a flexible cutoff and the student falls slightly below the threshold:
            </p>
            <ul className="space-y-2 text-xs text-deep-brown">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-status flex-shrink-0 mt-0.5" />
                <span>The opportunity retains an <strong>Excellent / Strong Match</strong> band (e.g. ~92%) if skills and disciplines align.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-status flex-shrink-0 mt-0.5" />
                <span>An advisory note prompts the student to check whether the CGPA can be waived through portfolio demonstration.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
