import confetti from 'canvas-confetti';

/**
 * Triggers a royal Indian Diwali cracker fireworks and party popper burst.
 */
export function fireDiwaliCrackers() {
  const count = 250;
  const defaults = {
    origin: { y: 0.7 },
    zIndex: 9999
  };

  function fire(particleRatio, opts) {
    confetti({
      ...defaults,
      ...opts,
      particleCount: Math.floor(count * particleRatio)
    });
  }

  // Golden, Maroon, Saffron, Emerald and Bright Sparkler colors
  const diwaliColors = ['#FFD700', '#FFA500', '#8D1B1C', '#E6B747', '#FF4500', '#10B981', '#FFFFFF'];

  // Shot 1: Central Festive Crackers Burst
  fire(0.25, {
    spread: 30,
    startVelocity: 60,
    colors: diwaliColors
  });

  // Shot 2: Wide Sparkling Flares
  fire(0.2, {
    spread: 65,
    colors: diwaliColors
  });

  // Shot 3: Party Popper Confetti Streamers
  fire(0.35, {
    spread: 100,
    decay: 0.91,
    scalar: 1.2,
    colors: diwaliColors
  });

  // Shot 4: High Altitude Rocket Starburst
  fire(0.1, {
    spread: 120,
    startVelocity: 35,
    decay: 0.92,
    scalar: 1.4,
    colors: ['#FFD700', '#E6B747', '#FFFFFF']
  });

  // Shot 5: Left & Right Festive Cannons
  setTimeout(() => {
    confetti({
      particleCount: 80,
      angle: 60,
      spread: 55,
      origin: { x: 0, y: 0.65 },
      colors: diwaliColors,
      zIndex: 9999
    });
    confetti({
      particleCount: 80,
      angle: 120,
      spread: 55,
      origin: { x: 1, y: 0.65 },
      colors: diwaliColors,
      zIndex: 9999
    });
  }, 350);

  // Shot 6: Final golden shower
  setTimeout(() => {
    confetti({
      particleCount: 60,
      angle: 90,
      spread: 120,
      origin: { x: 0.5, y: 0.4 },
      colors: ['#FFD700', '#FFA500', '#FFFFFF', '#E6B747'],
      zIndex: 9999
    });
  }, 750);
}
