import React, { useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Icon from '../AppIcon';
import useSlidingPill from './useSlidingPill';

// Phones only (below md). Fixed to the bottom; body keeps room for it
// (styles/index.css). In the dark theme it floats as a glass bar.
export const PRIMARY_NAV = [
  { label: 'Home', path: '/', icon: 'House' },
  { label: 'Explore', path: '/food-search-results', icon: 'Compass' },
  { label: 'Compare', path: '/food-comparison-tool', icon: 'ArrowLeftRight' },
  { label: 'Saved', path: '/saved', icon: 'Heart' },
  { label: 'Allergens', path: '/user-registration', icon: 'ShieldCheck' },
];

const BottomNav = () => {
  const { pathname } = useLocation();
  const navRef = useRef(null);
  const pillRef = useRef(null);
  useSlidingPill(navRef, pillRef, 'bottom', pathname);
  return (
    <nav
      aria-label="Main"
      className="md:hidden fixed inset-x-3 bottom-0 z-40 pb-notch"
    >
      <ul ref={navRef} className="relative float-panel shadow-float rounded-[28px] grid grid-cols-5 p-1.5">
        {/* One pill that slides to the current page's tab. Inside the list so
            it shares the glass bar's layer; hidden from assistive tech. */}
        <li ref={pillRef} aria-hidden="true" className="nav-pill rounded-[22px] bg-accent/10 dark:bg-accent" />
        {PRIMARY_NAV.map((item) => {
          const active = pathname === item.path;
          return (
            <li key={item.path}>
              <Link
                to={item.path}
                aria-current={active ? 'page' : undefined}
                className={`relative w-full h-14 flex-col gap-0.5 rounded-[22px] text-xs font-medium transition-colors duration-300 motion-reduce:transition-none ${
                  active
                    ? 'text-accent dark:text-on-accent'
                    : 'text-ink-3 hover:text-ink'
                }`}
              >
                <Icon name={item.icon} size={22} strokeWidth={active ? 2.4 : 2} aria-hidden="true" />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default BottomNav;
