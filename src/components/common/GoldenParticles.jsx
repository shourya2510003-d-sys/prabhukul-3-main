import React from 'react';

/**
 * High-performance lightweight ambient golden spice dust & shimmer particles
 * Runs purely on CSS animations for 60fps with zero JavaScript overhead
 */
export default function GoldenParticles({ count = 18 }) {
  // Pre-generate deterministic particle coordinates so no layout shift or SSR mismatch
  const particles = Array.from({ length: count }, (_, i) => ({
    id: i,
    left: `${(i * 17 + 7) % 96}%`,
    top: `${(i * 23 + 11) % 92}%`,
    size: 2 + (i % 3) * 1.5,
    delay: (i * 0.4) % 4,
    duration: 3.5 + (i % 3) * 1.5,
    opacity: 0.25 + (i % 4) * 0.15
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-10 select-none">
      {particles.map((p) => (
        <span
          key={p.id}
          className="absolute rounded-full bg-gradient-to-tr from-[#E6B747] via-[#FCE49E] to-transparent shadow-[0_0_8px_rgba(230,183,71,0.6)] animate-pulse"
          style={{
            left: p.left,
            top: p.top,
            width: `${p.size}px`,
            height: `${p.size}px`,
            opacity: p.opacity,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            transform: `translate3d(0, 0, 0)`,
          }}
        />
      ))}
    </div>
  );
}
