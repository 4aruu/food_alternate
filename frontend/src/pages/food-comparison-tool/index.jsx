import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Header from '../../components/ui/Header';
import Icon from '../../components/AppIcon';
import Tag from '../../components/ui/Tag';
import DishImage from '../../components/DishImage';
import ConnectionError from '../../components/ConnectionError';

import { getFoods, loadErrorMessage } from '../../utils/api';
import { formatFoodNutrient, formatNutrient } from '../../utils/nutrition';
import { NUTRITION_BASIS_NOTICE } from '../../constants/nutritionFilters';
import { COMPARE_MAX } from '../../constants/compare';

const NUTRIENTS = [
  { label: 'Calories', key: 'calories', unit: ' kcal' },
  { label: 'Protein', key: 'protein', unit: ' g' },
  { label: 'Fat', key: 'fat', unit: ' g' },
  { label: 'Carbohydrates', key: 'carbohydrates', unit: ' g' },
  { label: 'Fiber', key: 'fiber', unit: ' g' },
  { label: 'Sugar', key: 'sugar', unit: ' g' },
  { label: 'Sodium', key: 'sodium', unit: ' mg' },
];

const SUSTAINABILITY = [
  { label: 'Sustainability score', value: (food) => formatNutrient(food.sustainability_score, ' / 100') },
  { label: 'CO₂ footprint', value: (food) => formatNutrient(food.sustainability?.carbon_footprint, ' kg') },
];

// Native <dialog>: focus moves in, Escape closes, the page behind is inert.
const AddDishDialog = ({ open, onClose, foods, onPick }) => {
  const ref = useRef(null);
  const [term, setTerm] = useState('');

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal?.();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const close = () => {
    setTerm('');
    onClose();
  };

  const needle = term.trim().toLowerCase();
  const matches = foods.filter((f) => f.name.toLowerCase().includes(needle));

  return (
    <dialog
      ref={ref}
      onClose={close}
      aria-labelledby="add-dish-title"
      className="w-[min(32rem,calc(100vw-2rem))] max-h-[80vh] p-0 rounded-card bg-surface text-ink border border-line shadow-float backdrop:bg-black/50"
    >
      <div className="flex items-center justify-between gap-4 px-5 h-16 border-b border-line">
        <h2 id="add-dish-title" className="text-lg">Add a dish</h2>
        <button type="button" onClick={close} aria-label="Close" className="-mr-2 w-11 rounded-full text-ink-2 hover:text-ink hover:bg-sand">
          <Icon name="X" size={20} aria-hidden="true" />
        </button>
      </div>
      <div className="p-5 pb-3">
        <label htmlFor="add-dish-search" className="block text-sm font-medium mb-2">Dish name</label>
        <div className="relative">
          <Icon name="Search" size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3 pointer-events-none" aria-hidden="true" />
          <input
            id="add-dish-search"
            type="search"
            autoComplete="off"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            className="w-full h-12 pl-10 pr-4 rounded-full border border-line bg-ground text-base placeholder:text-ink-3"
            placeholder="Puttu, appam…"
          />
        </div>
      </div>
      <ul className="max-h-[45vh] overflow-y-auto px-3 pb-4">
        {matches.length === 0 && <li className="px-2 py-4 text-ink-2">No dishes match.</li>}
        {matches.map((food) => (
          <li key={food.id}>
            <button
              type="button"
              onClick={() => { onPick(food); setTerm(''); }}
              className="group w-full justify-start gap-3 px-2 py-2 rounded-2xl text-left hover:bg-sand"
            >
              <DishImage src={food.image} className="w-11 h-11 rounded-xl object-cover bg-sand flex-none" />
              <span className="flex-1 min-w-0">
                <span className="block font-medium truncate">{food.name}</span>
                <span className="block text-sm text-ink-3">{food.category}</span>
              </span>
              <Icon name="Plus" size={18} aria-hidden="true" className="text-ink-3 group-hover:text-accent" />
            </button>
          </li>
        ))}
      </ul>
    </dialog>
  );
};

const RowGroup = ({ label, span }) => (
  <tr>
    <th scope="rowgroup" colSpan={span} className="pt-6 pb-2 text-left text-[13px] font-medium uppercase tracking-[0.06em] text-ink-3">
      {label}
    </th>
  </tr>
);

