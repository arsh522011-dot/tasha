import { motion } from 'motion/react';
import { Mail } from 'lucide-react';

export default function Newsletter() {
  return (
    <section id="newsletter" className="py-20 bg-black relative">
      <div className="container mx-auto px-6">
        <motion.div
           initial={{ opacity: 0, y: 30 }}
           whileInView={{ opacity: 1, y: 0 }}
           viewport={{ once: true }}
           className="max-w-4xl mx-auto glass p-10 md:p-16 rounded-[40px] text-center border-white/5 relative overflow-hidden"
        >
          {/* Background Highlight */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-1 bg-gold rounded-full blur-[2px]" />
          
          <h3 className="text-3xl md:text-5xl font-display italic mb-6">
            Join the <span className="gold-text-gradient">Circle of Scent</span>
          </h3>
          <p className="text-white/50 text-sm md:text-base max-w-xl mx-auto mb-10 leading-relaxed font-light">
            Subscribe to receive exclusive invitations to new collection launches, private sniffing sessions, and bespoke fragrance news.
          </p>

          <form className="max-w-md mx-auto flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <input
                type="email"
                placeholder="Your email address"
                className="w-full bg-black/40 border border-white/10 rounded-full px-6 py-4 outline-none focus:border-gold/50 transition-all text-sm placeholder:text-white/20"
              />
              <Mail size={18} className="absolute right-6 top-1/2 -translate-y-1/2 text-gold/40" />
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-gold text-black font-bold uppercase tracking-[0.2em] text-[10px] px-8 py-4 rounded-full shadow-lg"
            >
              Discover
            </motion.button>
          </form>
          
          <p className="text-[10px] text-white/30 uppercase tracking-widest mt-8">
            Experience the pinnacle of olfactory art.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
