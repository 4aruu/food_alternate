import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Header from '../../components/ui/Header';
import Icon from '../../components/AppIcon';
import ConnectionError from '../../components/ConnectionError';
import FoodGridSkeleton from '../../components/FoodGridSkeleton';
import FoodCard from '../../components/FoodCard';
import AllergensNotReviewed from '../../components/AllergensNotReviewed';
import { addToHistory } from '../../utils/history';
import { APP_NAME } from '../../constants/brand';
import { FOCUS_RING, PRESSED_CHIP } from '../../constants/chipStyles';

import { getFoods, loadErrorMessage } from '../../utils/api';
import { passesNutrientFilter } from '../../utils/nutrition';
import { NUTRITION_BASIS_NOTICE, SEARCH_NUTRIENT_FILTERS } from '../../constants/nutritionFilters';
import { dishPath } from '../../utils/routes';
import { COMPARE_MAX } from '../../constants/compare';

// Compare is an action: 2 to 3 selected dishes open the comparison view.
const COMPARE_MIN = 2;
// Dishes shown at first and added by each "Show more".
const PAGE_SIZE = 24;
const ALL = 'All';

// Named ICONS so the icons test sees these names.
const ICONS = { protein: 'Dumbbell', calories: 'Flame' };

// Filter chip: surface with a border when off; the shared selected style when
// on (px-4 minus the 2px extra border = 14px).
const FilterChip = ({ label, icon, active, onClick, count }) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={onClick}
    className={`group flex-none h-11 gap-2 px-4 rounded-full border border-line bg-surface text-sm font-medium text-ink hover:border-line-2 aria-pressed:px-[14px] ${PRESSED_CHIP} ${FOCUS_RING}`}
  >
    {icon && <Icon name={icon} size={17} className="text-brand group-aria-pressed:text-on-accent" aria-hidden="true" />}
    {label}
    {count !== undefined && <span className="text-ink-3 font-normal group-aria-pressed:text-on-accent">{count}</span>}
  </button>
);

const CompareToggle = ({ food, inCompare, compareFull, onToggle }) => (
  <button
    type="button"
    aria-pressed={inCompare}
    aria-describedby={`food-${food.id}-name`}
    disabled={!inCompare && compareFull}
    onClick={onToggle}
    className="min-h-0 h-9 gap-1.5 px-3 rounded-full border border-line text-[13px] font-medium text-ink hover:border-line-2 aria-pressed:bg-tag aria-pressed:text-tag-ink aria-pressed:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
  >
    <Icon name={inCompare ? 'Check' : 'Plus'} size={15} aria-hidden="true" />
    {inCompare ? 'In compare' : 'Compare'}
  </button>
);

