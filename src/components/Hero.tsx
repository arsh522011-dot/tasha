import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const HERO_IMAGES = [
  'https://res.cloudinary.com/dpxoxrnrd/image/upload/v1779222468/cld-sample-2.png',
  'https://res.cloudinary.com/dpxoxrnrd/image/upload/v1779014272/tasha_2_riq03d.png',
  'https://res.cloudinary.com/dpxoxrnrd/image/upload/v1779020329/c81s26zruzr7rhed5tcc.jpg',
  'https://res.cloudinary.com/dpxoxrnrd/image/upload/v1779014221/tasha_5_irulqh.png',
  'https://res.cloudinary.com/dpxoxrnrd/image/upload/v1779022744/cld-sample-4.png',
  'https://res.cloudinary.com/dpxoxrnrd/image/upload/v1779014407/cld-sample-5.png',
];

const HEADLINES = [
  { main: 'Experience the', sub: 'Essence of Luxury', quote: 'A timeless symphony of rare natural botanicals.' },
  { main: 'Crafted for', sub: 'Elegance & Persona', quote: 'The aura of high majesty captured in hand-cut glass.' },
  { main: 'Long-lasting', sub: 'Noble Alchemy', quote: 'Meticulously matured to remain intense from dawn to dusk.' },
  { main: 'Maison Tasha No. V', sub: 'Crimson Saffron', quote: 'Spicy, warm, intoxicating; are you ready for the royal path?' },
  { main: 'Divine Curation', sub: 'Imperial Amber Oud', quote: 'Infused with ancient warm resin and standard-setting musk.' },
  { main: 'The Scent of', sub: 'Royal Splendor', quote: 'Each bottle hand-poured and individually signed by the curator.' },
];

export default function Hero() {
  const [current, setCurrent] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [current]);

  const FALLBACK_IMAGES = [
    'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&q=90&w=1920',
    'https://images.unsplash.com/photo-1547887537-6158d64c35b3?auto=format&fit=crop&q=90&w=1920',
    'https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&q=90&w=1920',
    'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&q=90&w=1920',
    'https://images.unsplash.com/photo-1588405864443-f42849679625?auto=format&fit=crop&q=90&w=1920',
    'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&q=90&w=1920',
  ];

  const scrollToCollection = () => {
    const el = document.getElementById('collection');
    if (el) {
      const rect = el.getBoundingClientRect();
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      const targetY = rect.top + scrollTop - 80; // Offset for fixed navbar
      
      try {
        window.scrollTo({
          top: targetY,
          behavior: 'smooth'
        });
      } catch (e) {
        window.scrollTo(0, targetY);
      }
    } else {
      // Fallback: scroll past the hero section (which is 100vh)
      try {
        window.scrollTo({
          top: window.innerHeight - 80,
          behavior: 'smooth'
        });
      } catch (e) {
        window.scrollTo(0, window.innerHeight - 80);
      }
    }
  };

  return (
    <section className="relative h-screen w-full overflow-hidden bg-black">
      {/* Background Images with Slide Left Carousel */}
      <AnimatePresence initial={false}>
        <motion.div
          key={current}
          initial={{ x: '100%', opacity: 0 }}
          animate={{ x: '0%', opacity: 0.6 }}
          exit={{ x: '-100%', opacity: 0 }}
          transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 z-0"
        >
          <img
            src={HERO_IMAGES[current]}
            onError={(e) => {
              e.currentTarget.src = FALLBACK_IMAGES[current];
            }}
            alt="Maison Luxury Scent"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-transparent to-transparent" />
        </motion.div>
      </AnimatePresence>

      {/* Floating Animated Particles & Smoke Effects */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
        <motion.div
          className="absolute top-1/2 left-1/4 w-[800px] h-[800px] bg-gold/5 rounded-full blur-[150px]"
          animate={{
            x: [-100, 100, -100],
            y: [-50, 50, -50],
            opacity: [0.3, 0.6, 0.3]
          }}
          transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
        />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 mix-blend-overlay" />
      </div>

      {/* Content - Left Bottom Alignment */}
      <div className="relative z-20 h-full container mx-auto px-10 md:px-24 flex flex-col justify-end pb-32">
        <div className="max-w-2xl mb-8">
          <motion.span
            key={`sub-${current}`}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="text-gold uppercase tracking-[0.5em] text-[10px] font-bold mb-3 block"
          >
            Maison Tasha Boutique
          </motion.span>
          
          <motion.h1
            key={`main-${current}`}
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="text-3xl sm:text-4xl md:text-5xl lg:text-5xl font-display font-light text-white leading-[1.25] tracking-tight mb-3 select-none"
          >
            {HEADLINES[current].main}{' '}
            <span className="block italic text-gold font-serif mt-1 font-semibold">
              {HEADLINES[current].sub}
            </span>
          </motion.h1>
          
          <motion.p
            key={`quote-${current}`}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="text-white/50 text-[9px] sm:text-[10px] tracking-[0.3em] font-light mb-8 max-w-md leading-relaxed uppercase"
          >
            {HEADLINES[current].quote}
          </motion.p>

          <motion.div 
            key={`buttons-${current}`}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col sm:flex-row items-start gap-4"
          >
            <motion.button
              whileHover={{ 
                scale: 1.05,
                boxShadow: "0 0 40px rgba(212,175,55,0.25)"
              }}
              whileTap={{ scale: 0.95 }}
              onClick={scrollToCollection}
              className="px-10 py-4 bg-gold text-black font-extrabold uppercase tracking-[0.3em] text-[10px] rounded-sm transition-all flex items-center group relative overflow-hidden"
            >
              <span className="relative z-10 transition-colors group-hover:text-black">Shop Now</span>
              <div className="absolute inset-0 bg-white translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
              <ChevronRight className="relative z-10 ml-2 w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </motion.button>
          </motion.div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
        className="absolute bottom-10 right-10 flex flex-col items-center space-y-4"
      >
        <span className="text-[9px] uppercase tracking-[0.5em] text-white/30 [writing-mode:vertical-lr] font-light">Scroll Explore</span>
        <motion.div 
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-[1px] h-12 bg-gradient-to-b from-gold to-transparent"
        />
      </motion.div>

      {/* Bottom Progress Bars */}
      <div className="absolute bottom-12 left-10 md:left-24 z-30 flex space-x-4">
        {HERO_IMAGES.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrent(idx)}
            className="group py-4 px-2"
          >
            <div className={`h-[2px] transition-all duration-700 relative overflow-hidden ${
              current === idx ? 'w-16 bg-white/20' : 'w-8 bg-white/10 group-hover:w-16'
            }`}>
              {current === idx && (
                <motion.div 
                  initial={{ x: '-100%' }}
                  animate={{ x: '0%' }}
                  transition={{ duration: 6, ease: 'linear' }}
                  className="absolute inset-0 bg-gold"
                />
              )}
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
