import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

// A new page starts at the top, at once: the page's own enter animation is
// the transition, so the window does not smooth-scroll up behind it.
const ScrollToTop = () => {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    root.style.scrollBehavior = previous;
  }, [pathname]);

  return null;
};

export default ScrollToTop;
