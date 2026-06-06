import { motion } from 'motion/react';

export default function About() {
  return (
    <section id="heritage" className="py-24 md:py-40 bg-black relative overflow-hidden">
      {/* Decorative vertical line */}
      <div className="absolute left-1/2 top-0 bottom-0 w-[1px] bg-gradient-to-b from-transparent via-gold/20 to-transparent hidden lg:block" />

      <div className="container mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
        {/* Left Side: Images Grid */}
        <div className="relative order-2 lg:order-1">
          <div className="grid grid-cols-2 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="mt-12"
            >
              <img
                src="https://res.cloudinary.com/dpxoxrnrd/image/upload/v1779022744/cld-sample-4.png"
                alt="Brand Heritage"
                className="rounded-2xl w-full h-[300px] object-cover border border-white/5"
                referrerPolicy="no-referrer"
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: -50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <img
                src="https://res.cloudinary.com/dpxoxrnrd/image/upload/v1779014407/cld-sample-5.png"
                alt="Fragrance Creation"
                className="rounded-2xl w-full h-[400px] object-cover border border-white/5"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.src = "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&q=80&w=600";
                }}
              />
            </motion.div>
          </div>
          
          {/* Circular Quote Overlay */}
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center"
          >
            <div className="w-40 h-40 md:w-56 md:h-56 glass rounded-full flex flex-col items-center justify-center p-6 text-center border-gold/20 relative">
              <span className="text-[10px] uppercase tracking-widest text-gold mb-2">Est. 1924</span>
              <p className="text-xs md:text-sm italic font-display leading-relaxed">
                "Fragrance is the poetry of memory."
              </p>
              
              {/* Outer spinning ring */}
              <motion.div
                className="absolute inset-0 border border-dashed border-gold/40 rounded-full"
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              />
            </div>
          </motion.div>
        </div>

        {/* Right Side: Text Content */}
        <div className="order-1 lg:order-2">
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-gold uppercase tracking-[1em] text-[10px] font-extrabold mb-8">
              Our Heritage
            </h2>
            <h3 className="text-6xl md:text-8xl font-display italic mb-12 leading-[0.9] capitalize tracking-tighter">
              tasha <br />
              <span className="gold-text-gradient">luxury perfume</span>
            </h3>
            
            <div className="space-y-6 text-white/60 font-light leading-relaxed max-w-xl">
              <p>
                Founded in the heart of Grasse, Tasha luxury perfume haus has been crafting olfactory masterpieces for over a century. Our philosophy is simple: to capture the ephemeral beauty of nature and refine it into an experience of regal sophistication.
              </p>
              <p>
                Every drop tells a story of rare spices imported from the Silk Road, hand-picked petals at dawn, and secret aging processes passed down through three generations of master perfumers.
              </p>
            </div>
            
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.6 }}
              className="mt-12 flex space-x-12 items-center"
            >
              <div>
                <p className="text-3xl font-heading gold-text-gradient">100+</p>
                <p className="text-[8px] uppercase tracking-widest text-white/40">Global Boutiques</p>
              </div>
              <div className="w-[1px] h-10 bg-white/10" />
              <div>
                <p className="text-3xl font-heading gold-text-gradient">10k</p>
                <p className="text-[8px] uppercase tracking-widest text-white/40">Royal Clients</p>
              </div>
              <div className="w-[1px] h-10 bg-white/10" />
              <div>
                <p className="text-3xl font-heading gold-text-gradient">Grands</p>
                <p className="text-[8px] uppercase tracking-widest text-white/40">Cru Ingredients</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
