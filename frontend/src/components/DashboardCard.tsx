import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Award,
  Code2,
  Atom,
  Trophy,
  Compass,
  ArrowUpRight,
} from 'lucide-react';
import { OpportunityType } from '../types';

export interface DashboardCardProps {
  type: OpportunityType;
  count: number;
  className?: string;
}

export const DashboardCard: React.FC<DashboardCardProps> = ({
  type,
  count,
  className = '',
}) => {
  const navigate = useNavigate();

  const getIcon = () => {
    switch (type) {
      case 'Internship':
        return <Briefcase className="w-5 h-5 text-warm-brown" />;
      case 'Scholarship':
        return <Award className="w-5 h-5 text-amber-status" />;
      case 'Hackathon':
        return <Code2 className="w-5 h-5 text-sage" />;
      case 'Research':
        return <Atom className="w-5 h-5 text-warm-brown" />;
      case 'Competition':
        return <Trophy className="w-5 h-5 text-amber-status" />;
      case 'Fellowship':
      default:
        return <Compass className="w-5 h-5 text-terracotta" />;
    }
  };

  const handleClick = () => {
    navigate(`/opportunities?type=${type}`);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`card-lift group text-left bg-surface border border-sand rounded-2xl p-4 md:p-5 flex flex-col justify-between transition-all duration-200 hover:border-warm-brown/50 hover:bg-beige/20 shadow-warm-sm focus:outline-none focus:ring-2 focus:ring-warm-brown/30 ${className}`}
      aria-label={`Explore ${count} ${type} opportunities`}
    >
      <div className="flex items-center justify-between w-full mb-3">
        <div className="w-10 h-10 rounded-xl bg-cream border border-sand flex items-center justify-center group-hover:scale-105 transition-transform">
          {getIcon()}
        </div>
        <ArrowUpRight className="w-4 h-4 text-muted-brown/60 group-hover:text-warm-brown group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
      </div>

      <div>
        <div className="font-serif text-2xl font-bold text-deep-brown group-hover:text-warm-brown transition-colors">
          {count}
        </div>
        <div className="text-xs font-medium text-muted-brown mt-0.5">
          {type}{count === 1 ? '' : 's'}
        </div>
      </div>
    </button>
  );
};
