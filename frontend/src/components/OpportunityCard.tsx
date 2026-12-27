import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bookmark, MapPin, CheckCircle, ArrowRight } from 'lucide-react';
import { Opportunity, MatchResult } from '../types';
import { MatchScore } from './MatchScore';
import { DeadlineBadge } from './DeadlineBadge';
import { TypeChip, SkillChip } from './Chips';
import { formatReadableDate, getDaysUntilDeadline } from '../lib/dates';

export interface OpportunityCardProps {
  opportunity: Opportunity;
  match?: MatchResult | null;
  isSaved?: boolean;
  isApplied?: boolean;
  onToggleSave?: (id: string) => void;
  className?: string;
}

export const OpportunityCard: React.FC<OpportunityCardProps> = ({
  opportunity,
  match,
  isSaved = false,
  isApplied = false,
  onToggleSave,
  className = '',
}) => {
  const navigate = useNavigate();

  const handleCardClick = () => {
    navigate(`/opportunities/${opportunity.id}`);
  };

  const handleSaveClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onToggleSave) {
      onToggleSave(opportunity.id);
    }
  };

  const daysRemaining = getDaysUntilDeadline(opportunity.deadline);
  const isUrgentDeadline =
    daysRemaining !== null && daysRemaining >= 0 && daysRemaining <= 3;
  const isClosingSoon =
    daysRemaining !== null && daysRemaining >= 0 && daysRemaining <= 7;

  return (
    <div
      onClick={handleCardClick}
      className={`card-lift group relative bg-surface border rounded-2xl p-5 md:p-6 transition-all duration-200 cursor-pointer flex flex-col justify-between hover:border-warm-brown/40 ${
        isUrgentDeadline
          ? 'border-terracotta/45 ring-1 ring-terracotta/15'
          : isClosingSoon
          ? 'border-amber-status/40'
          : 'border-sand'
      } ${className}`}
      role="article"
      aria-label={`${opportunity.title} at ${opportunity.organization}`}
    >
      <div>
        {/* Top Meta Bar */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex flex-wrap items-center gap-2">
            <TypeChip type={opportunity.type} size="sm" />
            <span className="inline-flex items-center gap-1 text-xs text-muted-brown bg-beige/40 px-2 py-0.5 rounded-md border border-sand/60">
              <MapPin className="w-3 h-3 text-warm-brown" />
              <span>{opportunity.mode === 'Remote' ? 'Remote' : opportunity.location}</span>
            </span>
          </div>

          <div className="flex items-center gap-1 flex-shrink-0">
            {isApplied && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-sage/15 text-sage border border-sage/30">
                <CheckCircle className="w-3 h-3" />
                Applied
              </span>
            )}
            <button
              type="button"
              onClick={handleSaveClick}
              className={`p-2 rounded-full transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-warm-brown/30 ${
                isSaved
                  ? 'text-warm-brown bg-warm-brown/10 scale-105'
                  : 'text-muted-brown/60 hover:text-warm-brown hover:bg-beige/40'
              }`}
              aria-label={isSaved ? `Unsave ${opportunity.title}` : `Save ${opportunity.title}`}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-warm-brown' : ''}`} />
            </button>
          </div>
        </div>

        {/* Title & Organization */}
        <div className="mb-3">
          <h3 className="font-serif text-lg font-semibold text-deep-brown group-hover:text-warm-brown transition-colors line-clamp-1">
            {opportunity.title}
          </h3>
          <p className="text-xs text-muted-brown mt-0.5 font-medium">
            {opportunity.organization}
          </p>
        </div>

        {/* Description (2 lines clamped) */}
        <p className="text-xs text-muted-brown line-clamp-2 leading-relaxed mb-4">
          {opportunity.description}
        </p>

        {/* Skills Row */}
        {opportunity.skillsRequired && opportunity.skillsRequired.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {opportunity.skillsRequired.slice(0, 3).map((skill) => {
              const isMatched = match?.matchedSkills.some(
                (s) => s.toLowerCase() === skill.toLowerCase()
              );
              return (
                <SkillChip
                  key={skill}
                  skill={skill}
                  matched={isMatched}
                  size="sm"
                />
              );
            })}
            {opportunity.skillsRequired.length > 3 && (
              <span className="text-[11px] text-muted-brown px-1.5 py-0.5 rounded bg-sand/30 font-medium">
                +{opportunity.skillsRequired.length - 3} more
              </span>
            )}
          </div>
        )}
      </div>

      {/* Card Footer: Match Score + Deadline + Action */}
      <div className="pt-3 border-t border-sand/60 flex items-center justify-between gap-3 mt-auto">
        <div className="flex items-center gap-3 flex-wrap">
          {match ? (
            <MatchScore score={match.score} band={match.band} size="sm" showBandLabel={false} />
          ) : (
            <div className="text-xs text-muted-brown italic">Profile needed for match</div>
          )}
          <div className="flex flex-col gap-0.5">
            <DeadlineBadge deadline={opportunity.deadline} compact />
            <span className="text-[10px] text-muted-brown pl-1">
              {opportunity.deadline && opportunity.deadline.toLowerCase() !== 'not specified'
                ? `Due ${formatReadableDate(opportunity.deadline)}`
                : 'Due: Not specified'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 text-xs font-semibold text-warm-brown group-hover:translate-x-0.5 transition-transform">
          <span>Details</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </div>
      </div>
    </div>
  );
};
