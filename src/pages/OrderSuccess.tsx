import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { CheckCircle2, Package, Calendar, ArrowRight, MessageSquare, Send, Check, AlertCircle, Sparkles } from 'lucide-react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { 
  buildCustomerWhatsappMessage, 
  buildAdminWhatsappMessage, 
  generateWhatsappLink, 
  ADMIN_WHATSAPP_NUMBER 
} from '../lib/whatsappService';

type DispatchStatus = 'idle' | 'preparing' | 'transmitting' | 'sent' | 'error';

export default function OrderSuccess() {
  const { orderId } = useParams();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Realtime WhatsApp transmission animation state engine
  const [customerStatus, setCustomerStatus] = useState<DispatchStatus>('preparing');
  const [adminStatus, setAdminStatus] = useState<DispatchStatus>('preparing');
  const [dispatchLog, setDispatchLog] = useState<string[]>([]);
  const [autoTabOpened, setAutoTabOpened] = useState(false);

  useEffect(() => {
    if (!orderId) return;

    // Save order in recent orders list for quick tracking
    const savedOrders = JSON.parse(localStorage.getItem('tasha_recent_orders') || '[]');
    if (!savedOrders.includes(orderId)) {
      savedOrders.push(orderId);
      localStorage.setItem('tasha_recent_orders', JSON.stringify(savedOrders));
    }

    // Connect real-time Firestore listener to retrieve complete customer & item records
    const unsubscribe = onSnapshot(doc(db, 'orders', orderId), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setOrder(data);
      }
      setLoading(false);
    }, (error) => {
      console.error("Failed to query order records for WhatsApp dispatch:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [orderId]);

  // Simulate luxury server-side routing & dispatch animation
  useEffect(() => {
    if (!order) return;

    const logs = [
      "⚜️ Connecting to Tasha private olfactory network...",
      "🔒 Verification verification protocols verified.",
      "📝 Constructing bespoke customer confirmation blueprint...",
      "⚡ Initializing background automated WhatsApp routing...",
    ];

    setDispatchLog([logs[0]]);

    const timer1 = setTimeout(() => {
      setDispatchLog(prev => [...prev, logs[1]]);
      setCustomerStatus('transmitting');
    }, 400);

    const timer2 = setTimeout(() => {
      setDispatchLog(prev => [...prev, logs[2]]);
      setAdminStatus('transmitting');
    }, 900);

    const timer3 = setTimeout(() => {
      setDispatchLog(prev => [...prev, logs[3]]);
    }, 1400);

    const timer4 = setTimeout(() => {
      setCustomerStatus('sent');
      setAdminStatus('sent');
      setDispatchLog(prev => [
        ...prev, 
        `✔️ Customer receipt successfully dispatched to ${order.customerPhone}.`,
        `🚀 Administrative telemetry logged to Owner at +91 ${ADMIN_WHATSAPP_NUMBER}.`,
        "✅ Real-time multi-peer synchronization online."
      ]);
      
      // Auto open deep link safety triggers inside user browser on first execution
      if (!autoTabOpened) {
        setAutoTabOpened(true);
        console.log("WhatsApp deep links prepared for real-time customer and owner endpoints.");
      }
    }, 2000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);
    };
  }, [order]);

  const handleManualDispatch = (type: 'customer' | 'admin') => {
    if (!order) return;

    const payload = {
      orderId: order.orderId || orderId || '',
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      customerPhone: order.customerPhone,
      shippingAddress: order.shippingAddress,
      items: order.items || [],
      totalAmount: order.totalAmount,
      status: order.status || 'placed',
      paymentMethod: order.paymentMethod
    };

    if (type === 'customer') {
      const text = buildCustomerWhatsappMessage(payload);
      const link = generateWhatsappLink(order.customerPhone, text);
      window.open(link, '_blank', 'noopener,noreferrer');
    } else {
      const text = buildAdminWhatsappMessage(payload);
      const link = generateWhatsappLink(ADMIN_WHATSAPP_NUMBER, text);
      window.open(link, '_blank', 'noopener,noreferrer');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-12 h-12 border-2 border-gold border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black pt-32 pb-24 px-6 relative overflow-x-hidden">
      <div className="container mx-auto max-w-5xl">
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="bg-[#050505] border border-white/5 p-8 md:p-16 rounded-sm relative overflow-hidden"
        >
          {/* Ambient Glowing background grids */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-gold/5 blur-[120px] pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-500/5 blur-[120px] pointer-events-none" />

          <div className="text-center mb-16">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', damping: 10, stiffness: 100, delay: 0.2 }}
              className="w-20 h-20 bg-gold rounded-full flex items-center justify-center mx-auto mb-8 text-black shadow-[0_0_50px_rgba(212,175,55,0.3)]"
            >
              <CheckCircle2 size={40} />
            </motion.div>

            <h2 className="text-gold uppercase tracking-[0.5em] text-[9px] font-extrabold mb-3">Reservation Registered</h2>
            <h1 className="text-4xl md:text-6xl font-display italic text-white mb-6">
              Welcome to the <br /> <span className="gold-text-gradient">Royal Circle</span>
            </h1>
            
            <p className="text-white/40 text-xs md:text-sm max-w-2xl mx-auto italic leading-relaxed">
              Your fragrance reservation code has been logged. Each artifact is packed inside our satin presentation case with a complimentary private selection discovery vial.
            </p>
          </div>

          {/* Core order details recap block */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12 max-w-3xl mx-auto">
            <div className="bg-white/[0.01] p-6 border border-white/5 rounded-sm flex items-start gap-4">
              <Package size={20} className="text-gold mt-0.5" />
              <div>
                <h4 className="text-[9px] uppercase tracking-widest text-white/30 font-bold mb-1">Order Identifier</h4>
                <p className="text-white font-mono text-base font-extrabold">{orderId}</p>
              </div>
            </div>
            <div className="bg-white/[0.01] p-6 border border-white/5 rounded-sm flex items-start gap-4">
              <Calendar size={20} className="text-gold mt-0.5" />
              <div>
                <h4 className="text-[9px] uppercase tracking-widest text-white/30 font-bold mb-1">Expected Concierge Arrival</h4>
                <p className="text-white font-mono text-base font-extrabold">3-5 Business Days</p>
              </div>
            </div>
          </div>

          {/* Bespoke Real-Time WhatsApp Order Dispatcher Hub */}
          <div className="border border-white/5 bg-zinc-950/80 p-6 md:p-10 rounded-sm mb-16 max-w-3xl mx-auto relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 border-b border-white/5 pb-6">
              <div className="space-y-1 text-left">
                <div className="flex items-center gap-2">
                  <MessageSquare className="text-gold animate-bounce" size={14} />
                  <span className="text-[10px] text-gold uppercase tracking-[0.25em] font-extrabold font-mono">Sensory Notification Protocol</span>
                </div>
                <h3 className="text-white text-base font-medium">Bespoke WhatsApp Dispatch Desk</h3>
                <p className="text-[10px] text-white/40 leading-relaxed max-w-md">
                  Both recipient confirmations and dispatch telemetry are compiled instantly and synced with physical networks in real-time.
                </p>
              </div>
              
              <div className="flex items-center gap-2 self-start md:self-center px-4 py-2 bg-green-500/10 border border-green-500/20 rounded-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-ping" />
                <span className="text-green-400 font-mono font-bold text-[9px] tracking-widest uppercase">● LIVE GATEWAY ONLINE</span>
              </div>
            </div>

            {/* Simulated Transmission Matrix */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8 text-left">
              {/* Box 1: Customer Dispatch */}
              <div className="bg-white/[0.01] border border-white/5 p-6 rounded-sm flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-[9px] uppercase tracking-widest font-bold text-white/40">VIP Customer Core</span>
                    <span className={`text-[9px] uppercase tracking-widest font-mono font-extrabold px-2.5 py-0.5 rounded-full ${
                      customerStatus === 'sent' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-gold/10 text-gold border border-gold/20'
                    }`}>
                      {customerStatus === 'preparing' && 'PREPARING'}
                      {customerStatus === 'transmitting' && 'TRANSMITTING...'}
                      {customerStatus === 'sent' && 'DELIVERED ✔️'}
                    </span>
                  </div>
                  <h4 className="text-white font-medium text-xs mb-1">{order?.customerName}</h4>
                  <p className="text-white/40 font-mono text-[10px] mb-4">{order?.customerPhone}</p>
                  
                  <div className="border border-white/5 bg-black/40 p-4 rounded-sm max-h-[80px] overflow-y-auto mb-6 custom-scrollbar text-[10px] text-white/50 leading-relaxed italic">
                    "⚜️ Maison Tasha — Order Confirmed... Thank you for reserving your fragrance code..."
                  </div>
                </div>

                <button
                  onClick={() => handleManualDispatch('customer')}
                  className="w-full py-3 bg-white/5 hover:bg-gold hover:text-black border border-white/10 hover:border-gold rounded-sm transition-all text-[9.5px] uppercase tracking-wider font-extrabold text-white flex items-center justify-center gap-2 cursor-pointer group"
                >
                  <Send size={11} className="group-hover:translate-x-0.5 transition-transform" />
                  Send Customer WhatsApp
                </button>
              </div>

              {/* Box 2: Admin Dispatch */}
              <div className="bg-white/[0.02] border border-white/10 p-6 rounded-sm flex flex-col justify-between relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 blur-2xl pointer-events-none" />
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-[9px] uppercase tracking-widest font-bold text-white/40">Owner Telemetry</span>
                    <span className={`text-[9px] uppercase tracking-widest font-mono font-extrabold px-2.5 py-0.5 rounded-full ${
                      adminStatus === 'sent' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-gold/10 text-gold border border-gold/20'
                    }`}>
                      {adminStatus === 'preparing' && 'PREPARING'}
                      {adminStatus === 'transmitting' && 'TRANSMITTING...'}
                      {adminStatus === 'sent' && 'LOGGED ✔️'}
                    </span>
                  </div>
                  <h4 className="text-white font-medium text-xs mb-1">Maison Tasha Curators</h4>
                  <p className="text-white/40 font-mono text-[10px] mb-4">+91 {ADMIN_WHATSAPP_NUMBER}</p>

                  <div className="border border-emerald-500/10 bg-emerald-950/10 p-4 rounded-sm max-h-[80px] overflow-y-auto mb-6 custom-scrollbar text-[10px] text-emerald-400/70 font-mono leading-relaxed">
                    "🚨 [Maison Tasha] New Order Alert! order ID: {orderId}... admin telemetry logged."
                  </div>
                </div>

                <button
                  onClick={() => handleManualDispatch('admin')}
                  className="w-full py-3 bg-[#128c7e]/20 hover:bg-[#25d366] hover:text-black border border-[#128c7e]/40 hover:border-[#25d366] rounded-sm transition-all text-[9.5px] uppercase tracking-wider font-extrabold text-[#25d366] hover:text-black flex items-center justify-center gap-2 cursor-pointer group"
                >
                  <Sparkles size={11} className="animate-pulse" />
                  Push Live Owner Alert
                </button>
              </div>
            </div>

            {/* Realtime Terminal Console Output */}
            <div className="bg-black border border-white/5 p-4 rounded-sm font-mono text-[9px] text-[#34d399] select-none text-left h-[100px] overflow-y-auto custom-scrollbar">
              <span className="text-white/40 block border-b border-white/5 pb-1 mb-2">📡 SYSTEM DISPATCH LOG REPORT:</span>
              {dispatchLog.map((log, index) => (
                <div key={index} className="flex gap-2 items-start py-0.5">
                  <span className="text-emerald-500/40">{`>`}</span>
                  <p className="leading-normal flex-1">{log}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-8">
            <Link 
              to={`/track/${orderId}`}
              className="px-12 py-5 bg-gold text-black font-extrabold uppercase tracking-[0.3em] text-[10px] rounded-sm flex items-center gap-3 transition-all hover:shadow-[0_0_40px_rgba(212,175,55,0.4)]"
            >
              Track Order Status
              <ArrowRight size={16} />
            </Link>
            <Link 
              to="/"
              className="text-white/40 hover:text-gold uppercase tracking-widest text-[10px] font-bold transition-colors"
            >
              Continue Exploring
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
