import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../../components/ui/Header';
import Icon from '../../components/AppIcon';
import Tag from '../../components/ui/Tag';
import DishImage from '../../components/DishImage';
import Reveal from '../../components/Reveal';
import CountUp from '../../components/CountUp';
import TryADish from './TryADish';
import { getFoods, loadErrorMessage } from '../../utils/api';
import { addToHistory } from '../../utils/history';
import { dishPath } from '../../utils/routes';
import { prefersReducedMotion } from '../../utils/motion';
import { APP_NAME } from '../../constants/brand';
import { ALLERGEN_CODES } from '../../constants/allergens';
import { COMPARE_MAX } from '../../constants/compare';
import { DISCLAIMER } from '../../constants/nutritionFilters';

// Every other page is linked once on this page, in the section that
// explains it: Explore (food groups), Allergens, Compare and Saved.

const PAGE = 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8';
const SECTION = `${PAGE} py-14 sm:py-20`;
const EYEBROW = 'text-sm font-semibold uppercase tracking-[0.08em] text-accent';
const H2 = 'mt-2 text-[28px] sm:text-[36px] leading-[1.15] tracking-[-0.02em]';
const LEAD = 'mt-3 text-base sm:text-lg text-ink-2 max-w-[42rem]';
const CARD = 'rounded-card bg-surface border border-line shadow-card';
const GROUP_TILES = 8;

// Shown in turn in the hero headline. Screen readers get the plain sentence.
const HERO_DISHES = ['puttu', 'appam', 'porotta', 'meen curry', 'avial', 'pazhampori'];
const SEARCH_HINTS = ['appam', 'meen', 'thoran'];

// A real pair: the first alternative the engine lists for this dish with no
// allergen filter (same category first, then catalogue order).
const EXAMPLE = {
  dish: { label: 'Your dish', name: 'Appam & Vegetable Stew', image: '/assets/images/appam.jpg' },
  first: { label: 'Listed first', name: 'Puttu & Kadala Curry', image: '/assets/images/puttu.jpg' },
  category: 'Breakfast',
};

const ADVICE = ['Cut down on fried food.', 'Get more protein.', 'Avoid milk.'];

const FEATURES = [
  {
    icon: 'Layers',
    title: 'Same food group',
    body: 'Name a dish and it lists other dishes from the same food group, so a breakfast stays a breakfast.',
  },
  {
    icon: 'Leaf',
    title: 'Your own food',
    body: 'Kerala dishes by the names you know them by, alongside everyday dishes from elsewhere.',
  },
  {
    icon: 'ShieldQuestion',
    title: 'Honest about gaps',
    body: 'Each allergen is marked present, possible, absent or unknown. Unknown is never shown as absent.',
  },
];

const LABELS = [
  { name: 'Present', body: 'Recorded as in the dish.' },
  { name: 'Possible', body: 'Might be in the dish, for example because of a word in its name. Not confirmed.' },
  { name: 'Unknown', body: 'Not checked yet. Left out when you filter for that allergen.' },
  { name: 'Absent', body: 'Checked against a recorded source and not listed as an ingredient. Cross-contact is checked separately.' },
];

const NOT_THIS = ['Not medical advice', 'Not a calorie tracker', 'Not a recipe generator or meal planner'];

const RotatingDish = () => {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const timer = setInterval(() => setIndex((i) => (i + 1) % HERO_DISHES.length), 2600);
    return () => clearInterval(timer);
  }, []);
  return (
    <span aria-hidden="true" className="block text-accent">
      <span key={index} className="word-in inline-block">{HERO_DISHES[index]}.</span>
    </span>
  );
};

const DishSearch = ({ inputRef }) => {
  const navigate = useNavigate();
  const [term, setTerm] = useState('');
  const submit = (event) => {
    event.preventDefault();
    const q = term.trim();
    navigate(q ? `/food-search-results?q=${encodeURIComponent(q)}` : '/food-search-results');
  };
  return (
    <>
      <form role="search" onSubmit={submit} className="relative mt-7">
        <label htmlFor="home-dish" className="sr-only">A dish you eat</label>
        <Icon name="Search" size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-3 pointer-events-none" aria-hidden="true" />
        <input
          ref={inputRef}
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
      <p className="mt-3 flex flex-wrap items-center gap-x-1 gap-y-1 text-sm text-ink-3">
        <span>Try</span>
        {SEARCH_HINTS.map((hint, i) => (
          <React.Fragment key={hint}>
            <button
              type="button"
              onClick={() => { setTerm(hint); inputRef.current?.focus(); }}
              className="min-h-0 h-8 px-1 font-medium text-ink-2 underline decoration-dotted underline-offset-4 hover:text-accent"
            >
              {hint}
            </button>
            {i < SEARCH_HINTS.length - 1 && <span aria-hidden="true">·</span>}
          </React.Fragment>
        ))}
      </p>
    </>
  );
};

