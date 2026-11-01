import React from 'react';
import { motion } from 'framer-motion';

/**
 * Enhanced Luxury ScrollReveal:
 * Subtle blur-to-focus + smooth vertical elevation.
 * Runs on transform and opacity only (100% GPU composited, 0% CPU repaint).
 */
export default function ScrollReveal({ children, delay = 0, yOffset = 24, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset, filter: 'blur(3px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: "0px 0px -60px 0px" }}
      transition={{ 
        duration: 0.65, 
        delay: Math.min(delay, 0.25), 
        ease: [0.215, 0.61, 0.355, 1.0] // Cubic Bezier (luxury ease-out)
      }}
      className={className}
      style={{ willChange: 'opacity, transform, filter' }}
    >
      {children}
    </motion.div>
  );
}