const FoodComparisonTool = () => {
  const location = useLocation();

  const [allFoods, setAllFoods] = useState([]);
  const [comparedFoods, setComparedFoods] = useState([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [hasError, setHasError] = useState(null); // the error, when loading failed

  const fetchFoods = useCallback(async () => {
    setHasError(null);
    try {
      // Shared, deduplicated fetch (module-level cache)
      const data = await getFoods();
      setAllFoods(data);
    } catch (err) {
      console.error('Failed to load foods', err?.status);
      setHasError(err);
    }
  }, []);

  useEffect(() => {
    fetchFoods();
  }, [fetchFoods]);

  // Dishes arrive from the compare tray (router state) or ?item1=&item2=.
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const names = [params.get('item1'), params.get('item2')].filter(Boolean);
    const passedState = location.state?.foods;

    if (passedState && passedState.length > 0) {
      setComparedFoods(passedState.slice(0, COMPARE_MAX));
    } else if (names.length > 0 && allFoods.length > 0) {
      const foods = names
        .map((name) => allFoods.find((f) => f.name.toLowerCase() === name.trim().toLowerCase()))
        .filter(Boolean);
      const unique = [...new Map(foods.map((item) => [item.id, item])).values()];
      if (unique.length > 0) setComparedFoods(unique);
    }
  }, [location.search, location.state, allFoods]);

  const addFood = (food) => {
    setComparedFoods((current) => (
      current.length < COMPARE_MAX && !current.some((f) => f.id === food.id) ? [...current, food] : current
    ));
    setIsDialogOpen(false);
  };

  const removeFood = (foodId) => {
    setComparedFoods((current) => current.filter((f) => f.id !== foodId));
  };

  const full = comparedFoods.length >= COMPARE_MAX;
  const available = allFoods.filter((f) => !comparedFoods.some((c) => c.id === f.id));
  const span = comparedFoods.length + 1;
  const cell = 'py-3 px-3 sm:px-4 text-[15px] tabular-nums';
  const rowHead = 'sticky left-0 z-10 bg-surface py-3 pr-3 text-left text-sm font-medium text-ink-2';

  return (
    <div className="min-h-screen bg-ground bg-page-top bg-no-repeat [background-size:100%_360px] text-ink">
      <Header />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 md:pt-6 pb-16">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-[28px] sm:text-4xl tracking-[-0.02em]">Compare dishes</h1>
            <p className="mt-2 text-ink-2 max-w-[52ch]">
              Compare nutrition and sustainability. Up to {COMPARE_MAX} dishes, side by side, with values as stored and no ranking.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {comparedFoods.length > 0 && (
              <button
                type="button"
                onClick={() => setComparedFoods([])}
                className="h-11 px-4 rounded-full text-sm font-medium text-ink-2 hover:text-ink hover:bg-surface"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsDialogOpen(true)}
              disabled={full || allFoods.length === 0}
              className="h-11 px-5 gap-2 rounded-full bg-accent text-on-accent text-sm font-medium hover:opacity-90 disabled:bg-sand disabled:text-ink-3 disabled:cursor-not-allowed disabled:hover:opacity-100"
            >
              <Icon name="Plus" size={16} aria-hidden="true" />
              {full ? `${COMPARE_MAX} of ${COMPARE_MAX} added` : 'Add a dish'}
            </button>
          </div>
        </div>

        {hasError && (
          <div className="mb-6">
            <ConnectionError compact message={loadErrorMessage(hasError)} onRetry={fetchFoods} />
          </div>
        )}

        {comparedFoods.length === 0 ? (
          <div className="rounded-card bg-surface border border-line shadow-card px-5 py-10 sm:px-8 text-center">
            <span className="inline-flex w-14 h-14 items-center justify-center rounded-full bg-sand text-ink-2">
              <Icon name="ArrowLeftRight" size={24} aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-xl">No dishes to compare yet</h2>
            <p className="mt-2 text-ink-2 max-w-[44ch] mx-auto">
              Add dishes here, or tick Compare on dishes in Explore.
            </p>
            <Link to="/food-search-results" className="mt-5 h-11 px-5 rounded-full border border-line text-sm font-medium hover:border-line-2">
              Go to Explore
            </Link>
          </div>
        ) : (
          <div className="rounded-card bg-surface border border-line shadow-card p-3 sm:p-5">
            <div className="overflow-x-auto">
              {/* Two dishes fit a phone; a third scrolls sideways. Fixed layout
                  gives every dish column the same width, so photos match in
                  size however long the dish name is. */}
              <table className={`w-full table-fixed border-collapse ${comparedFoods.length > 2 ? 'min-w-[30rem]' : 'min-w-[19rem]'}`}>
                <caption className="sr-only">Nutrition and sustainability of the dishes being compared</caption>
                <thead>
                  <tr className="align-top">
                    <td className="sticky left-0 z-10 bg-surface w-24 sm:w-44" />
                    {comparedFoods.map((food) => (
                      <th key={food.id} scope="col" className="px-2 sm:px-3 pb-2 text-left font-normal">
                        <div className="relative">
                          <DishImage src={food.image} className="w-full aspect-[4/3] rounded-2xl object-cover bg-sand" />
                          <button
                            type="button"
                            onClick={() => removeFood(food.id)}
                            aria-label={`Remove ${food.name}`}
                            className="absolute right-2 top-2 w-9 h-9 min-h-0 rounded-full float-panel text-ink hover:text-accent"
                          >
                            <Icon name="X" size={16} aria-hidden="true" />
                          </button>
                        </div>
                        <span className="block mt-3 text-base font-semibold leading-snug">{food.name}</span>
                        {food.category && <Tag className="mt-1.5">{food.category}</Tag>}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <RowGroup label="Nutrition" span={span} />
                  {NUTRIENTS.map((metric) => (
                    <tr key={metric.key} className="border-t border-line">
                      <th scope="row" className={rowHead}>{metric.label}</th>
                      {comparedFoods.map((food) => (
                        <td key={food.id} className={cell}>{formatFoodNutrient(food, metric.key, metric.unit)}</td>
                      ))}
                    </tr>
                  ))}
                  <RowGroup label="Sustainability" span={span} />
                  {SUSTAINABILITY.map((metric) => (
                    <tr key={metric.label} className="border-t border-line">
                      <th scope="row" className={rowHead}>{metric.label}</th>
                      {comparedFoods.map((food) => (
                        <td key={food.id} className={cell}>{metric.value(food)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 flex gap-1.5 text-[13px] text-ink-3">
              <Icon name="Info" size={14} className="mt-[3px] flex-none" aria-hidden="true" />
              {NUTRITION_BASIS_NOTICE}
            </p>
          </div>
        )}
      </main>

      <AddDishDialog open={isDialogOpen} onClose={() => setIsDialogOpen(false)} foods={available} onPick={addFood} />
    </div>
  );
};

export default FoodComparisonTool;
