import React, { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../../components/ui/Header';
import Icon from '../../components/AppIcon';
import FoodCard from '../../components/FoodCard';
import DishImage from '../../components/DishImage';
import { FoodCardSkeleton } from '../../components/FoodGridSkeleton';
import ConnectionError from '../../components/ConnectionError';
import { getFoods, loadErrorMessage } from '../../utils/api';
import { addToHistory, clearHistory, getHistory, getTimeAgo } from '../../utils/history';
import { clearSaved, getSaved, getServerSaved, subscribeSaved } from '../../utils/saved';
import { dishPath } from '../../utils/routes';

const GRID = 'grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5';

// Saved dishes (ids kept in this browser) and the dishes opened recently.
const SavedPage = () => {
  const navigate = useNavigate();
  const savedIds = useSyncExternalStore(subscribeSaved, getSaved, getServerSaved);

  const [allFoods, setAllFoods] = useState(null);
  const [loadError, setLoadError] = useState(null); // the error, when loading failed
  const [history, setHistory] = useState(() => getHistory());

  const loadFoods = useCallback(() => {
    setLoadError(null);
    getFoods()
      .then((data) => setAllFoods(data))
      .catch((err) => {
        console.error('Failed to load foods', err?.status);
        setLoadError(err);
      });
  }, []);

  useEffect(() => {
    // Only needed to turn saved ids into dishes.
    if (savedIds.length > 0 && allFoods === null) loadFoods();
  }, [savedIds.length, allFoods, loadFoods]);

  const openFood = (food) => {
    addToHistory(food);
    navigate(dishPath(food.id), { state: { food } });
  };

  const byId = new Map((allFoods || []).map((f) => [f.id, f]));
  const savedFoods = savedIds.map((id) => byId.get(id)).filter(Boolean);
  const missing = allFoods ? savedIds.length - savedFoods.length : 0;

  return (
    <div className="min-h-screen bg-ground bg-page-top bg-no-repeat [background-size:100%_360px] text-ink">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 md:pt-6 pb-16 space-y-10">
        <div>
          <h1 className="text-[28px] sm:text-4xl tracking-[-0.02em]">Saved</h1>
          <p className="mt-2 text-ink-2 max-w-[52ch]">
            Dishes you saved and dishes you opened, kept in this browser only.
          </p>
        </div>

        <section aria-labelledby="saved-heading">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 id="saved-heading" className="text-xl">
              Saved dishes
              {savedIds.length > 0 && <span className="ml-2 text-base font-normal text-ink-3">{savedIds.length}</span>}
            </h2>
            {savedIds.length > 0 && (
              <button
                type="button"
                onClick={clearSaved}
                className="h-10 min-h-0 px-4 rounded-full text-sm font-medium text-ink-2 hover:text-ink hover:bg-surface"
              >
                Remove all
              </button>
            )}
          </div>

          {savedIds.length === 0 && (
            <div className="rounded-card bg-surface border border-line shadow-card px-5 py-8 sm:px-8 flex flex-col sm:flex-row sm:items-center gap-4">
              <span className="inline-flex w-12 h-12 flex-none items-center justify-center rounded-full bg-sand text-ink-2">
                <Icon name="Heart" size={22} aria-hidden="true" />
              </span>
              <div className="flex-1">
                <p className="font-medium">Nothing saved yet</p>
                <p className="mt-1 text-sm text-ink-2">Tap the heart on any dish to keep it here.</p>
              </div>
              <Link to="/food-search-results" className="self-start sm:self-auto h-11 px-5 rounded-full bg-accent text-on-accent text-sm font-medium hover:opacity-90">
                Explore dishes
              </Link>
            </div>
          )}

          {savedIds.length > 0 && loadError && (
            <ConnectionError compact message={loadErrorMessage(loadError)} onRetry={loadFoods} />
          )}

          {savedIds.length > 0 && !loadError && allFoods === null && (
            <div className={GRID} aria-busy="true" aria-label="Loading saved dishes">
              {savedIds.slice(0, 4).map((id) => <FoodCardSkeleton key={id} />)}
            </div>
          )}

          {savedFoods.length > 0 && (
            <div className={`stagger-in ${GRID}`}>
              {savedFoods.map((food) => (
                <FoodCard key={food.id} food={food} onOpen={() => openFood(food)} />
              ))}
            </div>
          )}

          {missing > 0 && (
            <p className="mt-4 text-sm text-ink-3">
              {missing === 1 ? '1 saved dish is' : `${missing} saved dishes are`} no longer in the list.
            </p>
          )}
        </section>

        <section aria-labelledby="recent-heading">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 id="recent-heading" className="text-xl">Recently opened</h2>
            {history.length > 0 && (
              <button
                type="button"
                onClick={() => { clearHistory(); setHistory([]); }}
                className="h-10 min-h-0 px-4 rounded-full text-sm font-medium text-ink-2 hover:text-ink hover:bg-surface"
              >
                Clear
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <p className="text-ink-2">Dishes you open will show here.</p>
          ) : (
            <ul className="rounded-card bg-surface border border-line shadow-card divide-y divide-line overflow-hidden">
              {history.map((item) => (
                <li key={item.id ?? item.name}>
                  <button
                    type="button"
                    onClick={() => openFood(item)}
                    className="w-full justify-start gap-3 sm:gap-4 px-3 sm:px-4 py-3 text-left hover:bg-sand"
                  >
                    <DishImage src={item.image} className="w-14 h-14 rounded-2xl object-cover bg-sand flex-none" />
                    <span className="flex-1 min-w-0">
                      <span className="block font-medium truncate">{item.name}</span>
                      <span className="block text-sm text-ink-3">{item.category}</span>
                    </span>
                    <span className="flex-none text-[13px] text-ink-3">{getTimeAgo(item.viewedAt)}</span>
                    <Icon name="ChevronRight" size={18} className="flex-none text-ink-3" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
};

export default SavedPage;
