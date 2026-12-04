import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import Icon from '../AppIcon';
import ThemeToggle from './ThemeToggle';
import BottomNav, { PRIMARY_NAV } from './BottomNav';
import useSlidingPill from './useSlidingPill';
import DishImage from '../DishImage';

import { getFoods } from '../../utils/api';
import { APP_NAME } from '../../constants/brand';
import { dishPath } from '../../utils/routes';

const ALLERGENS_PATH = '/user-registration';
// Desktop links; "Allergens" is the button on the right instead.
const DESKTOP_NAV = PRIMARY_NAV.filter((item) => item.path !== ALLERGENS_PATH);

export const Logo = ({ large = false }) => (
  <Link to="/" className="gap-2 text-ink" aria-label={`${APP_NAME} home`}>
    <Icon name="Leaf" size={large ? 34 : 30} strokeWidth={2.2} className="text-brand" aria-hidden="true" />
    <span className={`${large ? 'text-[28px] sm:text-[32px]' : 'text-[26px]'} font-semibold tracking-[-0.02em]`}>{APP_NAME}</span>
  </Link>
);

// Sits on the page's top gradient (transparent background). Phones get the
// bottom bar for navigation; md and up get links, search and the allergens
// button here. hideOnPhone: pages with a full-bleed photo (the dish page)
// drop the bar on phones but keep the bottom navigation. hideSearch: pages
// with their own search field (Explore) leave out the header's.
// minimal: the home page, where every other page is linked once, further
// down the story; only the logo (larger) and the theme switch show here.
const Header = ({ hideOnPhone = false, hideSearch = false, minimal = false }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [allFoods, setAllFoods] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  const searchRef = useRef(null);
  const location = useLocation();
  const navRef = useRef(null);
  const pillRef = useRef(null);
  useSlidingPill(navRef, pillRef, 'header', location.pathname);
  const navigate = useNavigate();

  // Shared, deduplicated fetch (module-level cache in utils/api).
  useEffect(() => {
    getFoods()
      .then((data) => setAllFoods(data))
      .catch((err) => console.error('Header Search Error:', err));
  }, []);

  useEffect(() => {
    if (searchTerm.trim().length > 0) {
      const lowerTerm = searchTerm.toLowerCase();
      const matches = allFoods.filter((food) =>
        food.name.toLowerCase().includes(lowerTerm) ||
        food.category.toLowerCase().includes(lowerTerm)
      ).slice(0, 6);
      setSuggestions(matches);
      setShowDropdown(true);
    } else {
      setSuggestions([]);
      setShowDropdown(false);
    }
  }, [searchTerm, allFoods]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchKey = (e) => {
    if (e.key === 'Escape') {
      setShowDropdown(false);
      return;
    }
    if (e.key !== 'Enter' || !searchTerm.trim()) return;
    setShowDropdown(false);
    if (searchTerm.toLowerCase().includes(' vs ')) {
      const parts = searchTerm.toLowerCase().split(' vs ');
      navigate(`/food-comparison-tool?item1=${encodeURIComponent(parts[0])}&item2=${encodeURIComponent(parts[1])}`);
    } else {
      navigate(`/food-search-results?q=${encodeURIComponent(searchTerm)}`);
    }
  };

  const handleSuggestionClick = (food) => {
    setSearchTerm(food.name);
    setShowDropdown(false);
    navigate(dishPath(food.id), { state: { food } });
  };

  return (
    <>
      <header className={`relative z-30 ${hideOnPhone ? 'hidden md:block' : ''}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center gap-4">
          <Logo large={minimal} />

          {!minimal && (
          <nav ref={navRef} aria-label="Main" className="relative hidden md:flex items-center gap-1 ml-4">
            {/* One pill that slides to the current page's link. */}
            <span ref={pillRef} aria-hidden="true" className="nav-pill rounded-full bg-surface shadow-card dark:border dark:border-line" />
            {DESKTOP_NAV.map((item) => {
              const active = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  aria-current={active ? 'page' : undefined}
                  className={`relative px-4 rounded-full text-sm font-medium transition-colors duration-300 motion-reduce:transition-none ${
                    active ? 'text-ink' : 'text-ink-2 hover:text-ink'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          )}

          <div className="flex items-center gap-2 sm:gap-3 ml-auto">
            <div ref={searchRef} className={`${hideSearch || minimal ? 'hidden' : 'hidden lg:block'} relative w-64`}>
              <Icon name="Search" size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3 pointer-events-none" aria-hidden="true" />
              <input
                type="search"
                aria-label="Search dishes"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={handleSearchKey}
                onFocus={() => { if (searchTerm) setShowDropdown(true); }}
                placeholder="Search dishes"
                className="block w-full h-11 pl-10 pr-4 rounded-full border border-line bg-surface text-sm text-ink placeholder:text-ink-3"
              />
              {showDropdown && suggestions.length > 0 && (
                <ul className="absolute top-full inset-x-0 mt-2 py-2 bg-surface border border-line rounded-2xl shadow-float overflow-hidden z-50">
                  {suggestions.map((food) => (
                    <li key={food.id}>
                      <button
                        type="button"
                        onClick={() => handleSuggestionClick(food)}
                        className="w-full justify-start gap-3 px-3 py-2 text-left hover:bg-sand"
                      >
                        <DishImage src={food.image} className="w-9 h-9 rounded-lg object-cover bg-sand flex-none" />
                        <span className="flex flex-col">
                          <span className="text-sm font-medium text-ink">{food.name}</span>
                          <span className="text-xs text-ink-3">{food.category}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <ThemeToggle />

            {!minimal && (
            <Link
              to={ALLERGENS_PATH}
              aria-current={location.pathname === ALLERGENS_PATH ? 'page' : undefined}
              className="hidden md:inline-flex h-11 px-5 rounded-full bg-accent text-on-accent text-sm font-medium hover:opacity-90"
            >
              Set my allergens
            </Link>
            )}
          </div>
        </div>
      </header>
      {!minimal && <BottomNav />}
    </>
  );
};

export default Header;
