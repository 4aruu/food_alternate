import React, { useState } from 'react';
import Icon from './AppIcon';

// A dish photo. Photos are decorative here (the dish name is always next to
// them), so alt is empty. A missing or broken photo becomes a plain tile with
// a utensils mark instead of a broken-image icon.
const DishImage = ({ src, className = '', onClick, eager = false }) => {
  const [failedSrc, setFailedSrc] = useState(null);
  if (!src || failedSrc === src) {
    return (
      <span
        aria-hidden="true"
        onClick={onClick}
        className={`flex items-center justify-center bg-sand text-ink-3 ${className}`}
      >
        <Icon name="UtensilsCrossed" size={28} strokeWidth={1.6} />
      </span>
    );
  }
  return (
    <img
      src={src}
      alt=""
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onClick={onClick}
      onError={() => setFailedSrc(src)}
      className={className}
    />
  );
};

export default DishImage;
