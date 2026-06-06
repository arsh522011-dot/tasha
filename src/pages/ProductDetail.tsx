import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Star, ShoppingBag, ArrowLeft, ShieldCheck, Truck, RefreshCw } from 'lucide-react';
import { useCart } from '../CartContext';
import { useState, useEffect } from 'react';
import { Product } from '../constants';
import { subscribeProducts } from '../lib/productsService';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = subscribeProducts((loadedProducts) => {
      setProducts(loadedProducts);
      setLoading(false);
    });
    return unsub;
  }, []);

  const product = products.find((p) => p.id === id);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-12 h-12 border-2 border-gold border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-white">
        <div className="text-center">
          <h2 className="text-3xl font-display italic mb-4">Fragrance Collection</h2>
          <p className="text-white/50 mb-8 tracking-widest uppercase text-xs">Frangrance not found in our archives.</p>
          <button onClick={() => navigate('/')} className="text-gold uppercase tracking-widest text-[10px] font-bold">Return to Collection</button>
        </div>
      </div>
    );
  }

  const handleAddToCart = () => {
    for(let i = 0; i < quantity; i++) {
        addToCart(product);
    }
    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
    }, 2000);
  };

  const handleBuyNow = () => {
    for(let i = 0; i < quantity; i++) {
        addToCart(product);
    }
    navigate('/checkout');
  };

  return (
    <div className="min-h-screen bg-black pt-32 pb-24 px-6 md:px-12 relative">
      <button 
        onClick={() => navigate(-1)}
        className="fixed top-32 left-8 md:left-12 z-30 text-white/50 hover:text-gold transition-colors flex items-center uppercase tracking-widest text-[10px] bg-black/50 backdrop-blur-md p-4 rounded-full"
      >
        <ArrowLeft size={16} className="mr-2" />
        Back
      </button>

      <div className="container mx-auto max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 md:gap-24 items-center">
          {/* Image Section */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.96, filter: 'blur(15px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative"
          >
            <div className="absolute -inset-4 bg-gold/5 blur-3xl rounded-full" />
            <div className="relative aspect-[4/5] rounded-sm overflow-hidden border border-white/5 shadow-2xl">
              <img 
                src={product.image || 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&q=80&w=800'} 
                alt={product.name}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&q=80&w=800';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            </div>
            
            {/* Badges */}
            <div className="absolute bottom-8 left-8 flex gap-4">
              <div className="bg-black/60 backdrop-blur-md border border-white/10 px-4 py-2 rounded-full flex items-center">
                <Star size={12} className="text-gold fill-gold mr-2" />
                <span className="text-[10px] text-white font-bold">{product.rating} / 5.0</span>
              </div>
              <div className="bg-black/60 backdrop-blur-md border border-white/10 px-4 py-2 rounded-full">
                <span className="text-[10px] text-white/80 tracking-widest uppercase">{product.category}</span>
              </div>
            </div>
          </motion.div>

          {/* Info Section */}
          <div className="flex flex-col">
            {/* Category */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            >
              <h2 className="text-gold uppercase tracking-[1em] text-[10px] font-bold mb-4">
                Pure Essence
              </h2>
            </motion.div>

            {/* Title */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
            >
              <h1 className="text-5xl md:text-7xl font-display italic mb-6 gold-text-gradient">
                {product.name}
              </h1>
            </motion.div>
            
            {/* Description */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <p className="text-white/60 font-light leading-relaxed mb-10 text-lg max-w-lg">
                {product.description}
                <br /><br />
                Experience a scent that transcends time. Our master blenders have captured lightning in a bottle, using only the rarest botanicals harvested during the lunar peak. High-end, long-lasting, and unapologetically royal.
              </p>
            </motion.div>

            {/* Price */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="text-4xl font-display text-white mb-10">
                {product.price} <span className="text-xs uppercase tracking-widest text-white/30 font-sans italic ml-4">Limited Release</span>
              </div>
            </motion.div>

            {/* Actions Form */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col space-y-4"
            >
              <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
                {/* Quantity Selector */}
                <div className="flex items-center justify-between border border-white/10 rounded-sm overflow-hidden h-14 px-4 sm:w-36 shrink-0 bg-neutral-900/40">
                  <button 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="text-white/50 hover:text-white transition-colors text-lg font-light w-8 h-full"
                    id="qty-minus-btn"
                  >
                    -
                  </button>
                  <span className="text-white font-mono font-bold" id="qty-val">{quantity}</span>
                  <button 
                    onClick={() => setQuantity(quantity + 1)}
                    className="text-white/50 hover:text-white transition-colors text-lg font-light w-8 h-full"
                    id="qty-plus-btn"
                  >
                    +
                  </button>
                </div>

                {/* Add To Cart */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAddToCart}
                  id="add-to-cart-btn"
                  className={`flex-1 h-14 font-extrabold uppercase tracking-[0.25em] text-[11px] rounded-sm flex items-center justify-center transition-all duration-300 ${
                    isAdded 
                      ? 'bg-emerald-600 text-white border border-emerald-600' 
                      : 'bg-transparent border border-white/20 text-white hover:border-gold hover:text-gold'
                  }`}
                >
                  <ShoppingBag size={16} className="mr-2.5" />
                  {isAdded ? 'Added to Bag ✔' : 'Add to Cart'}
                </motion.button>
              </div>

              {/* Buy Now Button */}
              <motion.button
                whileHover={{ 
                  scale: 1.02,
                  boxShadow: "0 0 25px rgba(212, 175, 55, 0.2)"
                }}
                whileTap={{ scale: 0.98 }}
                onClick={handleBuyNow}
                id="buy-now-btn"
                className="w-full h-14 bg-gold text-black font-extrabold uppercase tracking-[0.25em] text-[11px] rounded-sm flex items-center justify-center transition-all"
              >
                Instant Buy Now
              </motion.button>

              {/* Guarantees */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-10 border-t border-white/5">
                <div className="flex items-center space-x-3 group">
                  <ShieldCheck size={20} className="text-gold" />
                  <span className="text-[9px] uppercase tracking-widest text-white/40 font-bold group-hover:text-white transition-colors">Authentic</span>
                </div>
                <div className="flex items-center space-x-3 group">
                  <Truck size={20} className="text-gold" />
                  <span className="text-[9px] uppercase tracking-widest text-white/40 font-bold group-hover:text-white transition-colors">Global Delivery</span>
                </div>
                <div className="flex items-center space-x-3 group">
                  <RefreshCw size={20} className="text-gold" />
                  <span className="text-[9px] uppercase tracking-widest text-white/40 font-bold group-hover:text-white transition-colors">Care Policy</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="mt-32">
            <h3 className="text-2xl font-display italic text-white mb-12 border-b border-white/5 pb-4">The Royal Opinions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="bg-white/5 p-8 rounded-sm border border-white/5 hover:border-gold/20 transition-all">
                        <div className="flex mb-4">
                            {[...Array(5)].map((_, j) => (
                                <Star key={j} size={14} className="text-gold fill-gold mr-1" />
                            ))}
                        </div>
                        <p className="text-white/60 font-light italic mb-6 leading-relaxed">
                            "A scent that defines true class. I wear it for every gala and it never fails to command the room."
                        </p>
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-gold/20" />
                            <div>
                                <h4 className="text-white font-bold text-xs uppercase tracking-widest">James Sterling</h4>
                                <p className="text-white/30 text-[10px] uppercase tracking-widest">Verified Collector</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
}
