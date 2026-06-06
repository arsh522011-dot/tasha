import { motion, AnimatePresence } from 'motion/react';
import { useCart } from '../CartContext';
import { Trash2, ShoppingBag, ArrowRight, Minus, Plus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export default function Cart() {
  const { cart, removeFromCart, addToCart, cartTotal } = useCart();
  const navigate = useNavigate();

  // Group items by ID
  const groupedItems = cart.reduce((acc, item) => {
    if (!acc[item.id]) {
        acc[item.id] = { ...item, quantity: 0 };
    }
    acc[item.id].quantity += item.quantity;
    return acc;
  }, {} as Record<string, any>);

  const items = Object.values(groupedItems) as any[];

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center pt-24 px-6">
        <div className="text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-24 h-24 bg-gold/10 rounded-full flex items-center justify-center mx-auto mb-8"
          >
            <ShoppingBag size={40} className="text-gold/50" />
          </motion.div>
          <h2 className="text-4xl font-display italic text-white mb-4">Your Treasury is Empty</h2>
          <p className="text-white/40 uppercase tracking-[0.3em] text-[10px] mb-12">No fragrances have been reserved yet.</p>
          <Link 
            to="/" 
            className="px-12 py-5 bg-gold text-black font-extrabold uppercase tracking-[0.3em] text-[10px] rounded-sm hover:shadow-[0_0_30px_rgba(212,175,55,0.3)] transition-all inline-block"
          >
            Explore Collection
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black pt-32 pb-24 px-6">
      <div className="container mx-auto max-w-6xl">
        <div className="flex items-center justify-between mb-12">
            <h1 className="text-4xl md:text-6xl font-display italic text-white">Your <span className="gold-text-gradient">Cart</span></h1>
            <span className="text-white/30 uppercase tracking-widest text-xs font-bold">{cart.length} reserved item(s)</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
          <div className="lg:col-span-2 space-y-8">
            <AnimatePresence>
              {items.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="flex items-center gap-6 p-6 bg-white/5 border border-white/5 rounded-sm group hover:border-gold/20 transition-all"
                >
                  <div className="w-24 h-32 flex-shrink-0 bg-white/10 overflow-hidden rounded-sm">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-2">
                        <Link to={`/product/${item.id}`}>
                            <h3 className="text-xl font-heading text-white group-hover:text-gold transition-colors">{item.name}</h3>
                        </Link>
                        <button 
                          onClick={() => {
                            // Needs a "remove all of this ID" or just one. removeFromCart usually removes one.
                            removeFromCart(item.id);
                          }}
                          className="text-white/20 hover:text-red-500 transition-colors p-2"
                        >
                          <Trash2 size={18} />
                        </button>
                    </div>
                    <p className="text-white/40 text-[10px] uppercase tracking-widest mb-6">{item.category} / 50ml</p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center border border-white/10 rounded-full h-10">
                        <button 
                          onClick={() => removeFromCart(item.id)}
                          className="px-4 text-white/50 hover:text-white"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="px-2 text-white font-bold text-sm">{item.quantity}</span>
                        <button 
                          onClick={() => addToCart(item)}
                          className="px-4 text-white/50 hover:text-white"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <span className="text-gold font-bold">{item.price}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Summary Card */}
          <div className="lg:col-span-1">
            <div className="bg-white/5 border border-white/5 p-8 rounded-sm sticky top-32">
              <h2 className="text-xl font-display italic text-white mb-8 border-b border-white/5 pb-4">Royal Summary</h2>
              
              <div className="space-y-4 mb-8">
                <div className="flex justify-between text-sm uppercase tracking-widest text-white/40">
                  <span>Subtotal</span>
                  <span className="text-white">₹{cartTotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm uppercase tracking-widest text-white/40">
                  <span>Shipping</span>
                  <span className="text-gold">Complimentary</span>
                </div>
                <div className="flex justify-between text-sm uppercase tracking-widest text-white/40">
                  <span>Tax (Included)</span>
                  <span className="text-white">₹0.00</span>
                </div>
              </div>

              <div className="pt-6 border-t border-white/10 mb-10">
                <div className="flex justify-between items-end">
                  <span className="text-xs uppercase tracking-[0.3em] text-white/30 font-bold mb-1">Total Due</span>
                  <span className="text-4xl font-display text-gold">₹{cartTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <button 
                onClick={() => navigate('/checkout')}
                className="w-full py-5 bg-gold text-black font-extrabold uppercase tracking-[0.3em] text-[11px] rounded-sm flex items-center justify-center gap-3 transition-all hover:shadow-[0_0_40px_rgba(212,175,55,0.4)]"
              >
                Secure Checkout
                <ArrowRight size={16} />
              </button>
              
              <div className="mt-8 flex flex-col items-center gap-4 py-6 border-t border-white/5">
                <p className="text-[9px] uppercase tracking-widest text-white/30 text-center leading-relaxed">
                  Every order is packaged in a signature Tasha luxury box with a complimentary discovery set.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
