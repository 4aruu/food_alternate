import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import Icon from '../../components/AppIcon';
import Header from '../../components/ui/Header';
import Tag from '../../components/ui/Tag';
import SaveButton from '../../components/SaveButton';
import DishImage from '../../components/DishImage';
import ConnectionError from '../../components/ConnectionError';
import { addToHistory } from '../../utils/history';

import { getAlternatives, getFoods, loadErrorMessage } from '../../utils/api';
import { dishPath, parseDishId } from '../../utils/routes';
import { useAllergenProfile } from '../../context/AllergenProfileContext';
import { isProfileConfigured } from '../../utils/allergenProfile';
import { allergenDisplay, displayStateLabel, legacyAllergenDisplay } from '../../utils/allergenStatus';
import { formatNutrient } from '../../utils/nutrition';
import { FOCUS_RING, PRESSED_CHIP } from '../../constants/chipStyles';
import {
  ALLERGEN_CODES,
  ALLERGEN_LABELS,
  LEGACY_FLAG_LABEL,
  LEGACY_UNVERIFIED_NOTICE,
  NONE_CONFIRMED_HELPER,
  NONE_CONFIRMED_LABEL,
  PREPARATION_WARNING,
} from '../../constants/allergens';
import {
  DISCLAIMER,
  HEALTH_GOAL_KEYS,
  HEALTH_GOAL_PRESETS,
  NUTRITION_BASIS_NOTICE,
  NUTRITION_INCOMPLETE_TEXT,
} from '../../constants/nutritionFilters';

// Alternatives come from POST /foods/{id}/alternatives. The server decides
// eligibility and order; this page shows its results exactly as returned.
const RESULT_LIMIT = 10;

// Shown once above the results instead of on every result.
const LIST_LEVEL_UNCERTAINTY = new Set(['preparation_dependent', 'nutrition_unstandardized']);

const NUTRIENTS = [
  { label: 'Calories', key: 'calories', unit: ' kcal' },
  { label: 'Protein', key: 'protein', unit: ' g' },
  { label: 'Carbohydrates', key: 'carbohydrates', unit: ' g' },
  { label: 'Fat', key: 'fat', unit: ' g' },
  { label: 'Fiber', key: 'fiber', unit: ' g' },
  { label: 'Sugar', key: 'sugar', unit: ' g' },
  { label: 'Sodium', key: 'sodium', unit: ' mg' },
];

// Jump links for the long phone layout.
const SECTIONS = [
  { id: 'alternatives', label: 'Alternatives' },
  { id: 'nutrition', label: 'Nutrition' },
  { id: 'allergens', label: 'Allergens' },
];

const CARD = 'rounded-card bg-surface border border-line shadow-card p-4 sm:p-5';
const CHIP = `h-11 px-4 rounded-full border border-line bg-surface text-sm font-medium text-ink hover:border-line-2 aria-pressed:px-[14px] ${PRESSED_CHIP} ${FOCUS_RING}`;
const namesOf = (codes) => codes.map((code) => ALLERGEN_LABELS[code]).join(', ');

// --- ALLERGEN PROFILE STEP ---
const ProfileStep = ({ profile, dispatch }) => (
  <section aria-labelledby="avoid-heading" className={CARD}>
    <h2 id="avoid-heading" className="text-lg">Allergens to avoid</h2>
    <p className="mt-1 text-sm text-ink-2">Choose them before alternatives are shown.</p>
    <div className="mt-4 flex flex-wrap gap-2">
      {ALLERGEN_CODES.map((code) => {
        const selected = profile.status === 'restrictions' && profile.avoid.includes(code);
        return (
          <button
            key={code}
            type="button"
            aria-pressed={selected}
            onClick={() => dispatch({ type: 'toggle', code })}
            className={CHIP}
          >
            {ALLERGEN_LABELS[code]}
          </button>
        );
      })}
    </div>
    <div className="mt-4 pt-4 border-t border-line">
      <button
        type="button"
        aria-pressed={profile.status === 'none_confirmed'}
        onClick={() => dispatch({ type: 'confirm_none' })}
        className={CHIP}
      >
        {NONE_CONFIRMED_LABEL}
      </button>
      <p className="mt-2 text-sm text-ink-3">{NONE_CONFIRMED_HELPER}</p>
    </div>
  </section>
);

