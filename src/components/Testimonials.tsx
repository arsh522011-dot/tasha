import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { TESTIMONIALS } from '../constants';

export default function Testimonials() {
  const [current, setCurrent] = useState(0);

  const next = () => setCurrent((current + 1) % TESTIMONIALS.length);
  const prev = () => setCurrent((current - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);

  return (
    <section id="testimonials" className="py-24 md:py-32 bg-black relative overflow-hidden">
      {/* Background Texture */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none select-none">
        <p className="text-[200px] font-display italic whitespace-nowrap rotate-12">
          TASHA TASHA TASHA TASHA
        </p>
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-gold uppercase tracking-[0.5em] text-[10px] font-bold mb-4">
            Voice of Elegance
          </h2>
          <h3 className="text-4xl md:text-6xl font-display italic">
            Guest <span className="gold-text-gradient">Reflections</span>
          </h3>
        </div>

        <div className="max-w-5xl mx-auto relative px-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.8 }}
              className="glass-dark p-8 md:p-16 rounded-[40px] border-white/5 relative"
            >
              <Quote className="absolute top-10 right-10 text-gold/20 w-16 h-16" />
              
              <div className="flex flex-col md:flex-row items-center gap-10">
                <div className="relative">
                  <div className="w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden border-2 border-gold/30 p-1">
                    <img
                      src={TESTIMONIALS[current].image}
                      alt={TESTIMONIALS[current].name}
                      className="w-full h-full object-cover rounded-full"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="absolute -bottom-2 -right-2 bg-gold text-black px-2 py-1 text-[8px] uppercase font-bold tracking-widest rounded-md">
                    Verified
                  </div>
                </div>

                <div className="flex-1 text-center md:text-left">
                  <p className="text-xl md:text-2xl font-light italic text-white/80 leading-relaxed mb-8">
                    "{TESTIMONIALS[current].text}"
                  </p>
                  <div>
                    <h5 className="text-xl font-heading gold-text-gradient">
                      {TESTIMONIALS[current].name}
                    </h5>
                    <p className="text-white/40 uppercase tracking-[0.2em] text-[10px] mt-1">
                      {TESTIMONIALS[current].role}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Controls */}
          <div className="flex justify-center mt-12 gap-6">
            <button
              onClick={prev}
              className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center hover:bg-gold hover:text-black transition-all duration-300"
            >
              <ChevronLeft size={20} />
            </button>
            <div className="flex items-center space-x-3">
              {TESTIMONIALS.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-1 rounded-full transition-all duration-500 ${
                    current === idx ? 'w-8 bg-gold' : 'w-2 bg-white/20'
                  }`}
                />
              ))}
            </div>
            <button
              onClick={next}
              className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center hover:bg-gold hover:text-black transition-all duration-300"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