const FoodSearchResults = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [allFoods, setAllFoods] = useState([]);
  const [category, setCategory] = useState(ALL);
  const [nutrientKey, setNutrientKey] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(null); // the error, when loading failed
  const [searchTerm, setSearchTerm] = useState('');
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [compareFoods, setCompareFoods] = useState([]);

  // 1. Fetch from the backend (shared, deduplicated module-level cache).
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setHasError(null);
    try {
      const data = await getFoods();
      setAllFoods(data);
      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching foods:', error?.status);
      setHasError(error);
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // 2. URL → state: ?q= (search) and ?category= (home links).
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setSearchTerm(params.get('q') || '');
    setCategory(params.get('category') || ALL);
  }, [location.search]);

  // Categories present in the data, largest first.
  const categories = useMemo(() => {
    const counts = new Map();
    for (const food of allFoods) {
      if (food.category) counts.set(food.category, (counts.has(food.category) ? counts.get(food.category) : 0) + 1);
    }
    return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [allFoods]);

  // An unknown category is ignored rather than guessed.
  const activeCategory = categories.some(([name]) => name === category) ? category : ALL;
  const nutrientFilter = SEARCH_NUTRIENT_FILTERS.find((f) => f.key === nutrientKey);

  // 3. Filter: category, then nutrient, then search term. A food with a
  //    missing or invalid value for the filtered nutrient never passes.
  const filteredResults = useMemo(() => {
    let results = allFoods;
    if (activeCategory !== ALL) results = results.filter((item) => item.category === activeCategory);
    if (nutrientFilter) results = results.filter((item) => passesNutrientFilter(item, nutrientFilter));
    const term = searchTerm.trim().toLowerCase();
    if (term) {
      results = results.filter((item) =>
        item.name.toLowerCase().includes(term) || (item.category || '').toLowerCase().includes(term)
      );
    }
    return results;
  }, [allFoods, activeCategory, nutrientFilter, searchTerm]);

  // A new filter or search starts from the first page again.
  useEffect(() => {
    setVisible(PAGE_SIZE);
  }, [activeCategory, nutrientKey, searchTerm]);

  // Keep the URL in step so a filtered list can be shared or reloaded.
  const updateUrl = (next) => {
    const params = new URLSearchParams(location.search);
    for (const [key, value] of Object.entries(next)) {
      if (value && value !== ALL) params.set(key, value);
      else params.delete(key);
    }
    const search = params.toString();
    navigate({ search: search ? `?${search}` : '' }, { replace: true });
  };

  const chooseCategory = (name) => {
    setCategory(name);
    updateUrl({ category: name });
  };

  const changeSearch = (value) => {
    setSearchTerm(value);
    // As typed: the URL flows back into the field, so trimming here would
    // swallow the space between two words while typing.
    updateUrl({ q: value });
  };

  const clearAll = () => {
    setSearchTerm('');
    setCategory(ALL);
    setNutrientKey(null);
    navigate({ search: '' }, { replace: true });
  };

  const openFood = (item) => {
    addToHistory(item);
    navigate(dishPath(item.id), { state: { food: item } });
  };

  const isInCompare = (item) => compareFoods.some(f => f.id === item.id);
  const compareFull = compareFoods.length >= COMPARE_MAX;
  const toggleCompare = (item) => {
    setCompareFoods(current => (
      current.some(f => f.id === item.id)
        ? current.filter(f => f.id !== item.id)
        : current.length < COMPARE_MAX ? [...current, item] : current
    ));
  };
  const showTray = compareFoods.length >= COMPARE_MIN;
  const count = filteredResults.length;
  const shown = filteredResults.slice(0, visible);
  const filtered = activeCategory !== ALL || nutrientFilter || searchTerm.trim();

  return (
    <div className="min-h-screen bg-ground bg-page-top bg-no-repeat [background-size:100%_360px] text-ink">
      <Header hideSearch />

      <main className={`px-4 sm:px-6 lg:px-8 pt-2 sm:pt-6 max-w-7xl mx-auto ${showTray ? 'pb-48 md:pb-32' : 'pb-16'}`}>
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-4">
          <div>
            <h1 className="text-[28px] sm:text-4xl tracking-[-0.02em]">Explore dishes</h1>
            <p className="mt-1.5 text-ink-2">Open a dish to see what can go in its place.</p>
          </div>
          <div className="relative w-full md:w-80">
            <label htmlFor="explore-search" className="sr-only">Search dishes</label>
            <Icon name="Search" size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-3 pointer-events-none" aria-hidden="true" />
            <input
              id="explore-search"
              type="search"
              autoComplete="off"
              value={searchTerm}
              onChange={(e) => changeSearch(e.target.value)}
              placeholder="Search dishes"
              className="block w-full h-12 pl-11 pr-4 rounded-full border border-line bg-surface text-base text-ink placeholder:text-ink-3"
            />
          </div>
        </div>

        {/* Category row (py/px room so focus outlines are not clipped) */}
        <div role="group" aria-label="Category" className="flex gap-2 overflow-x-auto py-2 px-1 -mx-1 scrollbar-hide">
          <FilterChip label="All dishes" active={activeCategory === ALL} onClick={() => chooseCategory(ALL)} count={isLoading ? undefined : allFoods.length} />
          {categories.map(([name, n]) => (
            <FilterChip key={name} label={name} count={n} active={activeCategory === name} onClick={() => chooseCategory(name)} />
          ))}
        </div>

        {/* Nutrient filters combine with the category. */}
        <div role="group" aria-label="Nutrition" className="flex flex-wrap items-center gap-2 py-2">
          <span className="hidden sm:inline text-sm text-ink-3 mr-1">Nutrition</span>
          {SEARCH_NUTRIENT_FILTERS.map((f) => (
            <FilterChip
              key={f.key}
              label={f.label}
              icon={ICONS[f.field]}
              active={nutrientKey === f.key}
              onClick={() => setNutrientKey((current) => (current === f.key ? null : f.key))}
            />
          ))}
        </div>

        <div className="mt-2 mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <p className="text-sm font-medium" aria-live="polite">
            {isLoading || hasError ? '' : `${count} ${count === 1 ? 'dish' : 'dishes'}${searchTerm.trim() ? ` for “${searchTerm.trim()}”` : ''}`}
          </p>
          {/* Every card shows calories, so the portion notice is always shown. */}
          <p className="text-[13px] text-ink-3 max-w-2xl">{NUTRITION_BASIS_NOTICE}</p>
        </div>

        {hasError ? (
          <ConnectionError
            message={loadErrorMessage(hasError)}
            onRetry={fetchData}
          />
        ) : isLoading ? (
          <FoodGridSkeleton count={8} />
        ) : (
          // Keyed on the filters, so a new category or nutrient filter pops
          // the cards in again; typing in search does not.
          <div key={`${activeCategory}|${nutrientKey}`} className="stagger-in grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
            {/* GET /foods carries no reviewed allergen data (search must not
                read the legacy booleans), so every card says so. */}
            {shown.map((item) => (
              <FoodCard key={item.id} food={item} headingLevel="h2" onOpen={() => openFood(item)}>
                <div className="flex flex-wrap items-center gap-2">
                  <AllergensNotReviewed />
                  <CompareToggle
                    food={item}
                    inCompare={isInCompare(item)}
                    compareFull={compareFull}
                    onToggle={() => toggleCompare(item)}
                  />
                </div>
              </FoodCard>
            ))}
          </div>
        )}

        {!isLoading && !hasError && count > shown.length && (
          <div className="mt-8 flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => setVisible((n) => n + PAGE_SIZE)}
              className="h-12 px-6 gap-2 rounded-full border border-line bg-surface text-sm font-medium hover:border-line-2 shadow-card"
            >
              Show more dishes
              <Icon name="ChevronDown" size={16} aria-hidden="true" />
            </button>
            <p className="text-[13px] text-ink-3">Showing {shown.length} of {count}</p>
          </div>
        )}

        {!isLoading && !hasError && count === 0 && (
          <div className="py-12 px-6 text-center rounded-card bg-surface border border-line shadow-card">
            <span className="inline-flex w-12 h-12 items-center justify-center rounded-full bg-sand text-ink-2">
              <Icon name="Search" size={22} aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-xl">No dishes match</h2>
            <p className="text-ink-2 mt-2">Try another name, or clear the filters.</p>
            {filtered && (
              <button
                type="button"
                onClick={clearAll}
                className="mt-5 h-11 px-5 gap-2 rounded-full bg-accent text-on-accent text-sm font-medium hover:opacity-90"
              >
                <Icon name="RotateCcw" size={16} aria-hidden="true" />
                Clear filters
              </button>
            )}
          </div>
        )}
      </main>

      {/* Always present, so screen readers hear every change. */}
      <p className="sr-only" aria-live="polite">
        {compareFoods.length > 0 ? `${compareFoods.length} of ${COMPARE_MAX} dishes selected for compare` : ''}
      </p>

      {/* Compare tray: 2 to 3 dishes selected. Sits above the phone bottom bar. */}
      {showTray && (
        <div className="fixed inset-x-3 md:inset-x-0 bottom-above-nav z-40">
          <div className="float-panel shadow-float rounded-[24px] md:rounded-none md:border-x-0 md:border-b-0 md:pb-notch">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-ink-2 min-w-0">
                <span className="font-semibold text-ink">{compareFoods.length} of {COMPARE_MAX}</span>{' '}
                {compareFoods.map(f => f.name).join(', ')}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setCompareFoods([])}
                  className="h-11 px-4 rounded-full text-sm font-medium text-ink hover:bg-sand"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/food-comparison-tool', { state: { foods: compareFoods } })}
                  className="h-11 px-5 rounded-full bg-accent text-on-accent text-sm font-medium hover:opacity-90"
                >
                  Compare side by side
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <footer className="border-t border-line">
        <p className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-sm text-ink-3">&copy; 2026 {APP_NAME}</p>
      </footer>
    </div>
  );
};

export default FoodSearchResults;
