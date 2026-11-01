import React from 'react';
import { motion } from 'framer-motion';

/**
 * High-Performance Compositor-Only Animation Variants
 * Uses ONLY transform3d and opacity for 100% GPU compositing (0ms CPU layout repaint).
 */
const VARIANTS = {
  // 1. Classic Smooth Rise
  'fade-up': {
    hidden: { opacity: 0, y: 28 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } }
  },
  // 2. Dual-Split Left Reveal (Text)
  'slide-right': {
    hidden: { opacity: 0, x: -32 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }
  },
  // 3. Dual-Split Right Reveal (Image)
  'slide-left': {
    hidden: { opacity: 0, x: 32 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }
  },
  // 4. Luxury Scale Expansion (Banners & Hero)
  'scale-up': {
    hidden: { opacity: 0, scale: 0.94 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } }
  },
  // 5. Authenticity Stamp Pop (Certifications, Badges)
  'stamp-pop': {
    hidden: { opacity: 0, scale: 0.85, rotate: -2 },
    visible: { opacity: 1, scale: 1, rotate: 0, transition: { type: 'spring', stiffness: 280, damping: 20 } }
  }
};

export default function ScrollReveal({ 
  children, 
  variant = 'fade-up', 
  delay = 0, 
  className = '',
  amount = 0.15 
}) {
  const chosenVariant = VARIANTS[variant] || VARIANTS['fade-up'];

  return (
    <motion.div
      variants={chosenVariant}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount }}
      transition={{ delay: Math.min(delay, 0.3) }}
      className={className}
      style={{ willChange: 'transform, opacity' }}
    >
      {children}
    </motion.div>
  );
}
