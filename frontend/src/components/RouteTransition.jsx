import React, { useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

// Replays the page-enter animation (styles/index.css, .route-enter) each time
// the address changes, without remounting the page. Runs before paint, so the
// new page never flashes in unanimated. Filters in the query string do not
// count as a new page.
const RouteTransition = ({ children }) => {
  const { pathname } = useLocation();
  const ref = useRef(null);
  const first = useRef(true);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (first.current) {
      first.current = false;
      return;
    }
    el.classList.remove('route-enter');
    void el.offsetWidth; // restart the animation
    el.classList.add('route-enter');
  }, [pathname]);

  return <div ref={ref} className="route-enter">{children}</div>;
};

export default RouteTransition;