const ExampleCard = ({ onOpenDish }) => {
  const pair = [EXAMPLE.dish, EXAMPLE.first];
  return (
    <section aria-labelledby="example-heading" className={`${CARD} p-4 sm:p-6`}>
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

const Stat = ({ value, label }) => (
  <div className="px-2 py-5 sm:px-6 sm:py-6 text-center">
    <p className="text-[30px] sm:text-[44px] font-semibold leading-none tracking-[-0.02em] text-ink tabular-nums">
      {value}
    </p>
    <p className="mt-2 text-[13px] sm:text-sm leading-snug text-ink-2">{label}</p>
  </div>
);

const LandingPage = () => {
  const navigate = useNavigate();
  const searchRef = useRef(null);
  const [foods, setFoods] = useState(null); // null while loading
  const [failed, setFailed] = useState(null); // the error, when loading failed

  // Never blocks the page: the story renders at once, dish data fills in after.
  useEffect(() => {
    let cancelled = false;
    getFoods()
      .then((data) => { if (!cancelled) setFoods(data); })
      .catch((err) => { if (!cancelled) setFailed(err); });
    return () => { cancelled = true; };
  }, []);

  const groups = useMemo(() => {
    if (!foods) return [];
    const byCategory = new Map();
    for (const food of foods) {
      if (!food.category) continue;
      const entry = byCategory.get(food.category) || { name: food.category, count: 0, image: null };
      entry.count += 1;
      if (!entry.image && food.image) entry.image = food.image;
      byCategory.set(food.category, entry);
    }
    return [...byCategory.values()].sort((a, b) => b.count - a.count);
  }, [foods]);

  const openFood = (food) => {
    addToHistory(food);
    navigate(dishPath(food.id), { state: { food } });
  };

  const openExample = () => {
    const food = foods?.find((f) => f.name === EXAMPLE.dish.name);
    if (food) openFood(food);
    else navigate(`/food-search-results?q=${encodeURIComponent('Appam')}`);
  };

  const backToSearch = () => {
    const input = searchRef.current;
    if (!input) return;
    input.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
    input.focus({ preventScroll: true });
  };

  const dataNotice = failed && (
    <p className={`${CARD} p-5 text-ink-2`}>{loadErrorMessage(failed)}</p>
  );

  return (
    <div className="min-h-screen bg-ground bg-page-top bg-no-repeat [background-size:100%_640px] text-ink">
      <Header minimal />

      <main>
        {/* 1. Hero */}
        <section className={`${PAGE} pt-6 pb-12 lg:pt-14 lg:pb-20 grid lg:grid-cols-2 gap-10 lg:gap-14 items-center`}>
          <div className="min-w-0">
            <h1 className="text-[34px] sm:text-[46px] lg:text-[58px] leading-[1.08] tracking-[-0.025em]">
              <span className="sr-only">Find what can go in place of a dish you know.</span>
              <span aria-hidden="true">Find what can go in place of</span>
              <RotatingDish />
            </h1>
            <p className="mt-5 text-base sm:text-lg text-ink-2 max-w-[34rem]">
              {APP_NAME} starts from a dish you already eat and lists others from the same food group.
              Where it can&apos;t confirm an allergen, it says so.
            </p>
            <DishSearch inputRef={searchRef} />
          </div>
          <Reveal>
            <ExampleCard onOpenDish={openExample} />
          </Reveal>
        </section>

        {/* 2. The catalogue in numbers, counted from the live data */}
        <section aria-label="The catalogue in numbers" className={`${PAGE} pb-4`}>
          <Reveal className={`${CARD} grid grid-cols-3 divide-x divide-line`}>
            <Stat value={foods ? <CountUp end={foods.length} /> : '—'} label="dishes" />
            <Stat value={foods ? <CountUp end={groups.length} /> : '—'} label="food groups" />
            <Stat value={<CountUp end={ALLERGEN_CODES.length} />} label="allergens tracked" />
          </Reveal>
        </section>

        {/* 3. The problem */}
        <section aria-labelledby="gap-heading" className={SECTION}>
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            <Reveal>
              <p className={EYEBROW}>The gap</p>
              <h2 id="gap-heading" className={H2}>Advice talks in nutrients. You eat dishes.</h2>
              <p className={LEAD}>
                Advice like this rarely names what to put on the plate tomorrow morning, least of all a
                kallappam or a kozhi curry. Turning it into the dishes you grew up with is left to you.
              </p>
            </Reveal>
            <div className="space-y-3">
              {ADVICE.map((line, i) => (
                <Reveal key={line} delay={i * 90} className={`${CARD} px-5 py-4 flex items-center gap-4`}>
                  <Icon name="Info" size={20} className="flex-none text-ink-3" aria-hidden="true" />
                  <p className="text-lg">&ldquo;{line}&rdquo;</p>
                </Reveal>
              ))}
              <Reveal delay={300} className="rounded-card border-2 border-dashed border-accent/60 px-5 py-4 flex items-center gap-4">
                <Icon name="CircleHelp" size={20} className="flex-none text-accent" aria-hidden="true" />
                <p className="text-lg font-semibold">So what goes in place of puttu?</p>
              </Reveal>
            </div>
          </div>
        </section>

        {/* 4. What Pakaram does */}
        <section aria-labelledby="what-heading" className="bg-surface border-y border-line">
          <div className={SECTION}>
            <Reveal>
              <p className={EYEBROW}>What {APP_NAME} does</p>
              <h2 id="what-heading" className={H2}>It starts from the dish, not the nutrient.</h2>
            </Reveal>
            <div className="mt-10 grid md:grid-cols-3 gap-4 sm:gap-5">
              {FEATURES.map((feature, i) => (
                <Reveal key={feature.title} delay={i * 110} className="rounded-card bg-ground border border-line p-6">
                  <span aria-hidden="true" className="w-12 h-12 grid place-items-center rounded-2xl bg-tag text-tag-ink">
                    <Icon name={feature.icon} size={22} />
                  </span>
                  <h3 className="mt-5 text-xl">{feature.title}</h3>
                  <p className="mt-2 text-ink-2">{feature.body}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Pick a dish */}
        <section aria-labelledby="try-heading" className={SECTION}>
          <Reveal>
            <p className={EYEBROW}>Try it</p>
            <h2 id="try-heading" className={H2}>Pick a dish you know.</h2>
            <p className={LEAD}>See where it sits, and what {APP_NAME} will do with it.</p>
          </Reveal>
          <Reveal className="mt-8">
            {foods ? (
              <TryADish foods={foods} onOpen={openFood} />
            ) : failed ? dataNotice : (
              <div className="grid grid-cols-3 gap-3 max-w-md" aria-hidden="true">
                {[...Array(6)].map((_, i) => <div key={i} className="aspect-square rounded-2xl bg-sand animate-pulse motion-reduce:animate-none" />)}
              </div>
            )}
          </Reveal>
        </section>

        {/* 6. Food groups, and the one link to Explore */}
        <section aria-labelledby="groups-heading" className="bg-surface border-y border-line">
          <div className={SECTION}>
            <Reveal className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className={EYEBROW}>Explore</p>
                <h2 id="groups-heading" className={H2}>Browse by food group.</h2>
              </div>
            </Reveal>
            <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              {groups.slice(0, GROUP_TILES).map((group, i) => (
                <Reveal key={group.name} delay={(i % 4) * 70}>
                  <Link
                    to={`/food-search-results?category=${encodeURIComponent(group.name)}`}
                    className="group relative block w-full overflow-hidden rounded-card border border-line bg-sand"
                  >
                    <DishImage src={group.image} className="photo-zoom w-full aspect-[4/3] object-cover" />
                    <span className="absolute inset-x-0 bottom-0 p-3 sm:p-4 bg-gradient-to-t from-black/75 via-black/30 to-transparent text-white text-left">
                      <span className="block text-base sm:text-lg font-semibold leading-tight">{group.name}</span>
                      <span className="block text-sm text-white/85">{group.count} dishes</span>
                    </span>
                  </Link>
                </Reveal>
              ))}
              {!foods && !failed && [...Array(4)].map((_, i) => (
                <div key={i} aria-hidden="true" className="aspect-[4/3] rounded-card bg-sand animate-pulse motion-reduce:animate-none" />
              ))}
            </div>
            {failed && <div className="mt-6">{dataNotice}</div>}
            <Reveal className="mt-8">
              <Link
                to="/food-search-results"
                className="h-12 gap-2 px-6 rounded-full bg-accent text-on-accent font-medium hover:opacity-90"
              >
                {foods ? `Explore all ${foods.length} dishes` : 'Explore all dishes'}
                <Icon name="ArrowRight" size={18} aria-hidden="true" />
              </Link>
            </Reveal>
          </div>
        </section>

        {/* 7. Allergens, and the one link to set them */}
        <section aria-labelledby="allergens-heading" className={SECTION}>
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14">
            <Reveal className="lg:col-span-5">
              <p className={EYEBROW}>Allergens</p>
              <h2 id="allergens-heading" className={H2}>Tell it what to avoid.</h2>
              <p className={LEAD}>
                Pick from {ALLERGEN_CODES.length} allergens. Dishes that aren&apos;t checked for one you pick are
                left out, not guessed. Your choice is kept only while the page is open; it isn&apos;t saved.
              </p>
              <Link
                to="/user-registration"
                className="mt-7 h-12 gap-2 px-6 rounded-full bg-accent text-on-accent font-medium hover:opacity-90"
              >
                Set my allergens
                <Icon name="ArrowRight" size={18} aria-hidden="true" />
              </Link>
            </Reveal>
            <Reveal delay={120} className={`lg:col-span-7 ${CARD} p-6 sm:p-8`}>
              <h3 className="text-xl">What the allergen labels mean</h3>
              <dl className="mt-5 grid sm:grid-cols-2 gap-x-6 gap-y-5">
                {LABELS.map((label) => (
                  <div key={label.name}>
                    <dt className="font-semibold">{label.name}</dt>
                    <dd className="text-sm text-ink-2 mt-0.5">{label.body}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-6 pt-4 border-t border-line text-sm text-ink-3">Unknown is never read as absent.</p>
            </Reveal>
          </div>
        </section>

        {/* 8. Compare and Saved, one link each */}
        <section aria-labelledby="tools-heading" className="bg-surface border-y border-line">
          <div className={SECTION}>
            <Reveal>
              <p className={EYEBROW}>When you&apos;ve found a few</p>
              <h2 id="tools-heading" className={H2}>Weigh them up, and keep a list.</h2>
            </Reveal>
            <div className="mt-10 grid md:grid-cols-2 gap-4 sm:gap-5">
              <Reveal className="rounded-card bg-ground border border-line p-6 sm:p-8 flex flex-col">
                <span aria-hidden="true" className="w-12 h-12 grid place-items-center rounded-2xl bg-tag text-tag-ink">
                  <Icon name="ArrowLeftRight" size={22} />
                </span>
                <h3 className="mt-5 text-xl">Compare dishes side by side</h3>
                <p className="mt-2 text-ink-2 flex-1">
                  Up to {COMPARE_MAX} dishes, with nutrition and sustainability values as stored, and no ranking.
                </p>
                <Link to="/food-comparison-tool" className="mt-6 self-start h-11 gap-2 px-5 rounded-full border border-line bg-surface text-ink text-sm font-medium hover:border-line-2">
                  Open Compare
                  <Icon name="ArrowRight" size={16} aria-hidden="true" />
                </Link>
              </Reveal>
              <Reveal delay={110} className="rounded-card bg-ground border border-line p-6 sm:p-8 flex flex-col">
                <span aria-hidden="true" className="w-12 h-12 grid place-items-center rounded-2xl bg-tag text-tag-ink">
                  <Icon name="Heart" size={22} />
                </span>
                <h3 className="mt-5 text-xl">Keep a list</h3>
                <p className="mt-2 text-ink-2 flex-1">
                  Save dishes to come back to. Only their ids are kept, in this browser; there&apos;s no account.
                </p>
                <Link to="/saved" className="mt-6 self-start h-11 gap-2 px-5 rounded-full border border-line bg-surface text-ink text-sm font-medium hover:border-line-2">
                  See saved dishes
                  <Icon name="ArrowRight" size={16} aria-hidden="true" />
                </Link>
              </Reveal>
            </div>
          </div>
        </section>

        {/* 9. Who it's for */}
        <section aria-labelledby="who-heading" className={SECTION}>
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-start">
            <Reveal>
              <p className={EYEBROW}>Who it&apos;s for</p>
              <h2 id="who-heading" className={H2}>For Malayalis, at home and abroad.</h2>
              <p className={LEAD}>
                For people who grew up on Kerala food and now have a food allergy, a diet or a nutritional
                requirement to work around, and want to keep eating food they know.
              </p>
            </Reveal>
            <Reveal delay={120} className={`${CARD} p-6 sm:p-8`}>
              <h3 className="text-xl">What it isn&apos;t</h3>
              <ul className="mt-4 space-y-3">
                {NOT_THIS.map((item) => (
                  <li key={item} className="flex items-center gap-3 text-ink-2">
                    <Icon name="X" size={18} className="flex-none text-laterite" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>

        {/* 10. Closing: back to the search, no new link */}
        <section className={`${PAGE} pb-20`}>
          <Reveal className="rounded-card bg-accent text-on-accent px-6 py-12 sm:px-12 sm:py-16 text-center">
            <h2 className="text-[28px] sm:text-[40px] leading-[1.15] tracking-[-0.02em]">Start with a dish you know.</h2>
            <p className="mt-3 text-base sm:text-lg opacity-90">Type its name; {APP_NAME} does the rest, and tells you what it can&apos;t confirm.</p>
            <button
              type="button"
              onClick={backToSearch}
              className="mt-8 h-12 gap-2 px-6 rounded-full bg-surface text-ink font-medium hover:opacity-90"
            >
              <Icon name="Search" size={18} aria-hidden="true" />
              Search a dish
            </button>
          </Reveal>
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
