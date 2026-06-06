import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Package, Truck, Home, CheckCircle2, ChevronRight, Clock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

const STEPS = [
  { id: 'placed', label: 'Order Placed', icon: <Clock size={16} />, desc: 'Fragrance reserved' },
  { id: 'confirmed', label: 'Confirmed', icon: <CheckCircle2 size={16} />, desc: 'Payment verified' },
  { id: 'packed', label: 'Packed', icon: <Package size={16} />, desc: 'Boutique preparation' },
  { id: 'shipped', label: 'Shipped', icon: <Truck size={16} />, desc: 'En route via Air' },
  { id: 'delivered', label: 'Delivered', icon: <Home size={16} />, desc: 'Arrived at your sanctuary' }
];

export default function OrderTracking() {
  const { orderId } = useParams();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderId) return;

    const unsubscribe = onSnapshot(doc(db, 'orders', orderId), (doc) => {
      if (doc.exists()) {
        setOrder(doc.data());
      }
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `orders/${orderId}`);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [orderId]);
  
  const statusToStep = (status: string) => {
    return STEPS.findIndex(s => s.id === status);
  };

  const currentStep = order ? statusToStep(order.status) : 0;

  if (loading) {
    return (
        <div className="min-h-screen bg-black flex items-center justify-center">
            <div className="w-12 h-12 border-2 border-gold border-t-transparent rounded-full animate-spin" />
        </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-white">
        <div className="text-center">
          <h2 className="text-3xl font-display italic mb-4">Reservation Not Found</h2>
          <p className="text-white/50 mb-8 tracking-widest uppercase text-xs">Verify your order identifier.</p>
          <Link to="/" className="text-gold uppercase tracking-widest text-[10px] font-bold">Return to Collection</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black pt-32 pb-24 px-6">
      <div className="container mx-auto max-w-5xl">
        <div className="mb-16">
          <div className="flex items-center gap-4 text-white/30 text-[10px] uppercase tracking-widest font-bold mb-4">
            <Link to="/" className="hover:text-gold transition-colors">Home</Link>
            <ChevronRight size={10} />
            <span className="text-gold">Tracking</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-display italic text-white">Live <span className="gold-text-gradient">Progress</span></h1>
          <p className="text-white/40 uppercase tracking-widest text-xs mt-4">Order ID: {orderId}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-16 items-start">
          <div className="lg:col-span-2">
            {/* Horizontal Timeline Deskstop */}
            <div className="hidden md:flex justify-between items-start relative mb-24">
                <div className="absolute top-8 left-0 right-0 h-[2px] bg-white/5" />
                <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${(currentStep / (STEPS.length - 1)) * 100}%` }}
                    transition={{ duration: 1.5, ease: 'easeInOut' }}
                    className="absolute top-8 left-0 h-[2px] bg-gold shadow-[0_0_15px_rgba(212,175,55,0.5)]" 
                />
                
                {STEPS.map((step, idx) => (
                    <div key={idx} className="relative z-10 flex flex-col items-center">
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: idx * 0.2 }}
                            className={`w-16 h-16 rounded-full flex items-center justify-center border-2 transition-all duration-500 mb-4 ${
                                idx <= currentStep 
                                ? 'bg-black border-gold text-gold scale-110 shadow-[0_0_20px_rgba(212,175,55,0.3)]' 
                                : 'bg-black border-white/10 text-white/20'
                            }`}
                        >
                            {step.icon}
                        </motion.div>
                        <span className={`text-[10px] uppercase tracking-widest font-bold text-center ${
                            idx <= currentStep ? 'text-white' : 'text-white/20'
                        }`}>
                            {step.label}
                        </span>
                        <span className="text-[8px] uppercase tracking-widest text-white/20 mt-1">{step.desc}</span>
                    </div>
                ))}
            </div>

            {/* Vertical Timeline Mobile */}
            <div className="md:hidden space-y-12 relative">
                <div className="absolute top-0 bottom-0 left-8 w-[2px] bg-white/5" />
                {STEPS.map((step, idx) => (
                    <div key={idx} className="flex gap-10 items-start relative z-10">
                        <div className={`w-16 h-16 rounded-full flex items-center justify-center border-2 flex-shrink-0 transition-all ${
                                idx <= currentStep 
                                ? 'bg-black border-gold text-gold shadow-[0_0_15px_rgba(212,175,55,0.2)]' 
                                : 'bg-black border-white/10 text-white/20'
                            }`}>
                            {step.icon}
                        </div>
                        <div className="pt-4">
                            <h4 className={`text-sm uppercase tracking-widest font-bold ${
                                idx <= currentStep ? 'text-white' : 'text-white/20'
                            }`}>
                                {step.label}
                            </h4>
                            <p className="text-[10px] text-white/30 uppercase tracking-widest mt-1">{step.desc}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Tracking Status Card */}
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1 }}
                className="bg-white/5 border border-white/5 p-8 rounded-sm mt-12"
            >
                <div className="flex flex-col md:flex-row justify-between gap-8">
                    <div>
                        <h4 className="text-[10px] uppercase tracking-widest text-white/30 font-bold mb-4">Latest Scan</h4>
                        <p className="text-white italic text-lg mb-2">"International Sort Facility, Paris"</p>
                        <p className="text-[10px] text-gold uppercase tracking-[0.3em]">Arriving on Schedule</p>
                    </div>
                    <div className="border-l border-white/5 pl-8 hidden md:block">
                        <h4 className="text-[10px] uppercase tracking-widest text-white/30 font-bold mb-4">Maison Courier</h4>
                        <p className="text-white font-mono text-lg">Royal Express Global</p>
                    </div>
                </div>
            </motion.div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white/5 border border-white/5 p-10 rounded-sm sticky top-32">
              <h2 className="text-xl font-display italic text-white mb-8 border-b border-white/5 pb-4">Delivery Notes</h2>
              <p className="text-white/50 text-sm font-light italic leading-relaxed mb-10">
                Your luxury package requires a signature upon arrival. Our couriers are trained in discreet, high-security handling of rare essences.
              </p>
              
              <div className="space-y-6">
                <div className="bg-black/40 p-6 border border-white/5 rounded-sm">
                    <h4 className="text-[10px] uppercase tracking-widest text-white/30 font-bold mb-3">Destination</h4>
                    <p className="text-white text-xs leading-relaxed uppercase tracking-widest">
                        {order.shippingAddress}
                    </p>
                </div>
              </div>

              <button className="w-full mt-12 py-5 border border-gold/30 text-gold font-extrabold uppercase tracking-[0.3em] text-[10px] rounded-sm hover:bg-gold/5 transition-all">
                Contact Concierge
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
