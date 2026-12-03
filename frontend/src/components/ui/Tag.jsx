import React from 'react';

// A small fact label: green in light, lime on dark green in dark. Only for
// facts the data holds (a category, a recorded allergen state), never for
// judgments such as "healthy" or "smart swap".
const Tag = ({ children, className = '' }) => (
  <span className={`inline-flex items-center h-6 px-2.5 rounded-full bg-tag text-tag-ink text-xs font-medium whitespace-nowrap ${className}`}>
    {children}
  </span>
);

export default Tag;
