import React from 'react';

/**
 * FoodCardSkeleton — static loading placeholder shaped like a FoodCard
 * (photo area, then two text lines). No shimmer.
 */
const FoodCardSkeleton = () => (
  <div aria-hidden="true" className="rounded-card overflow-hidden border border-line bg-surface shadow-card">
    <div className="aspect-[4/3] bg-sand" />
    <div className="p-3 sm:p-4 space-y-2">
      <div className="w-3/4 h-4 bg-sand rounded" />
      <div className="w-1/2 h-3.5 bg-sand rounded" />
    </div>
  </div>
);

/**
 * FoodGridSkeleton — renders a grid of skeleton cards, laid out like the
 * Explore grid.
 * Props:
 *   count – number of skeleton cards to show (default 6)
 */
const FoodGridSkeleton = ({ count = 6 }) => (
  <div role="status" aria-label="Loading dishes" className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
    {[...Array(count)].map((_, i) => (
      <FoodCardSkeleton key={i} />
    ))}
  </div>
);

export { FoodCardSkeleton, FoodGridSkeleton };
export default FoodGridSkeleton;
