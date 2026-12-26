import React from 'react';
import {
  Briefcase,
  Award,
  Code2,
  Atom,
  Trophy,
  Compass,
  X,
  Check,
} from 'lucide-react';
import { OpportunityType } from '../types';

export interface SkillChipProps {
  skill: string;
  matched?: boolean;
  onRemove?: () => void;
  size?: 'sm' | 'md';
  className?: string;
}

export const SkillChip: React.FC<SkillChipProps> = ({
  skill,
  matched = false,
  onRemove,
  size = 'md',
  className = '',
}) => {
  const sizeClasses = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-xs px-2.5 py-1';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md font-medium transition-colors ${sizeClasses} ${
        matched
          ? 'bg-warm-brown text-white shadow-warm-sm'
          : 'bg-beige/60 text-muted-brown border border-sand/70'
      } ${className}`}
    >
      {matched && <Check className="w-3 h-3 text-cream/90 flex-shrink-0" aria-hidden="true" />}
      <span>{skill}</span>
      {onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-1 hover:opacity-75 focus:outline-none"
          aria-label={`Remove skill ${skill}`}
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </span>
  );
};

export interface TypeChipProps {
  type: OpportunityType;
  size?: 'sm' | 'md';
  interactive?: boolean;
  selected?: boolean;
  onClick?: () => void;
  className?: string;
}

export const TypeChip: React.FC<TypeChipProps> = ({
  type,
  size = 'md',
  interactive = false,
  selected = false,
  onClick,
  className = '',
}) => {
  const getIcon = () => {
    const iconClass = size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5';
    switch (type) {
      case 'Internship':
        return <Briefcase className={iconClass} />;
      case 'Scholarship':
        return <Award className={iconClass} />;
      case 'Hackathon':
        return <Code2 className={iconClass} />;
      case 'Research':
        return <Atom className={iconClass} />;
      case 'Competition':
        return <Trophy className={iconClass} />;
      case 'Fellowship':
      default:
        return <Compass className={iconClass} />;
    }
  };

  const sizeClasses = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-xs px-2.5 py-1';

  const colorStyles = selected
    ? 'bg-warm-brown text-white border-warm-brown shadow-warm-sm'
    : 'bg-white text-deep-brown border-sand hover:border-warm-brown/50 hover:bg-beige/30';

  const Comp = interactive ? 'button' : 'span';

  return (
    <Comp
      type={interactive ? 'button' : undefined}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium transition-all ${sizeClasses} ${colorStyles} ${className} ${
        interactive ? 'cursor-pointer active:scale-95' : ''
      }`}
    >
      <span className={selected ? 'text-cream' : 'text-warm-brown'}>{getIcon()}</span>
      <span>{type}</span>
    </Comp>
  );
};
