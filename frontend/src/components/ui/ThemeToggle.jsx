import React, { useSyncExternalStore } from 'react';
import Icon from '../AppIcon';
import { getChoice, nextChoice, setChoice, subscribeChoice } from '../../utils/theme';

const LABELS = { system: 'System', light: 'Light', dark: 'Dark' };
const ICONS = { system: 'SunMoon', light: 'Sun', dark: 'Moon' };

// One button cycling System → Light → Dark. The label says the current
// setting and what a press does.
const ThemeToggle = ({ className = '' }) => {
  const choice = useSyncExternalStore(subscribeChoice, getChoice, () => 'system');
  const next = nextChoice(choice);
  return (
    <button
      type="button"
      onClick={() => setChoice(next)}
      aria-label={`Theme: ${LABELS[choice]}. Switch to ${LABELS[next]}.`}
      title={`Theme: ${LABELS[choice]}`}
      className={`w-11 h-11 rounded-full border border-line bg-surface text-ink hover:border-line-2 ${className}`}
    >
      <Icon name={ICONS[choice]} size={20} aria-hidden="true" />
    </button>
  );
};

export default ThemeToggle;
