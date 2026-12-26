import React, { useState, useEffect } from 'react';
import {
  RotateCcw,
  Sparkles,
  CheckCircle2,
  Cpu,
  UserCheck,
  Award,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MatchScore } from './MatchScore';
import { TypeChip } from './Chips';

export const MatchingPipelineVisualization: React.FC<{ isEmbedded?: boolean }> = ({
  isEmbedded = false,
}) => {
  const { profile, opportunities, getMatch } = useApp();
  const [activeStage, setActiveStage] = useState<number>(4);
  const [isScanning, setIsScanning] = useState<boolean>(false);

  // Default fallback profile for guests on landing page
  const displayProfile = profile || {
    name: 'Ananya Rao',
    branch: 'AI & Data Science',
    degree: 'B.Tech',
    year: 2,
    cgpa: 7.6,
    skills: ['Python', 'Machine Learning', 'SQL', 'React'],
    interests: ['AI', 'Data Science', 'Open Source'],
    location: 'Bengaluru, India',
    careerGoal: 'ML Engineer',
  };

  const sampleOpps = opportunities.slice(0, 3);

  const replay = () => {
    setIsScanning(true);
    setActiveStage(1);
    setTimeout(() => setActiveStage(2), 700);
    setTimeout(() => setActiveStage(3), 1500);
    setTimeout(() => {
      setActiveStage(4);
      setIsScanning(false);
    }, 2300);
  };

  return (
    <div className={`w-full bg-surface border border-sand rounded-3xl p-6 sm:p-8 shadow-warm-md ${isEmbedded ? '' : 'my-6'}`}>
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-sand mb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-warm-brown/10 text-warm-brown text-xs font-bold uppercase tracking-wider mb-2">
            <Cpu className="w-3.5 h-3.5" />
            <span>Interactive Algorithmic Pipeline</span>
          </div>
          <h2 className="font-serif text-2xl font-bold text-deep-brown">
            Four-Stage Explainable Discovery Engine
          </h2>
          <p className="text-xs text-muted-brown mt-1">
            See how PRERANA parses raw student qualifications into explainable, rank-ordered opportunities.
          </p>
        </div>

        <button
          type="button"
          onClick={replay}
          disabled={isScanning}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-sand bg-cream hover:bg-beige/60 text-deep-brown text-xs font-bold transition-all shadow-warm-sm self-start sm:self-auto"
        >
          <RotateCcw className={`w-3.5 h-3.5 text-warm-brown ${isScanning ? 'animate-spin' : ''}`} />
          <span>{isScanning ? 'Computing matches…' : 'Replay Pipeline'}</span>
        </button>
      </div>

      {/* 4-Stage Horizontal Pipeline Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative">
        {/* Stage 1: Student Profile */}
        <div
          className={`p-4 rounded-2xl border transition-all duration-300 ${
            activeStage >= 1
              ? 'bg-cream/60 border-sand shadow-warm-sm'
              : 'opacity-40 bg-sand/10 border-sand/40'
          }`}
        >
          <div className="flex items-center gap-2 mb-3">
            <span className="w-6 h-6 rounded-full bg-warm-brown text-white text-xs font-serif font-bold flex items-center justify-center">
              1
            </span>
            <h4 className="font-serif text-sm font-bold text-deep-brown">
              Student Profile
            </h4>
          </div>
          <div className="space-y-2">
            <div className="p-2.5 rounded-xl bg-surface border border-sand/70 text-xs">
              <div className="font-bold text-deep-brown">{displayProfile.name}</div>
              <div className="text-muted-brown text-[11px]">{displayProfile.branch} · Yr {displayProfile.year}</div>
              <div className="text-warm-brown font-semibold text-[11px]">CGPA {displayProfile.cgpa} / 10</div>
            </div>
            <div className="flex flex-wrap gap-1">
              {displayProfile.skills.slice(0, 3).map((s) => (
                <span key={s} className="px-2 py-0.5 rounded bg-beige text-deep-brown text-[10px] font-medium border border-sand">
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Stage 2: AI Matching */}
        <div
          className={`p-4 rounded-2xl border transition-all duration-300 ${
            activeStage >= 2
              ? 'bg-cream/60 border-warm-brown/40 shadow-warm-sm'
              : 'opacity-40 bg-sand/10 border-sand/40'
          }`}
        >
          <div className="flex items-center gap-2 mb-3">
            <span className="w-6 h-6 rounded-full bg-warm-brown text-white text-xs font-serif font-bold flex items-center justify-center">
              2
            </span>
            <h4 className="font-serif text-sm font-bold text-deep-brown">
              AI Multi-Factor Scan
            </h4>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between items-center p-2 rounded-lg bg-surface border border-sand/60">
              <span className="text-muted-brown">Skill overlap (35%)</span>
              <span className="font-bold text-sage">Evaluated</span>
            </div>
            <div className="flex justify-between items-center p-2 rounded-lg bg-surface border border-sand/60">
              <span className="text-muted-brown">Hard criteria (30%)</span>
              <span className="font-bold text-sage">Verified</span>
            </div>
            <div className="flex justify-between items-center p-2 rounded-lg bg-surface border border-sand/60">
              <span className="text-muted-brown">Location/Remote (10%)</span>
              <span className="font-bold text-warm-brown">Matched</span>
            </div>
          </div>
        </div>

        {/* Stage 3: Eligibility Analysis */}
        <div
          className={`p-4 rounded-2xl border transition-all duration-300 ${
            activeStage >= 3
              ? 'bg-cream/60 border-sand shadow-warm-sm'
              : 'opacity-40 bg-sand/10 border-sand/40'
          }`}
        >
          <div className="flex items-center gap-2 mb-3">
            <span className="w-6 h-6 rounded-full bg-warm-brown text-white text-xs font-serif font-bold flex items-center justify-center">
              3
            </span>
            <h4 className="font-serif text-sm font-bold text-deep-brown">
              Eligibility Proof
            </h4>
          </div>
          <div className="space-y-1.5 text-xs">
            <div className="flex items-center gap-1.5 text-sage font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Year {displayProfile.year} verified</span>
            </div>
            <div className="flex items-center gap-1.5 text-sage font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{displayProfile.branch} matches</span>
            </div>
            <div className="flex items-center gap-1.5 text-sage font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Python & ML matched</span>
            </div>
            <div className="flex items-center gap-1.5 text-amber-status font-medium">
              <span>⚠ CGPA: 8.0 (Flexible)</span>
            </div>
          </div>
        </div>

        {/* Stage 4: Ranked Results */}
        <div
          className={`p-4 rounded-2xl border transition-all duration-300 ${
            activeStage >= 4
              ? 'bg-cream/60 border-sage/40 shadow-warm-sm ring-1 ring-sage/20'
              : 'opacity-40 bg-sand/10 border-sand/40'
          }`}
        >
          <div className="flex items-center gap-2 mb-3">
            <span className="w-6 h-6 rounded-full bg-sage text-white text-xs font-serif font-bold flex items-center justify-center">
              4
            </span>
            <h4 className="font-serif text-sm font-bold text-deep-brown">
              Personalized Rank
            </h4>
          </div>
          <div className="space-y-2 text-xs">
            {sampleOpps.map((opp, idx) => {
              const match = getMatch(opp);
              const score = match?.score || (idx === 0 ? 92 : idx === 1 ? 87 : 72);
              const band = match?.band || (score >= 90 ? 'Excellent Match' : score >= 75 ? 'Strong Match' : 'Good Match');
              return (
                <div key={opp.id} className="p-2 rounded-xl bg-surface border border-sand/70 flex items-center justify-between">
                  <div className="min-w-0 pr-1">
                    <div className="font-bold text-deep-brown truncate text-[11px]">{opp.title}</div>
                    <div className="text-[10px] text-muted-brown truncate">{opp.organization}</div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="font-serif font-bold text-deep-brown">{score}%</div>
                    <span className="text-[9px] text-sage font-medium">{band.split(' ')[0]}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bands Legend Strip */}
      <div className="mt-6 pt-4 border-t border-sand flex flex-wrap items-center justify-between gap-3 text-xs text-muted-brown">
        <div className="flex items-center gap-2 font-medium">
          <span>Match Confidence Bands:</span>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-sage" />
            <span className="font-medium text-deep-brown">90%+ Excellent Match</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-warm-brown" />
            <span className="font-medium text-deep-brown">75–89% Strong Match</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-status" />
            <span className="font-medium text-deep-brown">60–74% Good Match</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-muted-brown" />
            <span className="font-medium text-deep-brown">&lt;60% Low Match</span>
          </div>
        </div>
      </div>
    </div>
  );
};
