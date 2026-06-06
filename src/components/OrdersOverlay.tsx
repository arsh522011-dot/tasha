import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Package, ArrowRight, HelpCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, query, where, onSnapshot, doc } from 'firebase/firestore';

interface OrdersOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function OrdersOverlay({ isOpen, onClose }: OrdersOverlayProps) {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [orderQuery, setOrderQuery] = useState('');
  const [myOrders, setMyOrders] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Listen to Auth State Changes
  useEffect(() => {
    if (!isOpen) return;
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, [isOpen]);

  // Escape key and window body overflow lock
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  // Listen to User Orders in real-time from Firestore & Local Storage
  useEffect(() => {
    if (!isOpen) return;

    setLoadingOrders(true);
    let unsubscribeFirestore = () => {};

    // Retrieve order IDs stored in local browser history
    const localIds: string[] = JSON.parse(localStorage.getItem('tasha_recent_orders') || '[]');

    const fetchOrders = () => {
      // If user is logged in, listen to their email-associated orders
      if (user && user.email) {
        const q = query(
          collection(db, 'orders'),
          where('customerEmail', '==', user.email)
        );
        
        let clientOrders: any[] = [];
        let localOrdersMap: Record<string, any> = {};
        const activeUnsubscribes: (() => void)[] = [];

        const updateCombinedOrders = () => {
          const localOrders = Object.values(localOrdersMap);
          // Filter out local orders which are already found in clientOrders
          const uniqueLocal = localOrders.filter(lo => !clientOrders.some(co => co.orderId === lo.orderId));
          const combined = [...clientOrders, ...uniqueLocal].sort((a, b) => {
            const dateA = a.createdAt?.seconds || 0;
            const dateB = b.createdAt?.seconds || 0;
            return dateB - dateA;
          });
          setMyOrders(combined);
          setLoadingOrders(false);
        };

        const isUnsubscribed = { current: false };

        const unsubEmailQuery = onSnapshot(q, (snapshot) => {
          if (isUnsubscribed.current) return;
          const list: any[] = [];
          snapshot.forEach((docSnap) => {
            list.push({ ...docSnap.data(), id: docSnap.id });
          });
          clientOrders = list;
          updateCombinedOrders();
        }, (err) => {
          console.error("Firestore email listing error:", err);
          setLoadingOrders(false);
        });

        // Resolve individual local IDs (to bypass broad list restriction)
        localIds.slice(0, 10).forEach((lid) => {
          const docRef = doc(db, 'orders', lid);
          const unsubDoc = onSnapshot(docRef, (docSnap) => {
            if (isUnsubscribed.current) return;
            if (docSnap.exists()) {
              localOrdersMap[lid] = { ...docSnap.data(), id: docSnap.id };
            }
            updateCombinedOrders();
          }, (err) => {
            console.error(`Error fetching individual local order ${lid}:`, err);
          });
          activeUnsubscribes.push(unsubDoc);
        });

        unsubscribeFirestore = () => {
          isUnsubscribed.current = true;
          unsubEmailQuery();
          activeUnsubscribes.forEach(unsub => unsub());
        };

      } else if (localIds.length > 0) {
        // Guest user: fetch/listen to each local ID individually to bypass global list restriction
        const activeUnsubscribes: (() => void)[] = [];
        const fetchedOrdersMap: Record<string, any> = {};
        const isUnsubscribed = { current: false };

        setLoadingOrders(true);

        localIds.slice(0, 10).forEach((lid) => {
          const docRef = doc(db, 'orders', lid);
          const unsubDoc = onSnapshot(docRef, (docSnap) => {
            if (isUnsubscribed.current) return;
            if (docSnap.exists()) {
              fetchedOrdersMap[lid] = { ...docSnap.data(), id: docSnap.id };
            }
            const list = Object.values(fetchedOrdersMap).sort((a, b) => {
              const dateA = a.createdAt?.seconds || 0;
              const dateB = b.createdAt?.seconds || 0;
              return dateB - dateA;
            });
            setMyOrders(list);
            setLoadingOrders(false);
          }, (err) => {
            console.error(`Error fetching individual guest order ${lid}:`, err);
          });
          activeUnsubscribes.push(unsubDoc);
        });

        unsubscribeFirestore = () => {
          isUnsubscribed.current = true;
          activeUnsubscribes.forEach(unsub => unsub());
        };
      } else {
        setMyOrders([]);
        setLoadingOrders(false);
      }
    };

    fetchOrders();

    return () => {
      unsubscribeFirestore();
    };
  }, [user, isOpen]);

  const handleTrackQuery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderQuery.trim()) return;
    onClose();
    navigate(`/track/${orderQuery.trim()}`);
    setOrderQuery('');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[100] backdrop-blur-2xl bg-black/95 flex items-center justify-end"
        >
          {/* Backdrop Click Dismiss */}
          <div className="absolute inset-0 z-0 bg-transparent" onClick={onClose} />

