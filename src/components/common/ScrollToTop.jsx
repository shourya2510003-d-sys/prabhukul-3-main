import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * ScrollToTop scrolls the window to the top on every route transition.
 * Synchronized with Lenis smooth momentum scroll.
 */
export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (window.lenis) {
      window.lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: 'instant'
      });
    }
  }, [pathname]);

  return null;
}
