import React, { useEffect, useRef } from 'react';

/**
 * Lightweight, GPU-friendly falling snow with organic bottom snow accumulation.
 */
export default function Snowfall() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Snow accumulation heightmap along the bottom edge (every 6px), capped at ~3mm (11px)
    const binSize = 6;
    let bins = Math.ceil(width / binSize) + 1;
    let snowPile = new Float32Array(bins);
    const maxPileHeight = 11; // ~3mm max height, auto-cleans when full

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      bins = Math.ceil(width / binSize) + 1;
      snowPile = new Float32Array(bins);
    };
    window.addEventListener('resize', handleResize);

    const flakeCount = window.innerWidth < 768 ? 35 : 65;
    const flakes = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 2.2 + 1.0,
      speedY: Math.random() * 0.85 + 0.35,
      speedX: (Math.random() - 0.5) * 0.4,
      opacity: Math.random() * 0.55 + 0.35,
      swayPhase: Math.random() * Math.PI * 2,
    }));

    const render = () => {
      if (document.hidden) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      ctx.clearRect(0, 0, width, height);

      // 1. Draw falling snowflakes
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.swayPhase += 0.015;
        f.y += f.speedY;
        f.x += f.speedX + Math.sin(f.swayPhase) * 0.25;

        if (f.x > width + 5) f.x = -5;
        if (f.x < -5) f.x = width + 5;

        const binIdx = Math.min(bins - 1, Math.max(0, Math.floor(f.x / binSize)));
        const groundY = height - snowPile[binIdx];

        if (f.y >= groundY) {
          // Accumulate snow gently in this bin and neighbors
          snowPile[binIdx] = Math.min(maxPileHeight, snowPile[binIdx] + 1.4);
          if (binIdx > 0) snowPile[binIdx - 1] = Math.min(maxPileHeight, snowPile[binIdx - 1] + 0.7);
          if (binIdx < bins - 1) snowPile[binIdx + 1] = Math.min(maxPileHeight, snowPile[binIdx + 1] + 0.7);

          // Once snow reaches 3mm (~11px) across, clean and restart fresh
          if (snowPile[binIdx] >= maxPileHeight) {
            snowPile.fill(0);
          }

          f.y = -5;
          f.x = Math.random() * width;
        }

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`;
        ctx.fill();
      }

      // 2. Draw accumulated snowbank along the bottom edge with icy-blue contrast
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let b = 0; b < bins; b++) {
        const x = b * binSize;
        const y = height - snowPile[b];
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, height);
      ctx.closePath();

      const grad = ctx.createLinearGradient(0, height - maxPileHeight, 0, height);
      grad.addColorStop(0, 'rgba(224, 242, 254, 0.95)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0.98)');
      ctx.fillStyle = grad;
      ctx.fill();

      // Subtle icy-blue top rim so snowbank stands out on white/cream backgrounds
      ctx.beginPath();
      for (let b = 0; b < bins; b++) {
        const x = b * binSize;
        const y = height - snowPile[b];
        if (b === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.75)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <>
      {/* Subtle Frozen Frost Vignette on Top & Bottom Edges */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-5 sm:h-7 pointer-events-none z-[59] bg-gradient-to-b from-[#E0F2FE]/55 via-[#BAE6FD]/20 to-transparent"
      />
      <div
        aria-hidden="true"
        className="fixed bottom-0 left-0 right-0 h-7 sm:h-9 pointer-events-none z-[59] bg-gradient-to-t from-[#E0F2FE]/65 via-[#BAE6FD]/25 to-transparent"
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 w-full h-full pointer-events-none z-[60]"
        style={{ transform: 'translate3d(0,0,0)', willChange: 'transform' }}
      />
    </>
  );
}
