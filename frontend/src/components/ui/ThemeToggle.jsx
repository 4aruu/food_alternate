import React, { useRef, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import Icon from '../AppIcon';
import {
  SWITCH_ORDER,
  getChoice,
  resolveTheme,
  setChoice,
  subscribeChoice,
  switchDirection,
  wipeClipPath,
} from '../../utils/theme';
import { prefersReducedMotion } from '../../utils/motion';

const LABELS = { system: 'Match device', light: 'Light', dark: 'Dark' };
const ICONS = { system: 'SunMoon', light: 'Sun', dark: 'Moon' };

const WIPE_MS = 600;
const FADE_MS = 450;

const deviceIsDark = () =>
  typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-color-scheme: dark)').matches);

// Apply a choice with motion: the thumb slides, and when the page actually
// changes colour the new theme wipes across in the same direction. Browsers
// without view transitions fade the colours instead; reduced motion switches
// at once.
const applyChoice = (from, to) => {
  const commit = () => flushSync(() => setChoice(to));
  const dark = deviceIsDark();
  if (resolveTheme(from, dark) === resolveTheme(to, dark) || prefersReducedMotion()) {
    commit();
    return;
  }
  if (typeof document.startViewTransition === 'function') {
    const transition = document.startViewTransition(commit);
    transition.ready
      .then(() => {
        document.documentElement.animate(
          { clipPath: wipeClipPath(switchDirection(from, to)) },
          { duration: WIPE_MS, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' },
        );
      })
      .catch(() => {});
    return;
  }
  const root = document.documentElement;
  root.classList.add('theme-fade');
  commit();
  window.setTimeout(() => root.classList.remove('theme-fade'), FADE_MS);
};

// A three-way switch: sun, follow the device, moon. The thumb slides to the
// chosen position. Keyboard: arrow keys move the choice, as in any radio group.
const ThemeToggle = ({ className = '' }) => {
  const choice = useSyncExternalStore(subscribeChoice, getChoice, () => 'system');
  const buttons = useRef([]);
  const index = Math.max(0, SWITCH_ORDER.indexOf(choice));

  const choose = (next) => {
    if (next !== choice) applyChoice(choice, next);
  };

  const onKeyDown = (event) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const nextIndex = (index + step + SWITCH_ORDER.length) % SWITCH_ORDER.length;
    choose(SWITCH_ORDER[nextIndex]);
    buttons.current[nextIndex]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label="Theme"
      onKeyDown={onKeyDown}
      className={`relative flex-none flex p-0.5 rounded-full border border-line bg-surface ${className}`}
    >
      <span
        aria-hidden="true"
        className="theme-thumb absolute top-0.5 left-0.5 w-11 h-11 rounded-full bg-accent shadow-card"
        style={{ transform: `translateX(${index * 100}%)` }}
      />
      {SWITCH_ORDER.map((option, i) => {
        const checked = option === choice;
        return (
          <button
            key={option}
            ref={(el) => { buttons.current[i] = el; }}
            type="button"
            role="radio"
            aria-checked={checked}
            aria-label={LABELS[option]}
            title={LABELS[option]}
            tabIndex={checked ? 0 : -1}
            onClick={() => choose(option)}
            className={`relative w-11 h-11 rounded-full transition-colors duration-300 motion-reduce:transition-none ${
              checked ? 'text-on-accent' : 'text-ink-3 hover:text-ink'
            }`}
          >
            <Icon name={ICONS[option]} size={18} aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
};

export default ThemeToggle;
