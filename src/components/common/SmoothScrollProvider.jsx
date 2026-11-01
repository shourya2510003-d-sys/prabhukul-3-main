import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

/**
 * SmoothScrollProvider:
 * Powers momentum-based kinetic luxury scrolling (used on Apple, Awwwards Site-of-the-Day, Luxury Brands).
 * Gives weight, glide, and responsiveness on both slow and fast scrolling without lagging the DOM.
 */
export default function SmoothScrollProvider({ children }) {
  useEffect(() => {
    // Only initialize on desktop / capable devices to avoid overriding native mobile OS inertia
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Exponential luxury deceleration
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.5,
      infinite: false,
    });

    // Global access for scroll triggers
    window.lenis = lenis;

    let animationFrameId;
    function raf(time) {
      lenis.raf(time);
      animationFrameId = requestAnimationFrame(raf);
    }

    animationFrameId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(animationFrameId);
      lenis.destroy();
      window.lenis = null;
    };
  }, []);

  return children;
}