// --- ONE ALTERNATIVE, AS RETURNED BY THE SERVER ---
// Allergens the data flags are always shown in full. Allergens it can't
// confirm are counted on the card and named under "Details", so six cards
// don't each repeat the same list of eleven.
const AltCard = ({ result, onOpen, inTable, onShowInTable }) => {
  const { food } = result;
  const stateLabel = displayStateLabel(allergenDisplay(food.allergen_status).state);
  const entries = result.uncertainty.filter((entry) => !LIST_LEVEL_UNCERTAINTY.has(entry.code));
  const unverified = entries.filter((entry) => entry.code.endsWith('_unverified'));
  const shown = entries.filter((entry) => !entry.code.endsWith('_unverified'));
  const unconfirmed = ALLERGEN_CODES.filter((code) => unverified.some((entry) => entry.allergens?.includes(code)));
  const hasDetails = result.reasons.length > 0 || unverified.length > 0;

  return (
    <li className="flex flex-col rounded-2xl border border-line bg-surface overflow-hidden">
      <div className="relative aspect-[16/10] bg-sand">
        <DishImage src={food.image} onClick={() => onOpen(food)} className="absolute inset-0 w-full h-full object-cover cursor-pointer" />
        {food.category && <Tag className="absolute left-2.5 bottom-2.5">{food.category}</Tag>}
        <SaveButton food={food} className="absolute right-2 top-2" />
      </div>
      <div className="flex flex-col gap-1.5 p-3 flex-1">
        <h3 className="text-base leading-snug">
          <button type="button" onClick={() => onOpen(food)} className="min-h-0 justify-start text-left hover:text-accent">
            {food.name}
          </button>
        </h3>
        <p className="text-[13px] text-ink-3">
          {formatNutrient(food.nutrition?.calories, ' kcal')}
          <span aria-hidden="true"> · </span>
          {formatNutrient(food.nutrition?.protein, ' g protein')}
        </p>
        {stateLabel && <Tag className="self-start">{stateLabel}</Tag>}
        {shown.length > 0 && (
          <ul className="space-y-1 text-[13px] text-ink">
            {shown.map((entry) => (
              <li key={entry.code} className="flex gap-1.5">
                <Icon name="TriangleAlert" size={14} className="mt-[3px] flex-none" aria-hidden="true" />
                <span>{entry.text}</span>
              </li>
            ))}
          </ul>
        )}
        {unconfirmed.length > 0 && (
          <p className="flex gap-1.5 text-[13px] text-ink-2">
            <Icon name="CircleHelp" size={14} className="mt-[3px] flex-none text-ink-3" aria-hidden="true" />
            Not confirmed for {unconfirmed.length} of {ALLERGEN_CODES.length} allergens
          </p>
        )}
        {hasDetails && (
          <details className="group/why mt-1 rounded-xl bg-sand px-3 py-2">
            <summary className="flex items-center justify-between gap-2 cursor-pointer list-none text-[13px] font-medium min-h-[32px] [&::-webkit-details-marker]:hidden">
              Why it&apos;s listed, and allergen details
              <Icon name="ChevronDown" size={16} className="flex-none transition-transform group-open/why:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
            </summary>
            <div className="mt-1 pb-1 space-y-2 text-[13px] text-ink-2">
              {result.reasons.length > 0 && (
                <ul className="space-y-1">
                  {result.reasons.map((reason, i) => <li key={`reason-${i}`}>{reason.text}</li>)}
                </ul>
              )}
              {unverified.map((entry) => (
                <p key={entry.code}>
                  {entry.text}
                  {Array.isArray(entry.allergens) && (
                    <span className="block text-ink-3">{namesOf(entry.allergens)}</span>
                  )}
                </p>
              ))}
            </div>
          </details>
        )}
        <button
          type="button"
          aria-pressed={inTable}
          onClick={onShowInTable}
          className="mt-auto self-start min-h-0 h-9 gap-1.5 px-3 rounded-full border border-line text-[13px] font-medium hover:border-line-2 aria-pressed:bg-tag aria-pressed:text-tag-ink aria-pressed:border-transparent"
        >
          <Icon name={inTable ? 'Check' : 'Table2'} size={15} aria-hidden="true" />
          {inTable ? 'In the table' : 'Show in table'}
        </button>
      </div>
    </li>
  );
};

