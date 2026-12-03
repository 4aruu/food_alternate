import React, { useSyncExternalStore } from 'react';
import Icon from './AppIcon';
import { getSaved, getServerSaved, subscribeSaved, toggleSaved } from '../utils/saved';

// Heart toggle for one dish. Round panel so it reads on any photo.
const SaveButton = ({ food, className = '', size = 'md' }) => {
  const saved = useSyncExternalStore(subscribeSaved, getSaved, getServerSaved);
  const isSaved = saved.includes(food.id);
  const box = size === 'lg' ? 'w-11 h-11' : 'w-10 h-10 min-h-0';
  return (
    <button
      type="button"
      aria-pressed={isSaved}
      aria-label={`Save ${food.name}`}
      onClick={(e) => {
        e.stopPropagation();
        toggleSaved(food.id);
      }}
      className={`${box} rounded-full float-panel text-ink hover:text-accent aria-pressed:text-accent ${className}`}
    >
      <Icon name="Heart" size={size === 'lg' ? 20 : 18} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
    </button>
  );
};

export default SaveButton;
