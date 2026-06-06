import { useState } from 'react';
import { motion } from 'motion/react';

export default function LoadingScreen() {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black"
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ duration: 1, delay: 2.5, ease: 'easeInOut' }}
      onAnimationComplete={(definition) => {
        // @ts-ignore
        if (definition.opacity === 0 || !definition.opacity) {
          document.body.style.overflow = 'auto';
          setIsVisible(false);
        }
      }}
      style={{ overflow: 'hidden' }}
    >
      {/* Top Left decorative text */}
      <div className="absolute top-8 left-8">
        <span className="text-[8px] uppercase tracking-[0.5em] text-white/20">left top</span>
      </div>

      <div className="relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="text-center"
        >
          <h1 className="text-4xl md:text-6xl font-display italic tracking-[0.2em] gold-text-gradient uppercase mb-2">
            Tasha
          </h1>
          <p className="text-xs md:text-sm tracking-[0.5em] text-white/40 uppercase">
            luxury perfume
          </p>
        </motion.div>
        
        <motion.div
          className="absolute -inset-10 border border-gold/20 rounded-full"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1.2, opacity: 0 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
        />
        
        <div className="mt-12 flex justify-center">
          <div className="w-48 h-[1px] bg-white/10 relative overflow-hidden">
            <motion.div
              className="absolute inset-0 gold-gradient"
              initial={{ x: '-100%' }}
              animate={{ x: '100%' }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
