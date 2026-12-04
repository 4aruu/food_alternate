import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../../components/ui/Header';
import Icon from '../../components/AppIcon';
import Tag from '../../components/ui/Tag';
import FoodCard from '../../components/FoodCard';
import { FoodCardSkeleton } from '../../components/FoodGridSkeleton';
import { getFoods, loadErrorMessage } from '../../utils/api';
import { addToHistory } from '../../utils/history';
import { APP_NAME } from '../../constants/brand';
import { CATEGORIES } from '../../constants/categories';
import { DISCLAIMER } from '../../constants/nutritionFilters';
import { dishPath } from '../../utils/routes';

const PAGE = 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8';
const FEATURED_COUNT = 8;

// A real pair: the first alternative the engine lists for this dish with no
// allergen filter (same category first, then catalogue order).
const EXAMPLE = {
  dish: { label: 'Your dish', name: 'Appam & Vegetable Stew', image: '/assets/images/appam.jpg' },
  first: { label: 'Listed first', name: 'Puttu & Kadala Curry', image: '/assets/images/puttu.jpg' },
  category: 'Breakfast',
};

const STEPS = [
  { icon: 'Search', title: 'Name a dish you eat', body: 'Search the dishes you already know.' },
  { icon: 'Layers', title: 'See its food group', body: 'Alternatives come from the same food group, in the order the server ranks them.' },
  { icon: 'ShieldQuestion', title: 'Unknown stays unknown', body: `If an allergen hasn't been checked, ${APP_NAME} says so. Filter by an allergen and unchecked dishes are left out.` },
];

const LABELS = [
  { name: 'Present', body: 'Recorded as in the dish.' },
  { name: 'Possible', body: 'Might be in the dish, for example because of a word in its name. Not confirmed.' },
  { name: 'Unknown', body: 'Not checked yet. Left out when you filter for that allergen.' },
  { name: 'Absent', body: 'Checked against a recorded source and not listed as an ingredient. Cross-contact is checked separately.' },
];

const DishSearch = () => {
  const navigate = useNavigate();
  const [term, setTerm] = useState('');
  const submit = (event) => {
    event.preventDefault();
    const q = term.trim();
    navigate(q ? `/food-search-results?q=${encodeURIComponent(q)}` : '/food-search-results');
  };
  return (
    <form role="search" onSubmit={submit} className="relative mt-6">
      <label htmlFor="home-dish" className="sr-only">A dish you eat</label>
      <Icon name="Search" size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-3 pointer-events-none" aria-hidden="true" />
      <input
        id="home-dish"
        type="search"
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        placeholder="Search a dish you eat"
        autoComplete="off"
        className="w-full h-14 pl-12 pr-24 rounded-2xl border border-line bg-surface text-base text-ink placeholder:text-ink-3 shadow-card"
      />
      <button
        type="submit"
        className="absolute right-2 top-1/2 -translate-y-1/2 h-10 min-h-0 px-4 rounded-xl bg-accent text-on-accent text-sm font-medium hover:opacity-90"
      >
        Find
      </button>
    </form>
  );
};

const CategoryLinks = () => (
  <div className="mt-4 -mx-4 px-4 sm:mx-0 sm:px-0 flex gap-2 overflow-x-auto scrollbar-hide py-1">
    <Link
      to="/food-search-results"
      className="flex-none h-11 gap-2 px-4 rounded-full bg-accent text-on-accent text-sm font-medium"
    >
      <Icon name="LayoutGrid" size={18} aria-hidden="true" />
      All dishes
    </Link>
    {CATEGORIES.map((category) => (
      <Link
        key={category.key}
        to={`/food-search-results?category=${encodeURIComponent(category.key)}`}
        className="flex-none h-11 gap-2 px-4 rounded-full border border-line bg-surface text-ink text-sm font-medium hover:border-line-2"
      >
        <Icon name={category.icon} size={18} className="text-brand" aria-hidden="true" />
        {category.key}
      </Link>
    ))}
  </div>
);

