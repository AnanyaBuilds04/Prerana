import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Sparkles,
  TrendingUp,
  Info,
  ShieldAlert,
} from 'lucide-react';
import { MatchResult } from '../types';

export interface EligibilityCheckProps {
  match: MatchResult;
  className?: string;
}

export const EligibilityCheck: React.FC<EligibilityCheckProps> = ({
  match,
  className = '',
}) => {
  const {
    criteria,
    criteriaMet,
    criteriaTotal,
    aiSummary,
    hasOnlyNonMandatoryCgpaFail,
    isLikelyIneligible,
    improvementInsights,
  } = match;

  const progressPercentage = Math.round((criteriaMet / Math.max(1, criteriaTotal)) * 100);

  return (
    <div
      className={`bg-surface border border-sand rounded-2xl p-6 md:p-8 shadow-warm transition-all ${className}`}
      aria-labelledby="eligibility-heading"
    >
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-sand">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-warm-brown bg-warm-brown/10 px-3 py-1 rounded-full mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Live Verification</span>
          </div>
          <h2 id="eligibility-heading" className="font-serif text-2xl font-bold text-deep-brown">
            Why Am I a Match?
          </h2>
          <p className="text-sm text-muted-brown mt-1">
            Real-time evaluation cross-referenced against your academic profile and credentials.
          </p>
        </div>

        {/* Progress Metric */}
        <div className="bg-cream border border-sand/80 rounded-xl p-3.5 min-w-[200px]">
          <div className="flex justify-between items-center text-xs font-semibold mb-1.5">
            <span className="text-muted-brown">Match Verification</span>
            <span className="text-deep-brown font-serif text-sm">
              {criteriaMet}/{criteriaTotal} criteria met
            </span>
          </div>
          <div className="w-full bg-sand/50 h-2 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-700 rounded-full ${
                progressPercentage >= 80
                  ? 'bg-sage'
                  : progressPercentage >= 50
                  ? 'bg-amber-status'
                  : 'bg-terracotta'
              }`}
              style={{ width: `${progressPercentage}%` }}
              role="progressbar"
              aria-valuenow={progressPercentage}
              aria-valuemin={0}
              aria-valuemax={100}
            />
          </div>
        </div>
      </div>

      {/* AI Summary Highlight */}
      <div className="my-5 p-4 rounded-xl bg-beige/40 border border-sand/70 flex items-start gap-3">
        <Sparkles className="w-4 h-4 text-warm-brown flex-shrink-0 mt-0.5" />
        <p className="text-sm text-deep-brown leading-relaxed font-medium">
          {aiSummary}
        </p>
      </div>

      {/* Mandatory Ineligibility Warning */}
      {isLikelyIneligible && (
        <div className="mb-5 p-4 rounded-xl bg-terracotta/10 border border-terracotta/30 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-terracotta flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-bold text-terracotta">Likely Ineligible</h4>
            <p className="text-xs text-terracotta/90 mt-0.5 leading-relaxed">
              One or more mandatory eligibility prerequisites were not met. Check requirements carefully before applying.
            </p>
          </div>
        </div>
      )}

      {/* CGPA Caution Note */}
      {hasOnlyNonMandatoryCgpaFail && (
        <div className="mb-5 p-4 rounded-xl bg-amber-status/10 border border-amber-status/30 flex items-start gap-3">
          <Info className="w-5 h-5 text-amber-status flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-bold text-amber-status-dark">Academic Requirement Advisory</h4>
            <p className="text-xs text-deep-brown/85 mt-0.5 leading-relaxed">
              Check whether the CGPA requirement is mandatory before rejecting this opportunity. Many technical evaluators grant waivers for demonstrated portfolio or open source skills.
            </p>
          </div>
        </div>
      )}

      {/* Criteria Breakdown Grid */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-brown mb-2">
          Eligibility Breakdown
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {criteria.map((item) => {
            const isMet = item.status === 'met';
            const isPartial = item.status === 'partial';

            return (
              <div
                key={item.id}
                className={`p-3.5 rounded-xl border transition-colors flex items-start gap-3 ${
                  isMet
                    ? 'bg-sage/5 border-sage/20'
                    : isPartial
                    ? 'bg-amber-status/5 border-amber-status/25'
                    : 'bg-terracotta/5 border-terracotta/25'
                }`}
              >
                <div className="flex-shrink-0 mt-0.5">
                  {isMet ? (
                    <CheckCircle2 className="w-4 h-4 text-sage" aria-label="Met" />
                  ) : isPartial ? (
                    <AlertTriangle className="w-4 h-4 text-amber-status" aria-label="Partial" />
                  ) : (
                    <XCircle className="w-4 h-4 text-terracotta" aria-label="Unmet" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-sm font-semibold text-deep-brown">
                      {item.label}
                    </span>
                    {item.mandatory && (
                      <span className="text-[10px] uppercase font-bold px-1.5 py-0.2 rounded bg-terracotta/15 text-terracotta border border-terracotta/30">
                        Mandatory
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-muted-brown mt-0.5 leading-relaxed">
                    {item.detail}
                  </p>

                  {(!isMet || isPartial) && (
                    <div className="mt-1.5 pt-1.5 border-t border-sand/50 text-[11px] flex items-center justify-between text-muted-brown">
                      <span>Your value: <strong className="text-deep-brown">{item.studentValue}</strong></span>
                      <span>Required: <strong className="text-deep-brown">{item.requiredValue}</strong></span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* "Improve Your Match" What-If Simulator Panel */}
      {improvementInsights && improvementInsights.length > 0 && (
        <div className="mt-6 pt-6 border-t border-sand">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="w-4 h-4 text-warm-brown" />
            <h3 className="text-sm font-bold text-deep-brown font-serif">
              Improve Your Match (Live Simulation)
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {improvementInsights.map((insight, idx) => (
              <div
                key={idx}
                className="bg-cream/80 border border-warm-brown/20 rounded-xl p-3 flex items-center justify-between gap-3 text-xs"
              >
                <span className="text-deep-brown font-medium leading-snug">
                  {insight.text}
                </span>
                {insight.newScore && (
                  <span className="px-2 py-0.5 bg-warm-brown text-white font-serif font-bold text-xs rounded-md shadow-warm-sm flex-shrink-0">
                    +{insight.newScore - match.score}%
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