// --- THIS DISH NEXT TO ONE ALTERNATIVE ---
const SideBySide = ({ dish, alternative }) => (
  <section aria-labelledby="side-heading" className={CARD}>
    <h2 id="side-heading" className="text-lg">This dish next to an alternative</h2>
    <p className="mt-1 text-sm text-ink-2">Values as stored, side by side, with no ranking.</p>
    <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[19rem] text-left border-collapse">
        <thead>
          <tr className="align-bottom text-[13px]">
            <th scope="col" className="pb-2 pr-3 font-medium text-ink-3">Nutrient</th>
            <th scope="col" className="pb-2 px-3 font-semibold">{dish.name}</th>
            <th scope="col" className="pb-2 px-3 font-semibold rounded-t-xl bg-tag text-tag-ink">{alternative.name}</th>
          </tr>
        </thead>
        <tbody>
          {NUTRIENTS.map((n, i) => (
            <tr key={n.key} className="border-t border-line">
              <th scope="row" className="py-2.5 pr-3 text-sm font-medium text-ink-2">{n.label}</th>
              <td className="py-2.5 px-3 text-sm tabular-nums">{formatNutrient(dish.nutrition?.[n.key], n.unit)}</td>
              <td className={`py-2.5 px-3 text-sm tabular-nums bg-tag/60 ${i === NUTRIENTS.length - 1 ? 'rounded-b-xl' : ''}`}>
                {formatNutrient(alternative.nutrition?.[n.key], n.unit)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <p className="mt-3 flex gap-1.5 text-[13px] text-ink-3">
      <Icon name="Info" size={14} className="mt-[3px] flex-none" aria-hidden="true" />
      {NUTRITION_BASIS_NOTICE}
    </p>
  </section>
);

const NutritionExplorerModal = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dishId = parseDishId(useParams().id);
  // A dish passed by the page that opened it paints at once; the address is
  // what counts, so a mismatched one is ignored.
  const passedFood = location.state?.food?.id === dishId ? location.state.food : null;

  const [foodItem, setFoodItem] = useState(passedFood);
  const [loadStatus, setLoadStatus] = useState(passedFood ? 'ready' : 'loading'); // loading | ready | notFound | error
  const [loadError, setLoadError] = useState(null);
  const [loadAttempt, setLoadAttempt] = useState(0);

  const { profile, dispatch } = useAllergenProfile();
  const profileConfigured = isProfileConfigured(profile);
  const [healthGoals, setHealthGoals] = useState([]);

  const [allFoods, setAllFoods] = useState([]);
  const [alternatives, setAlternatives] = useState(null);
  const [altStatus, setAltStatus] = useState('idle'); // idle | loading | ready | error
  const [altError, setAltError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const [tableId, setTableId] = useState(null);

  // 1. The dish named in the address, with all its details, from the full
  //    food list (shared, deduplicated fetch — module-level cache). The list
  //    is also used to open a result with all its details.
  useEffect(() => {
    setTableId(null);
    if (dishId === null) {
      setFoodItem(null);
      setLoadStatus('notFound');
      return undefined;
    }
    const fromState = location.state?.food?.id === dishId ? location.state.food : null;
    setFoodItem(fromState);
    setLoadStatus(fromState ? 'ready' : 'loading');
    let cancelled = false;
    getFoods()
      .then((data) => {
        if (cancelled) return;
        setAllFoods(data);
        const full = data.find((f) => f.id === dishId);
        if (full) {
          setFoodItem(full);
          setLoadStatus('ready');
        } else if (!fromState) {
          setLoadStatus('notFound');
        }
      })
      .catch((err) => {
        if (cancelled) return;
        console.error('Failed to load foods', err?.status);
        if (!fromState) {
          setLoadError(err);
          setLoadStatus('error');
        }
      });
    return () => { cancelled = true; };
  }, [dishId, location.state, loadAttempt]);

  // 2. Ask the server for alternatives. Nothing is requested until the
  //    allergen profile is configured.
  const foodId = foodItem?.id;
  useEffect(() => {
    if (foodId === undefined || !profileConfigured) {
      setAlternatives(null);
      setAltStatus('idle');
      return undefined;
    }
    let cancelled = false;
    setAltStatus('loading');
    getAlternatives(foodId, profile, healthGoals, RESULT_LIMIT)
      .then((data) => {
        if (cancelled) return;
        setAlternatives(data);
        setAltStatus('ready');
      })
      .catch((err) => {
        if (cancelled) return;
        console.error('Failed to load alternatives', err?.status);
        setAlternatives(null);
        setAltError(err);
        setAltStatus('error');
      });
    return () => { cancelled = true; };
  }, [foodId, profile, profileConfigured, healthGoals, retryCount]);

  const toggleHealthGoal = (key) => {
    setHealthGoals((current) => HEALTH_GOAL_KEYS.filter((k) =>
      k === key ? !current.includes(k) : current.includes(k)
    ));
  };

  // Open a result at its own address: prefer the full record from the list.
  const openFood = (food) => {
    const full = allFoods.find((f) => f.id === food.id) || food;
    addToHistory(full);
    navigate(dishPath(full.id), { state: { food: full } });
    window.scrollTo?.(0, 0);
  };

  // Back: to the previous page in the app, or to Explore when this dish was
  // opened directly (a shared link or a bookmark).
  const goBack = () => {
    if (location.key === 'default') navigate('/food-search-results');
    else navigate(-1);
  };

  if (!foodItem) {
    return (
      <div className="min-h-screen bg-ground bg-page-top bg-no-repeat [background-size:100%_360px] text-ink">
        <Header />
        <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 pb-16">
          {loadStatus === 'loading' && (
            <div className={CARD} role="status" aria-live="polite">
              <div className="w-full aspect-[16/9] rounded-2xl bg-sand animate-pulse motion-reduce:animate-none" />
              <p className="mt-4 text-ink-2">Loading the dish…</p>
            </div>
          )}
          {loadStatus === 'error' && (
            <ConnectionError message={loadErrorMessage(loadError)} onRetry={() => setLoadAttempt((n) => n + 1)} />
          )}
          {loadStatus === 'notFound' && (
            <div className={CARD}>
              <h1 className="text-2xl">Dish not found</h1>
              <p className="mt-2 text-ink-2">There&apos;s no dish at this address. It may have been removed, or the link may be incomplete.</p>
              <Link to="/food-search-results" className="mt-5 h-11 px-5 rounded-full bg-accent text-on-accent text-sm font-medium hover:opacity-90">
                Explore dishes
              </Link>
            </div>
          )}
        </main>
      </div>
    );
  }

  const ready = altStatus === 'ready' && alternatives;
  const resultCount = ready ? alternatives.results.length : 0;
  const tableResult = ready
    ? alternatives.results.find((r) => r.food.id === tableId) || alternatives.results[0]
    : null;
  const legacyAllergens = legacyAllergenDisplay(foodItem.allergens);

  return (
    <div className="min-h-screen bg-ground md:bg-page-top md:bg-no-repeat md:[background-size:100%_360px] text-ink">
      <Header hideOnPhone />

      <main className="max-w-6xl mx-auto md:px-6 lg:px-8 md:pt-2 pb-16">
        {/* Phones: one column in DOM order (dish, alternatives, dish details).
            md and up: the dish and its details on the left, alternatives on the right. */}
        <div className="md:grid md:grid-cols-12 md:grid-rows-[auto_1fr] md:gap-x-8 md:gap-y-5 md:items-start">
          {/* The dish */}
          <div className="md:col-start-1 md:col-span-5 md:row-start-1">
            <div className="relative">
              <DishImage
                src={foodItem.image}
                className="w-full h-[300px] sm:h-[360px] md:h-auto md:aspect-[4/3] object-cover bg-sand md:rounded-card"
              />
              <button
                type="button"
                onClick={goBack}
                aria-label="Back"
                className="absolute left-4 top-notch w-11 h-11 rounded-full float-panel text-ink"
              >
                <Icon name="ChevronLeft" size={22} aria-hidden="true" />
              </button>
              <SaveButton food={foodItem} size="lg" className="absolute right-4 top-notch" />
            </div>
            <div className="relative -mt-7 md:mt-0 rounded-t-[28px] md:rounded-none bg-ground md:bg-transparent px-4 md:px-0 pt-6 md:pt-5">
              <h1 className="text-[26px] sm:text-3xl tracking-[-0.02em]">{foodItem.name}</h1>
              <div className="mt-3 flex flex-wrap gap-2">
                {foodItem.category && <Tag>{foodItem.category}</Tag>}
                <span className="inline-flex items-center gap-1 h-6 px-2.5 rounded-full border border-line text-xs font-medium text-ink-2">
                  <Icon name="Flame" size={13} aria-hidden="true" />
                  {formatNutrient(foodItem.nutrition?.calories, ' kcal')}
                </span>
              </div>
              {foodItem.description && <p className="mt-3 text-ink-2 max-w-[60ch]">{foodItem.description}</p>}
              <nav aria-label="On this page" className="md:hidden mt-4 flex gap-2">
                {SECTIONS.map((section) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="h-9 min-h-0 px-3.5 rounded-full border border-line bg-surface text-[13px] font-medium text-ink-2 hover:text-ink"
                  >
                    {section.label}
                  </a>
                ))}
              </nav>
            </div>
          </div>

          {/* Alternatives */}
          <div className="md:col-start-6 md:col-span-7 md:row-start-1 md:row-span-2 px-4 md:px-0 mt-6 md:mt-0 space-y-5">
            {/* 1. Allergen profile (always editable; required before any request) */}
            <ProfileStep profile={profile} dispatch={dispatch} />

            {/* 2. Exploratory filters (sent as health_goals) */}
            <section aria-labelledby="filters-heading" className={CARD}>
              <h2 id="filters-heading" className="text-lg">Nutrition filters</h2>
              <p className="mt-1 text-sm text-ink-2">Optional. They narrow the list; they don&apos;t rank it.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {HEALTH_GOAL_PRESETS.map(preset => (
                  <button
                    key={preset.key}
                    type="button"
                    aria-pressed={healthGoals.includes(preset.key)}
                    onClick={() => toggleHealthGoal(preset.key)}
                    className={CHIP}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </section>

            {/* 3. Results exactly as returned by the server */}
            <section id="alternatives" aria-labelledby="results-heading" aria-busy={altStatus === 'loading'} className={`${CARD} scroll-mt-4`}>
              <h2 id="results-heading" className="text-lg">What can go in its place</h2>

              {!profileConfigured && (
                <>
                  <p className="mt-3 flex gap-2 rounded-2xl bg-sand p-3.5 text-sm text-ink">
                    <Icon name="ShieldQuestion" size={18} className="mt-px flex-none text-ink-2" aria-hidden="true" />
                    Choose your allergens above, or confirm you have none, to see alternatives.
                  </p>
                  <p className="mt-3 text-[13px] text-ink-3">{DISCLAIMER}</p>
                </>
              )}

              {profileConfigured && altStatus === 'loading' && (
                <p className="mt-3 flex items-center gap-2 text-ink-2">
                  <Icon name="LoaderCircle" size={18} className="animate-spin motion-reduce:animate-none text-accent" aria-hidden="true" />
                  Loading alternatives…
                </p>
              )}

              {profileConfigured && altStatus === 'error' && (
                <div className="mt-4">
                  <ConnectionError
                    compact
                    message={loadErrorMessage(altError)}
                    onRetry={() => setRetryCount((n) => n + 1)}
                  />
                </div>
              )}

              {profileConfigured && ready && (
                <>
                  {resultCount > 0 ? (
                    <p className="mt-2 font-medium">{alternatives.outcome.text}</p>
                  ) : (
                    <p className="mt-3 flex gap-2 rounded-2xl bg-sand p-3.5 text-sm text-ink">
                      <Icon name="ShieldQuestion" size={18} className="mt-px flex-none text-ink-2" aria-hidden="true" />
                      {alternatives.outcome.text}
                    </p>
                  )}

                  {resultCount > 0 && (
                    <div className="mt-3 rounded-2xl bg-sand p-3.5 space-y-2 text-[13px] text-ink-2">
                      <p className="flex gap-2"><Icon name="ChefHat" size={15} className="mt-[2px] flex-none" aria-hidden="true" />{PREPARATION_WARNING}</p>
                      <p className="flex gap-2"><Icon name="Scale" size={15} className="mt-[2px] flex-none" aria-hidden="true" />{NUTRITION_BASIS_NOTICE}</p>
                    </div>
                  )}

                  {resultCount > 0 && (
                    <ul className="stagger-in mt-4 grid sm:grid-cols-2 gap-3">
                      {alternatives.results.map((result) => (
                        <AltCard
                          key={result.food.id}
                          result={result}
                          onOpen={openFood}
                          inTable={tableResult?.food.id === result.food.id}
                          onShowInTable={() => setTableId(result.food.id)}
                        />
                      ))}
                    </ul>
                  )}

                  <p className="mt-4 text-[13px] text-ink-3">{alternatives.disclaimer}</p>
                </>
              )}
            </section>

            {tableResult && <SideBySide dish={foodItem} alternative={tableResult.food} />}
          </div>

          {/* This dish's own details */}
          <div className="md:col-start-1 md:col-span-5 md:row-start-2 px-4 md:px-0 mt-5 md:mt-0 space-y-5">
            <section id="nutrition" aria-labelledby="nutrition-heading" className={`${CARD} scroll-mt-4`}>
              <h2 id="nutrition-heading" className="text-lg">Nutrition</h2>
              {foodItem.nutrition ? (
                <dl className="mt-3 grid grid-cols-2 gap-2.5">
                  {NUTRIENTS.map((n) => (
                    <div key={n.key} className="rounded-2xl bg-sand px-3.5 py-3">
                      <dt className="text-[13px] text-ink-3">{n.label}</dt>
                      <dd className="mt-0.5 text-lg font-semibold tabular-nums">{formatNutrient(foodItem.nutrition[n.key], n.unit)}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="mt-2 text-ink-2">{NUTRITION_INCOMPLETE_TEXT}</p>
              )}
            </section>

            {/* Legacy booleans: only a `true` is shown, as possible; a
                false, null or missing flag is unknown and gets no entry. */}
            <section id="allergens" aria-labelledby="allergens-heading" className={`${CARD} scroll-mt-4`}>
              <h2 id="allergens-heading" className="text-lg">Allergen information</h2>
              {legacyAllergens.labels.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {legacyAllergens.labels.map((label) => (
                    <li key={label} className="inline-flex items-center gap-1.5 min-h-[32px] px-3 py-1 rounded-2xl border border-dashed border-ink-3 text-[13px]">
                      <Icon name="TriangleAlert" size={14} className="flex-none" aria-hidden="true" />
                      <span><span className="font-semibold">{label}</span>: {LEGACY_FLAG_LABEL}</span>
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-3 text-ink-2">{LEGACY_UNVERIFIED_NOTICE}</p>
              <p className="mt-2 text-[13px] text-ink-3">{PREPARATION_WARNING}</p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
};

export default NutritionExplorerModal;