const ExampleCard = ({ onOpenDish }) => {
  const pair = [EXAMPLE.dish, EXAMPLE.first];
  return (
    <section aria-labelledby="example-heading" className="rounded-card bg-surface border border-line shadow-card p-4 sm:p-6">
      <h2 id="example-heading" className="text-xl sm:text-2xl">In place of a dish you know</h2>
      <p className="mt-1 text-sm text-ink-2">Same food group. Allergens never guessed.</p>

      <div className="relative mt-4 grid grid-cols-2 gap-3 sm:gap-4">
        {pair.map((item) => (
          <img key={item.name} src={item.image} alt="" className="w-full aspect-[4/3] object-cover rounded-2xl bg-sand" />
        ))}
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 grid place-items-center rounded-full bg-accent text-on-accent ring-4 ring-surface"
        >
          <Icon name="ArrowRight" size={18} />
        </span>
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-3 sm:gap-4">
        {pair.map((item) => (
          <div key={item.name}>
            <dt className="text-xs text-ink-3">{item.label}</dt>
            <dd className="text-[15px] font-semibold leading-snug">{item.name}</dd>
            <dd className="mt-2"><Tag>{EXAMPLE.category}</Tag></dd>
          </div>
        ))}
      </dl>

      <div className="mt-5 pt-4 border-t border-line flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <p className="text-sm text-ink-3">Not checked for your allergens: left blank, never guessed.</p>
        <button type="button" onClick={onOpenDish} className="gap-1.5 text-sm font-medium text-accent hover:underline underline-offset-4">
          See its alternatives
          <Icon name="ArrowRight" size={16} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
};

const LandingPage = () => {
  const navigate = useNavigate();
  const [foods, setFoods] = useState(null); // null while loading
  const [failed, setFailed] = useState(null); // the error, when loading failed

  // Never blocks the page: the hero renders at once, dishes fill in after.
  useEffect(() => {
    let cancelled = false;
    getFoods()
      .then((data) => { if (!cancelled) setFoods(data); })
      .catch((err) => { if (!cancelled) setFailed(err); });
    return () => { cancelled = true; };
  }, []);

  const openFood = (food) => {
    addToHistory(food);
    navigate(dishPath(food.id), { state: { food } });
  };

  const openExample = () => {
    const food = foods?.find((f) => f.name === EXAMPLE.dish.name);
    if (food) openFood(food);
    else navigate(`/food-search-results?q=${encodeURIComponent('Appam')}`);
  };

  return (
    <div className="min-h-screen bg-ground bg-page-top bg-no-repeat [background-size:100%_560px] text-ink">
      <Header />

      <main>
        <section className={`${PAGE} pt-4 pb-10 lg:pt-12 lg:pb-16 grid lg:grid-cols-2 gap-8 lg:gap-14 items-center`}>
          {/* min-w-0: the chip row scrolls inside this column instead of
              widening the page on phones. */}
          <div className="min-w-0">
            <h1 className="text-[30px] sm:text-[40px] lg:text-[52px] leading-[1.1] tracking-[-0.02em]">
              Find what can go in place of a dish you know.
            </h1>
            <p className="mt-4 text-base sm:text-lg text-ink-2 max-w-[34rem]">
              {APP_NAME} lists other dishes from the same food group, and says plainly when it can&apos;t confirm their allergens.
            </p>
            <DishSearch />
            <CategoryLinks />
          </div>
          <ExampleCard onOpenDish={openExample} />
        </section>

        <section aria-labelledby="explore-heading" className={`${PAGE} pb-14`}>
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 id="explore-heading" className="text-xl sm:text-2xl">Dishes to explore</h2>
            <Link to="/food-search-results" className="gap-1 text-sm font-medium text-accent hover:underline underline-offset-4">
              See all
              <Icon name="ChevronRight" size={18} aria-hidden="true" />
            </Link>
          </div>
          {failed ? (
            <p className="rounded-card border border-line bg-surface p-5 text-ink-2">
              {loadErrorMessage(failed)}{' '}
              <Link to="/food-search-results" className="min-h-0 font-medium text-accent underline underline-offset-4">Try the dish list</Link>
            </p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
              {foods === null
                ? [...Array(4)].map((_, i) => <FoodCardSkeleton key={i} />)
                : foods.slice(0, FEATURED_COUNT).map((food) => (
                  <FoodCard key={food.id} food={food} onOpen={() => openFood(food)} />
                ))}
            </div>
          )}
        </section>

        <section className={`${PAGE} pb-16 grid lg:grid-cols-2 gap-5`}>
          <div className="rounded-card bg-surface border border-line shadow-card p-5 sm:p-7">
            <h2 className="text-xl sm:text-2xl">How {APP_NAME} works</h2>
            <ol className="mt-5 space-y-5">
              {STEPS.map((step) => (
                <li key={step.title} className="flex gap-4">
                  <span aria-hidden="true" className="flex-none w-11 h-11 grid place-items-center rounded-2xl bg-tag text-tag-ink">
                    <Icon name={step.icon} size={20} />
                  </span>
                  <span>
                    <span className="block font-semibold">{step.title}</span>
                    <span className="block text-sm text-ink-2 mt-0.5">{step.body}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-card bg-surface border border-line shadow-card p-5 sm:p-7">
            <h2 className="text-xl sm:text-2xl">What the allergen labels mean</h2>
            <dl className="mt-5 grid sm:grid-cols-2 gap-x-6 gap-y-4">
              {LABELS.map((label) => (
                <div key={label.name}>
                  <dt className="font-semibold">{label.name}</dt>
                  <dd className="text-sm text-ink-2 mt-0.5">{label.body}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 pt-4 border-t border-line text-sm text-ink-3">
              Unknown is never read as absent.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className={`${PAGE} py-8 flex flex-col sm:flex-row gap-3 sm:justify-between text-sm text-ink-3`}>
          <p className="max-w-[70ch]">{DISCLAIMER}</p>
          <p className="flex-none">&copy; 2026 {APP_NAME}</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
