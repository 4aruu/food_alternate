import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import Icon from '../AppIcon';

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
  return (
    <nav
      aria-label="Main"
      className="md:hidden fixed inset-x-3 bottom-0 z-40 pb-notch"
    >
      <ul className="float-panel shadow-float rounded-[28px] grid grid-cols-5 p-1.5">
        {PRIMARY_NAV.map((item) => {
          const active = pathname === item.path;
          return (
            <li key={item.path}>
              <Link
                to={item.path}
                aria-current={active ? 'page' : undefined}
                className={`w-full h-14 flex-col gap-0.5 rounded-[22px] text-xs font-medium ${
                  active
                    ? 'text-accent dark:bg-accent dark:text-on-accent'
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
