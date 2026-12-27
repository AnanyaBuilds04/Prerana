import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  SlidersHorizontal,
  X,
  RotateCcw,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useOpportunities } from '../hooks/useOpportunities';
import { FilterState, OpportunityType, WorkMode } from '../types';
import { OpportunityCard } from '../components/OpportunityCard';
import { SearchBar, FilterPanel } from '../components/FilterAndSearch';
import {
  OpportunityCardSkeleton,
  EmptyState,
} from '../components/FeedbackAndModals';

export const OpportunitiesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { profile, savedIds, appliedIds, toggleSave, getMatch } = useApp();

  // Read URL query params
  const paramQuery = searchParams.get('q') || '';
  const paramType = searchParams.get('type');
  const paramMode = searchParams.get('mode');
  const paramLocation = searchParams.get('location') || '';
  const paramSkills = searchParams.get('skills');
  const paramMinMatch = searchParams.get('min_match');
  const paramDeadline = searchParams.get('deadline_within') || 'any';
  const paramSort = (searchParams.get('sort') as any) || 'match';

  const initialFilters: Partial<FilterState> = {
    query: paramQuery,
    types: paramType ? (paramType.split(',') as OpportunityType[]) : [],
    modes: paramMode ? (paramMode.split(',') as WorkMode[]) : [],
    location: paramLocation,
    skills: paramSkills ? paramSkills.split(',') : [],
    minMatch: paramMinMatch ? parseInt(paramMinMatch, 10) : 0,
    deadlineWithin: paramDeadline as any,
    sort: paramSort,
  };

  const {
    opportunities,
    loading,
    error,
    retry,
    filters,
    setFilters,
  } = useOpportunities(initialFilters);

  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Sync state changes back to URL query parameters
  const updateFiltersAndUrl = (newFilters: Partial<FilterState>) => {
    setFilters(newFilters);

    const params: Record<string, string> = {};
    if (newFilters.query) params.q = newFilters.query;
    if (newFilters.types?.length) params.type = newFilters.types.join(',');
    if (newFilters.modes?.length) params.mode = newFilters.modes.join(',');
    if (newFilters.location) params.location = newFilters.location;
    if (newFilters.skills?.length) params.skills = newFilters.skills.join(',');
    if (newFilters.minMatch && newFilters.minMatch > 0)
      params.min_match = newFilters.minMatch.toString();
    if (newFilters.deadlineWithin && newFilters.deadlineWithin !== 'any')
      params.deadline_within = newFilters.deadlineWithin;
    if (newFilters.sort && newFilters.sort !== 'match')
      params.sort = newFilters.sort;

    setSearchParams(params, { replace: true });
  };

  const handleResetFilters = () => {
    updateFiltersAndUrl({
      query: '',
      types: [],
      modes: [],
      location: '',
      skills: [],
      minMatch: 0,
      deadlineWithin: 'any',
      sort: 'match',
    });
  };

  return (
    <div className="min-h-screen bg-cream pb-24 pt-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="font-serif text-3xl font-bold text-deep-brown">
              Explore Opportunities
            </h1>
            <p className="text-xs text-muted-brown mt-0.5">
              Live deterministic match scoring updated against your academic and skill credentials.
            </p>
          </div>

          {/* Mobile Filter Toggle */}
          <div className="lg:hidden flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-sand bg-surface text-xs font-bold text-deep-brown shadow-warm-sm"
            >
              <SlidersHorizontal className="w-4 h-4 text-warm-brown" />
              <span>Filters ({opportunities.length})</span>
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <SearchBar
            value={filters.query || ''}
            onChange={(q) => updateFiltersAndUrl({ ...filters, query: q })}
          />
        </div>

        {/* Active Filter Chips Strip */}
        {((filters.types && filters.types.length > 0) ||
          (filters.modes && filters.modes.length > 0) ||
          (filters.skills && filters.skills.length > 0) ||
          (filters.minMatch && filters.minMatch > 0) ||
          (filters.deadlineWithin && filters.deadlineWithin !== 'any') ||
          filters.query) && (
          <div className="flex flex-wrap items-center gap-2 mb-6 p-3 bg-surface border border-sand/70 rounded-xl">
            <span className="text-xs font-bold text-deep-brown mr-1">Active:</span>

            {filters.query && (
              <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-md bg-beige/60 text-deep-brown border border-sand">
                <span>"{filters.query}"</span>
                <button
                  type="button"
                  onClick={() => updateFiltersAndUrl({ ...filters, query: '' })}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {filters.types?.map((t) => (
              <span
                key={t}
                className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-md bg-warm-brown text-white"
              >
                <span>{t}</span>
                <button
                  type="button"
                  onClick={() =>
                    updateFiltersAndUrl({
                      ...filters,
                      types: filters.types?.filter((x) => x !== t),
                    })
                  }
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}

            {filters.modes?.map((m) => (
              <span
                key={m}
                className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-md bg-beige/60 text-deep-brown border border-sand"
              >
                <span>{m}</span>
                <button
                  type="button"
                  onClick={() =>
                    updateFiltersAndUrl({
                      ...filters,
                      modes: filters.modes?.filter((x) => x !== m),
                    })
                  }
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}

            {filters.minMatch && filters.minMatch > 0 ? (
              <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-md bg-sage/15 text-sage border border-sage/30">
                <span>{filters.minMatch}%+ Match</span>
                <button
                  type="button"
                  onClick={() => updateFiltersAndUrl({ ...filters, minMatch: 0 })}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ) : null}

            {filters.deadlineWithin && filters.deadlineWithin !== 'any' ? (
              <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-md bg-amber-status/15 text-amber-status-dark border border-amber-status/30">
                <span>Next {filters.deadlineWithin} days</span>
                <button
                  type="button"
                  onClick={() =>
                    updateFiltersAndUrl({ ...filters, deadlineWithin: 'any' })
                  }
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ) : null}

            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs font-semibold text-warm-brown hover:underline ml-auto flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Clear all</span>
            </button>
          </div>
        )}

        {/* Main Content Layout: Sidebar + Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Desktop Filter Sidebar */}
          <div className="hidden lg:block lg:col-span-4 sticky top-24">
            <FilterPanel
              filters={filters}
              onFilterChange={updateFiltersAndUrl}
              onReset={handleResetFilters}
              totalResults={opportunities.length}
            />
          </div>

          {/* Opportunities Cards Grid */}
          <div className="lg:col-span-8">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <OpportunityCardSkeleton key={n} />
                ))}
              </div>
            ) : error ? (
              <EmptyState
                icon={<AlertCircle className="w-5 h-5 text-terracotta" />}
                title="Couldn't load opportunities"
                description={error}
                actionText="Retry"
                onAction={retry}
              />
            ) : opportunities.length === 0 ? (
              <EmptyState
                title="No opportunities match your current filters"
                description="Try loosening your minimum match threshold or clearing selected skills and deadline constraints."
                actionText="Reset All Filters"
                onAction={handleResetFilters}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {opportunities.map((opp) => (
                  <OpportunityCard
                    key={opp.id}
                    opportunity={opp}
                    match={getMatch(opp)}
                    isSaved={savedIds.includes(opp.id)}
                    isApplied={appliedIds.includes(opp.id)}
                    onToggleSave={toggleSave}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Bottom Sheet Filters */}
      {mobileFilterOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-deep-brown/40 backdrop-blur-sm flex flex-col justify-end animate-fade-in"
          onClick={() => setMobileFilterOpen(false)}
        >
          <div
            className="bg-surface border-t border-sand rounded-t-3xl max-h-[85vh] overflow-y-auto p-6 animate-slide-up shadow-warm-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-sand mb-4">
              <h3 className="font-serif text-lg font-bold text-deep-brown">
                Filter Opportunities
              </h3>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="p-1 rounded-lg text-muted-brown"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <FilterPanel
              filters={filters}
              onFilterChange={(f) => {
                updateFiltersAndUrl(f);
              }}
              onReset={handleResetFilters}
              totalResults={opportunities.length}
            />

            <div className="pt-4 mt-4 border-t border-sand">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="w-full py-3 rounded-xl bg-warm-brown text-white font-bold text-sm"
              >
                Show {opportunities.length} Results
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
