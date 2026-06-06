import React from 'react';
import { motion } from 'motion/react';

interface PageTransitionProps {
  children: React.ReactNode;
}

export default function PageTransition({ children }: PageTransitionProps) {
  return (
    <div className="relative w-full">
      {/* Luxury Cinematic Slide In/Out Gold Accent Line */}
      <motion.div
        initial={{ scaleX: 0, transformOrigin: 'left' }}
        animate={{ scaleX: [0, 1, 0], transformOrigin: ['left', 'left', 'right'] }}
        transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
        className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-gold to-transparent z-[99] pointer-events-none"
      />

      {/* Subtle luxury brand dark curtain flash */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.4, 0] }}
        transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
        className="fixed inset-0 bg-gold/[0.02] mix-blend-color-dodge z-[98] pointer-events-none"
      />

      {/* Sensory Content Scale & Reveal */}
      <motion.div
        initial={{ opacity: 0, y: 15, scale: 0.98, filter: 'blur(10px)' }}
        animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
        exit={{ opacity: 0, y: -15, scale: 0.98, filter: 'blur(8px)' }}
        transition={{ 
          duration: 0.7, 
          ease: [0.16, 1, 0.3, 1], // Custom sophisticated easeOutExpo
          filter: { duration: 0.8 } 
        }}
        className="w-full"
      >
        {children}
      </motion.div>
    </div>
  );
}