          {/* Drawer Wrapper */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 180 }}
            className="relative z-10 w-full max-w-lg h-full bg-[#050505]/98 border-l border-white/5 flex flex-col p-8 sm:p-12 overflow-y-auto shadow-3xl no-scrollbar"
          >
            {/* Close Button Accent */}
            <button
              onClick={onClose}
              className="absolute top-8 right-8 text-white/40 hover:text-gold hover:scale-110 transition-all duration-300 p-2 rounded-full border border-white/5 hover:border-gold/20 cursor-pointer"
              aria-label="Close Order Menu"
            >
              <X size={20} />
            </button>

            {/* Header branding */}
            <div className="mb-10 mt-6 select-none">
              <span className="text-gold uppercase tracking-[0.4em] text-[10px] sm:text-xs font-bold block mb-1">
                Maison Tasha
              </span>
              <h2 className="text-2xl sm:text-3xl font-display font-light text-white tracking-widest uppercase">
                Reservation Ledger
              </h2>
            </div>

            {/* Active Orders List */}
            <div className="space-y-6">
              <div className="flex items-center gap-2 pb-3 border-b border-white/5">
                <Package size={14} className="text-gold" />
                <span className="text-[#ffe39c] uppercase tracking-[0.2em] font-medium text-[11px] font-sans">
                  My Orders
                </span>
              </div>

              {loadingOrders ? (
                <div className="py-12 text-center text-white/30 text-xs italic tracking-wider animate-pulse font-mono">
                  Accessing digital boutique logs...
                </div>
              ) : myOrders.length === 0 ? (
                <div className="bg-[#0b0b0c] border border-white/5 p-8 rounded-xl text-center space-y-4 shadow-[inset_0_2px_10px_rgba(0,0,0,0.8)]">
                  <Package className="text-white/10 mx-auto" size={32} />
                  <div>
                    <h4 className="text-white/90 uppercase tracking-widest text-[10px] font-extrabold mb-1.5">No digital prints found</h4>
                    <p className="text-white/30 text-[9px] uppercase tracking-wider leading-relaxed max-w-xs mx-auto">
                      There are no active orders recorded under your direct session. Secure a fine fragrance masterpiece to formulate your bespoke ledger!
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1 no-scrollbar">
                  {myOrders.map((order) => {
                    const date = order.createdAt?.seconds 
                      ? new Date(order.createdAt.seconds * 1000).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
                      : 'Just now';
                    
                    const statusColors: Record<string, { bg: string; text: string; border: string }> = {
                      placed: { bg: 'bg-zinc-900/50', text: 'text-zinc-400', border: 'border-zinc-800' },
                      confirmed: { bg: 'bg-indigo-950/20', text: 'text-indigo-400', border: 'border-indigo-500/20' },
                      packed: { bg: 'bg-amber-950/20', text: 'text-amber-400', border: 'border-amber-500/20' },
                      shipped: { bg: 'bg-purple-950/20', text: 'text-purple-400', border: 'border-purple-500/20' },
                      delivered: { bg: 'bg-emerald-950/20', text: 'text-emerald-400', border: 'border-emerald-500/20' }
                    };
                    const style = statusColors[order.status || 'placed'] || statusColors.placed;

                    return (
                      <div 
                        key={order.orderId}
                        onClick={() => {
                          onClose();
                          navigate(`/track/${order.orderId}`);
                        }}
                        className="group cursor-pointer bg-[#0b0b0c]/80 hover:bg-[#0f0f11] border border-white/5 hover:border-gold/30 p-5 rounded-xl transition-all duration-300 relative text-left flex justify-between items-center gap-4 shadow-[0_2px_15px_rgba(0,0,0,0.4)]"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2.5 mb-2">
                            <span className="text-white/30 text-[8px] font-mono tracking-wider">
                              {date}
                            </span>
                            <span className={`px-1.5 py-0.2 text-[7px] uppercase font-bold tracking-widest rounded-sm border ${style.bg} ${style.text} ${style.border}`}>
                              {order.status || 'placed'}
                            </span>
                          </div>
                          <span className="text-white uppercase tracking-wider font-bold text-xs group-hover:text-gold transition-colors block mb-1 font-mono">
                            {order.orderId}
                          </span>
                          <p className="text-[10px] text-white/50 font-light truncate">
                            {order.items?.map((item: any) => `${item.name} (${item.quantity})`).join(', ') || 'Fragrance Recipe'}
                          </p>
                          <div className="text-white/35 text-[9px] font-medium font-sans mt-2">
                            Total: <span className="text-[#ffe39c] font-mono">₹{order.totalAmount?.toLocaleString('en-IN') || '0'}</span>
                          </div>
                        </div>

                        {/* Interactive Track Order design on the right */}
                        <div className="flex-shrink-0">
                          <span className="px-3 py-2 bg-gold/10 group-hover:bg-gold text-gold group-hover:text-black border border-gold/15 group-hover:border-gold text-[8px] font-extrabold uppercase tracking-[0.2em] rounded-md transition-all duration-300 flex items-center gap-1.5 shadow-sm">
                            Track Order
                            <ArrowRight size={10} />
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Back-up Manual ID Tracker */}
            <div className="mt-8 border-t border-white/5 pt-8">
              <h3 className="text-[#ffe39c]/60 uppercase tracking-[0.2em] font-medium text-[9px] mb-3 flex items-center gap-1.5 font-sans">
                <Package size={11} className="text-gold" />
                Query Reservation Manually
              </h3>
              <form onSubmit={handleTrackQuery} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Insert Reservation ID (e.g., ORD-...)"
                  value={orderQuery}
                  onChange={(e) => setOrderQuery(e.target.value)}
                  className="flex-1 bg-[#09090a] border border-white/5 hover:border-white/10 rounded-lg px-4 py-2.5 text-white text-xs placeholder-white/20 uppercase tracking-wider focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold/20 transition-all font-mono"
                />
                <button
                  type="submit"
                  className="px-5 bg-white/5 border border-white/10 hover:bg-[#d4af37] hover:border-[#d4af37] hover:text-black rounded-lg text-white font-extrabold text-[9px] uppercase tracking-widest transition-all duration-300 cursor-pointer"
                >
                  Locate
                </button>
              </form>
            </div>

            {/* Path description */}
            <div className="mt-auto pt-8 border-t border-white/5">
              <h3 className="text-white uppercase tracking-[0.2em] font-medium text-[9px] mb-3 flex items-center gap-1.5 font-sans">
                <HelpCircle size={11} className="text-gold" />
                Maison Scent Pathway
              </h3>
              <p className="text-[10px] text-white/30 leading-relaxed font-light">
                Securely formulate exclusive scent compounds directly from our master curatorial vault. Scent production status can be monitored instantaneously without reservation keys directly within this dashboard.
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
