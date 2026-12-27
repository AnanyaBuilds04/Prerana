import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  X,
  SlidersHorizontal,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { FilterState, OpportunityType, WorkMode } from '../types';
import { TypeChip } from './Chips';

const ALL_TYPES: OpportunityType[] = [
  'Internship',
  'Scholarship',
  'Hackathon',
  'Research',
  'Competition',
  'Fellowship',
];

const ALL_MODES: WorkMode[] = ['Remote', 'Hybrid', 'On-site'];

const POPULAR_SKILLS = [
  'Python',
  'Machine Learning',
  'React',
  'SQL',
  'CAD',
  'MATLAB',
  'Financial Modeling',
  'Docker',
];

export interface SearchBarProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  placeholder = 'Search by role, company, or required skill...',
  className = '',
}) => {
  const [localVal, setLocalVal] = useState(value);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  // Debounced sync only when user input diverges from external value
  useEffect(() => {
    if (localVal === value) return;
    const timer = setTimeout(() => {
      onChangeRef.current(localVal);
    }, 250);
    return () => clearTimeout(timer);
  }, [localVal, value]);

  useEffect(() => {
    setLocalVal(value);
  }, [value]);

  return (
    <div className={`relative flex items-center ${className}`}>
      <Search className="absolute left-3.5 w-4 h-4 text-muted-brown/70 pointer-events-none" />
      <input
        type="text"
        value={localVal}
        onChange={(e) => setLocalVal(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-10 pr-9 py-2.5 bg-surface border border-sand rounded-xl text-sm text-deep-brown placeholder-muted-brown/60 focus:outline-none focus:border-warm-brown focus:ring-1 focus:ring-warm-brown transition-all shadow-warm-sm"
      />
      {localVal && (
        <button
          type="button"
          onClick={() => {
            setLocalVal('');
            onChange('');
          }}
          className="absolute right-3 p-1 text-muted-brown/60 hover:text-deep-brown rounded-md"
          aria-label="Clear search query"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};

export interface FilterPanelProps {
  filters: Partial<FilterState>;
  onFilterChange: (filters: Partial<FilterState>) => void;
  onReset: () => void;
  totalResults: number;
  className?: string;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({
  filters,
  onFilterChange,
  onReset,
  totalResults,
  className = '',
}) => {
  const activeTypes = filters.types || [];
  const activeModes = filters.modes || [];
  const activeSkills = filters.skills || [];
  const minMatch = filters.minMatch || 0;
  const deadlineWithin = filters.deadlineWithin || 'any';
  const sort = filters.sort || 'match';

  const toggleType = (t: OpportunityType) => {
    const next = activeTypes.includes(t)
      ? activeTypes.filter((item) => item !== t)
      : [...activeTypes, t];
    onFilterChange({ ...filters, types: next });
  };

  const toggleMode = (m: WorkMode) => {
    const next = activeModes.includes(m)
      ? activeModes.filter((item) => item !== m)
      : [...activeModes, m];
    onFilterChange({ ...filters, modes: next });
  };

  const toggleSkill = (s: string) => {
    const next = activeSkills.includes(s)
      ? activeSkills.filter((item) => item !== s)
      : [...activeSkills, s];
    onFilterChange({ ...filters, skills: next });
  };

  const hasActiveFilters =
    activeTypes.length > 0 ||
    activeModes.length > 0 ||
    activeSkills.length > 0 ||
    minMatch > 0 ||
    deadlineWithin !== 'any' ||
    Boolean(filters.query);

  return (
    <div className={`bg-surface border border-sand rounded-2xl p-5 shadow-warm-sm ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-sand mb-5">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-warm-brown" />
          <h3 className="font-serif text-base font-bold text-deep-brown">Filter Opportunities</h3>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-xs font-semibold text-warm-brown hover:text-warm-brown-dark transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Clear all</span>
          </button>
        )}
      </div>

      {/* Sort By Control */}
      <div className="mb-5">
        <label className="block text-xs font-semibold uppercase tracking-wider text-muted-brown mb-2">
          Sort by
        </label>
        <div className="grid grid-cols-3 gap-1.5 p-1 bg-cream border border-sand/70 rounded-xl text-xs font-medium">
          {[
            { id: 'match', label: 'Best Match' },
            { id: 'deadline', label: 'Deadline' },
            { id: 'newest', label: 'Newest' },
          ].map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onFilterChange({ ...filters, sort: s.id as any })}
              className={`py-1.5 px-2 rounded-lg transition-all text-center ${
                sort === s.id
                  ? 'bg-surface text-deep-brown font-bold shadow-warm-sm'
                  : 'text-muted-brown hover:text-deep-brown'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Match Threshold Slider */}
      <div className="mb-5">
        <div className="flex justify-between items-center mb-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-brown flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-warm-brown" />
            <span>Minimum Match Score</span>
          </label>
          <span className="text-xs font-bold text-warm-brown bg-warm-brown/10 px-2 py-0.5 rounded-full">
            {minMatch}%+
          </span>
        </div>
        <input
          type="range"
          min="0"
          max="95"
          step="5"
          value={minMatch}
          onChange={(e) =>
            onFilterChange({ ...filters, minMatch: parseInt(e.target.value, 10) })
          }
          className="w-full accent-warm-brown h-1.5 bg-sand/60 rounded-lg cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-muted-brown mt-1">
          <span>All</span>
          <span>60% Good</span>
          <span>75% Strong</span>
          <span>90% Top</span>
        </div>
      </div>

      {/* Opportunity Type */}
      <div className="mb-5">
        <label className="block text-xs font-semibold uppercase tracking-wider text-muted-brown mb-2.5">
          Opportunity Type
        </label>
        <div className="flex flex-wrap gap-1.5">
          {ALL_TYPES.map((t) => (
            <TypeChip
              key={t}
              type={t}
              size="sm"
              interactive
              selected={activeTypes.includes(t)}
              onClick={() => toggleType(t)}
            />
          ))}
        </div>
      </div>

      {/* Work Mode */}
      <div className="mb-5">
        <label className="block text-xs font-semibold uppercase tracking-wider text-muted-brown mb-2">
          Work Mode
        </label>
        <div className="flex flex-wrap gap-1.5">
          {ALL_MODES.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => toggleMode(m)}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                activeModes.includes(m)
                  ? 'bg-warm-brown text-white border-warm-brown'
                  : 'bg-surface text-deep-brown border-sand hover:bg-beige/40'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Deadline Window */}
      <div className="mb-5">
        <label className="block text-xs font-semibold uppercase tracking-wider text-muted-brown mb-2">
          Deadline Window
        </label>
        <div className="grid grid-cols-3 gap-1.5 text-xs">
          {[
            { id: '7', label: 'Next 7 days' },
            { id: '30', label: 'Next 30 days' },
            { id: 'any', label: 'Anytime' },
          ].map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => onFilterChange({ ...filters, deadlineWithin: d.id as any })}
              className={`py-1.5 px-1 rounded-lg border text-center font-medium transition-all ${
                deadlineWithin === d.id
                  ? 'bg-warm-brown text-white border-warm-brown shadow-warm-sm'
                  : 'bg-surface text-muted-brown border-sand hover:text-deep-brown hover:bg-beige/20'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {/* Required Skills Filter */}
      <div className="mb-5">
        <label className="block text-xs font-semibold uppercase tracking-wider text-muted-brown mb-2">
          Filter by Skills
        </label>
        <div className="flex flex-wrap gap-1.5">
          {POPULAR_SKILLS.map((skill) => {
            const isSelected = activeSkills.includes(skill);
            return (
              <button
                key={skill}
                type="button"
                onClick={() => toggleSkill(skill)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-all ${
                  isSelected
                    ? 'bg-warm-brown text-white border-warm-brown'
                    : 'bg-beige/30 text-muted-brown border-sand/70 hover:border-warm-brown/40'
                }`}
              >
                {skill}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Count Footer */}
      <div className="pt-3 border-t border-sand text-xs font-medium text-muted-brown flex items-center justify-between">
        <span>Matching results:</span>
        <strong className="text-deep-brown font-bold">{totalResults} found</strong>
      </div>
    </div>
  );
};
