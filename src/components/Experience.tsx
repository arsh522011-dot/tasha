import { motion } from 'motion/react';
import { Clock, ShieldCheck, Package, Droplets } from 'lucide-react';

const FEATURES = [
  {
    icon: <Clock className="w-8 h-8" />,
    title: 'Eternal sillage',
    description: 'Our proprietary concentrated formulas ensure a scent that lingers for over 24 hours.'
  },
  {
    icon: <Droplets className="w-8 h-8" />,
    title: 'Rare Essence',
    description: 'We source the rarest botanicals from forbidden gardens and remote islands.'
  },
  {
    icon: <Package className="w-8 h-8" />,
    title: 'Royal Packaging',
    description: 'Each flacon is draped in premium velvet and finished with a 24k gold leaf seal.'
  },
  {
    icon: <ShieldCheck className="w-8 h-8" />,
    title: 'Artisanal Purity',
    description: 'Certified organic base spirits and cruelty-free extraction methods reserved for the elite.'
  }
];

export default function Experience() {
  return (
    <section id="experience" className="py-24 bg-black relative">
      <div className="container mx-auto px-6">
        <div className="text-center max-w-3xl mx-auto mb-20">
          <motion.h4
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-gold uppercase tracking-[0.5em] text-[10px] font-bold mb-4"
          >
            The Luxury Experience
          </motion.h4>
          <motion.h3
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-6xl font-display italic"
          >
            Crafted Beyond <span className="gold-text-gradient">Perfection</span>
          </motion.h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {FEATURES.map((feature, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              whileHover={{ y: -10 }}
              className="p-8 glass-dark rounded-2xl border-white/5 hover:border-gold/30 transition-all duration-500 group"
            >
              <div className="text-gold mb-6 group-hover:scale-110 transition-transform duration-500">
                {feature.icon}
              </div>
              <h5 className="text-xl font-heading mb-4 text-white/90 group-hover:text-gold transition-colors">
                {feature.title}
              </h5>
              <p className="text-white/50 text-sm leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Decorative Blur */}
      <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-gold/5 opacity-30 pointer-events-none" />
    </section>
  );
}
