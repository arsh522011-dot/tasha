import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Star } from 'lucide-react';
import { Product } from '../constants';
import { useCart } from '../CartContext';
import { subscribeProducts } from '../lib/productsService';

export default function Collection() {
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    const unsub = subscribeProducts((loadedProducts) => {
      setProducts(loadedProducts);
    });
    return unsub;
  }, []);
  return (
    <section id="collection" className="py-24 md:py-32 bg-black relative overflow-hidden">
      {/* Background Accent */}
      <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-gold/5 blur-[120px] rounded-full" />
      
      <div className="container mx-auto px-6 relative z-10">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 md:mb-24 px-4 overflow-hidden">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-gold uppercase tracking-[1em] text-[10px] font-extrabold mb-4">
              Featured Selection
            </h2>
            <h3 className="text-5xl md:text-7xl font-display italic tracking-tight">
              Iconic <span className="gold-text-gradient">Creations</span>
            </h3>
          </motion.div>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-white/50 max-w-sm mt-6 md:mt-0 text-sm italic"
          >
            Discover the soul of luxury with signature fragrances by Tasha Luxury Perfume — crafted from rare botanicals, rich oud, and timeless imported oils for those who leave a lasting impression.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {products.map((product, idx) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: idx * 0.05 }}
              whileHover={{ y: -8, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className="group cursor-pointer"
            >
              <div 
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  addToCart(product);
                  navigate('/cart');
                }}
                className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-white/5 border border-white/5 group-hover:border-gold/30 transition-colors duration-500 cursor-pointer"
              >
                {/* Product Image */}
                <div className="block w-full h-full bg-neutral-950">
                  <motion.img
                    src={product.image || 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&q=80&w=800'}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      // Fallback if the specific user link fails to fetch
                      (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&q=80&w=800';
                    }}
                  />
                </div>
                
                {/* Subtle Hover Mask */}
                <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                {/* Tags */}
                <div className="absolute top-4 left-4 z-10">
                  <span className="px-3 py-1 bg-black/60 backdrop-blur-md border border-white/10 text-[8px] uppercase tracking-widest rounded-full">
                    {product.category}
                  </span>
                </div>
              </div>

              <div className="mt-6 text-center lg:text-left">
                <Link to={`/product/${product.id}`} className="block group/text">
                  <div className="flex items-center justify-center lg:justify-start space-x-1 mb-2">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={10}
                        className={i < Math.floor(product.rating) ? 'fill-gold text-gold' : 'text-white/20'}
                      />
                    ))}
                    <span className="text-[10px] text-white/40 ml-2">({product.rating})</span>
                  </div>
                  <h4 className="text-xl font-heading mb-1 group-hover/text:text-gold transition-colors">
                    {product.name}
                  </h4>
                </Link>
                <p className="text-white/40 text-xs mb-4 uppercase tracking-widest">
                  Parfum / 50ml
                </p>
                <div className="flex items-center justify-center lg:justify-start space-x-4">
                  <span className="text-lg font-light gold-text-gradient">{product.price}</span>
                  <div className="h-[1px] w-8 bg-white/10 group-hover:w-16 group-hover:bg-gold/30 transition-all duration-500" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
