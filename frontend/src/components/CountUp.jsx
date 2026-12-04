import React, { useEffect, useRef, useState } from 'react';
import { countUpValue, prefersReducedMotion } from '../utils/motion';

// Counts up to `end` once it scrolls into view. Screen readers get the final
// number only; with reduced motion everyone does.
const CountUp = ({ end, duration = 1200, className = '' }) => {
  const ref = useRef(null);
  const [value, setValue] = useState(() => (prefersReducedMotion() ? end : 0));

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      setValue(end);
      return undefined;
    }
    let frame;
    const run = () => {
      const start = performance.now();
      const tick = (now) => {
        const next = countUpValue(end, now - start, duration);
        setValue(next);
        if (next < end) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect();
        run();
      }
    }, { threshold: 0.4 });
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [end, duration]);

  return (
    <span ref={ref} className={className}>
      <span aria-hidden="true">{value.toLocaleString()}</span>
      <span className="sr-only">{end.toLocaleString()}</span>
    </span>
  );
};

export default CountUp;
