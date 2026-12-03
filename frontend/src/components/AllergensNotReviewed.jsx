import React from 'react';

// Shown where a food's allergen data is unverified. Deliberately neutral:
// dashed border, no fill colour, no tick, no green or lime, nothing that reads
// as clear.
const AllergensNotReviewed = ({ className = '' }) => (
  <span
    className={`inline-flex items-center h-6 px-2.5 rounded-full border border-dashed border-ink-3 text-xs font-medium text-ink-2 whitespace-nowrap ${className}`}
  >
    Allergens not reviewed
  </span>
);

export default AllergensNotReviewed;
