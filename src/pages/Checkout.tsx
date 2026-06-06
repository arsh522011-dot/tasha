import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useCart } from '../CartContext';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, CreditCard, Wallet, Truck, ArrowRight } from 'lucide-react';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { getCachedAccessToken, googleSignInWithGmail } from '../lib/workspaceAuth';
import { sendOrderNotificationEmails } from '../lib/gmailService';
import { dispatchBackgroundWhatsapp } from '../lib/whatsappService';
import { useEffect } from 'react';

export default function Checkout() {
  const { cartTotal, cart, clearCart } = useCart();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    paymentMethod: 'razorpay' as 'upi' | 'razorpay' | 'cod'
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [hasGmailAuth, setHasGmailAuth] = useState(!!getCachedAccessToken());
  const [gmailAuthError, setGmailAuthError] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  useEffect(() => {
    setHasGmailAuth(!!getCachedAccessToken());
  }, []);

  const handleGoogleGmailLogin = async () => {
    setGmailAuthError(null);
    try {
      const result = await googleSignInWithGmail();
      if (result) {
        setHasGmailAuth(true);
      }
    } catch (err: any) {
      if (err?.code === 'auth/popup-closed-by-user' || err?.message?.includes('popup-closed-by-user')) {
        console.warn("Google Workspace Sign-In: Popup was closed by user.");
      } else {
        console.error("Google Workspace Sign-In failed:", err);
      }
      const isUnauthorizedDomain = err?.code === 'auth/unauthorized-domain' || err?.message?.includes('unauthorized-domain');
      if (isUnauthorizedDomain) {
        setGmailAuthError(
          `Domain Unauthorized (auth/unauthorized-domain). The web domain you are currently visiting ("${window.location.hostname}") has not been added to your Firebase project's Authorized Domains. To solve this, open your Firebase Console -> Authentication -> Settings -> Authorized domains -> click "Add domain" and add "${window.location.hostname}".`
        );
      } else if (err?.code === 'auth/popup-closed-by-user') {
        setGmailAuthError(
          'Google Sign-In popup was closed or blocked. Because this preview runs in a sandboxed cross-origin iframe, browsers frequently block popups or sever popup connections. To fix this, please click the "Open in new window" icon/button in the top-right corner of Google AI Studio to open the app in a standalone browser tab, and try linking again.'
        );
      } else if (err?.code === 'auth/network-request-failed' || err?.message?.includes('network-request-failed')) {
        setGmailAuthError(
          'Network connection blocked (auth/network-request-failed). This usually occurs when browser security shields, uBlock, Brave Shields, or other Ad-Blockers interfere with Firebase services. Please try disabling your ad-blocker for this site or use a browser tab with active shields turned off.'
        );
      } else {
        setGmailAuthError(err?.message || 'Authorization unsuccessful. Please check if popups are permitted.');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    
    const orderId = `TSH-${Math.floor(100000 + Math.random() * 900000)}`;
    
    const orderData = {
      orderId,
      customerName: formData.name,
      customerEmail: formData.email,
      customerPhone: formData.phone,
      shippingAddress: `${formData.address}, ${formData.city}`,
      items: cart.map(item => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image
      })),
      totalAmount: cartTotal,
      status: 'placed' as const,
      createdAt: serverTimestamp(),
      paymentMethod: formData.paymentMethod
    };

    try {
      setCheckoutError(null);
      await setDoc(doc(db, 'orders', orderId), orderData);
      
      // Save order in recent orders list for quick tracking
      const savedOrders = JSON.parse(localStorage.getItem('tasha_recent_orders') || '[]');
      if (!savedOrders.includes(orderId)) {
        savedOrders.push(orderId);
        localStorage.setItem('tasha_recent_orders', JSON.stringify(savedOrders));
      }

      // Try sending notification emails if authorized
      if (hasGmailAuth) {
        try {
          await sendOrderNotificationEmails(orderData);
          console.log('Automated confirmation emails dispatched successfully via Gmail API.');
        } catch (emailError) {
          console.error("Automated Gmail notification dispatch failed:", emailError);
        }
      }

      // Try sending WhatsApp notifications automatically in the background
      try {
        await dispatchBackgroundWhatsapp(orderData);
        console.log('Automated WhatsApp dispatch initiated in background.');
      } catch (waError) {
        console.error("Automated WhatsApp background dispatch fail-safe caught:", waError);
      }

      clearCart();
      navigate(`/order-success/${orderId}`);
    } catch (error: any) {
      console.error("Checkout order insertion failed:", error);
      let friendlyError = "Failed to record order reservation.";
      if (error?.message) {
        if (error.message.includes("permission-denied") || error.code === "permission-denied") {
          friendlyError = "Reservation refused: Verification check failed or Firestore security rule restriction. Please verify your details and try again.";
        } else {
          friendlyError = `Reservation failed: ${error.message}`;
        }
      }
      setCheckoutError(friendlyError);
      
      // Call diagnostic helper safely
      try {
        handleFirestoreError(error, OperationType.CREATE, `orders/${orderId}`);
      } catch (logErr) {
        console.warn("Logged diagnostics info trace status:", logErr);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-black pt-32 pb-24 px-6 relative">
      <div className="container mx-auto max-w-6xl">
        <h1 className="text-4xl md:text-6xl font-display italic text-white mb-16">Final <span className="gold-text-gradient">Step</span></h1>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-20">
          {/* Shipping Details */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-10"
          >
            <div>
              <h2 className="text-gold uppercase tracking-[0.5em] text-[10px] font-bold mb-8 flex items-center gap-4">
                <span className="w-8 h-8 rounded-full border border-gold flex items-center justify-center">1</span>
                Mailing Address
              </h2>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-white/30 mb-3 font-bold">Full Name</label>
                  <input 
                    required
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="Enter your name"
                    className="w-full bg-white/5 border border-white/10 rounded-sm px-6 py-4 text-white focus:border-gold outline-none transition-colors"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-white/30 mb-3 font-bold">Email Address</label>
                    <input 
                      required
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      placeholder="email@example.com"
                      className="w-full bg-white/5 border border-white/10 rounded-sm px-6 py-4 text-white focus:border-gold outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-white/30 mb-3 font-bold">Phone Number</label>
                    <input 
                      required
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      placeholder="+1 (555) 000-0000"
                      className="w-full bg-white/5 border border-white/10 rounded-sm px-6 py-4 text-white focus:border-gold outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-white/30 mb-3 font-bold">Street Address</label>
                  <textarea 
                    required
                    rows={3}
                    value={formData.address}
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                    placeholder="Signature House, Avenue Montaigne..."
                    className="w-full bg-white/5 border border-white/10 rounded-sm px-6 py-4 text-white focus:border-gold outline-none transition-colors"
                  />
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-gold uppercase tracking-[0.5em] text-[10px] font-bold mb-8 flex items-center gap-4">
                <span className="w-8 h-8 rounded-full border border-gold flex items-center justify-center">2</span>
                Payment Method
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { id: 'upi', icon: <Wallet size={20} />, label: 'UPI' },
                  { id: 'razorpay', icon: <CreditCard size={20} />, label: 'Card' },
                  { id: 'cod', icon: <Truck size={20} />, label: 'COD' }
                ].map((method) => (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setFormData({...formData, paymentMethod: method.id})}
                    className={`p-6 rounded-sm border flex flex-col items-center gap-4 transition-all ${
                      formData.paymentMethod === method.id 
                      ? 'bg-gold/10 border-gold text-gold' 
                      : 'bg-white/5 border-white/10 text-white/50 hover:border-white/30'
                    }`}
                  >
                    {method.icon}
                    <span className="text-[10px] uppercase tracking-widest font-bold">{method.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Order Summary */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="bg-white/5 border border-white/5 p-10 rounded-sm sticky top-32">
              <h2 className="text-xl font-display italic text-white mb-10 border-b border-white/5 pb-4">Reservation Details</h2>
              
              <div className="max-h-[300px] overflow-y-auto pr-4 mb-10 space-y-6 custom-scrollbar">
                {cart.map((item, idx) => (
                    <div key={idx} className="flex gap-4 items-center">
                        <img src={item.image} alt={item.name} className="w-12 h-16 object-cover rounded-sm border border-white/10" />
                        <div className="flex-1">
                            <h4 className="text-xs text-white uppercase tracking-widest font-bold">{item.name}</h4>
                            <p className="text-[9px] text-white/30 uppercase tracking-widest">Premium Parfum / 50ml</p>
                        </div>
                        <span className="text-gold font-bold text-sm">{item.price}</span>
                    </div>
                ))}
              </div>

              <div className="space-y-4 mb-6 border-t border-white/10 pt-8">
                <div className="flex justify-between items-end">
                    <span className="text-xs uppercase tracking-widest text-white/30 font-bold">Total Investment</span>
                    <span className="text-4xl font-display text-gold">₹{cartTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Automated Notifications Dispatch Consent Status */}
              <div className="mb-8 p-6 rounded bg-white/[0.02] border border-white/5 flex flex-col gap-3">
                <div className="flex justify-between items-center border-b border-white/5 pb-2">
                  <span className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Alert Dispatch Link</span>
                  <span className={`text-[10px] uppercase tracking-widest font-bold ${hasGmailAuth ? 'text-green-500' : 'text-amber-500'}`}>
                    {hasGmailAuth ? '● ACTIVE' : '● OFFLINE'}
                  </span>
                </div>
                <p className="text-[10px] text-white/40 leading-relaxed">
                  {hasGmailAuth 
                    ? 'Automated booking receipts and curation notifications will be dispatched instantly on order confirmation.'
                    : 'The reservation will be recorded in Firestore, but Google Auth is required to automatically send receipt emails.'}
                </p>
                {!hasGmailAuth && (
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={handleGoogleGmailLogin}
                      className="mt-2 self-start h-10 px-6 bg-white/10 hover:bg-gold hover:text-black border border-white/10 hover:border-gold rounded-sm text-[9px] uppercase tracking-widest font-extrabold text-white transition-all flex items-center gap-2 cursor-pointer"
                    >
                      Link Google Gmail
                    </button>
                    
                    
                    {gmailAuthError && (
                      <p className="text-[10px] text-amber-500 font-sans leading-relaxed bg-amber-500/10 border border-amber-500/20 p-3.5 rounded-sm mt-1">
                        {gmailAuthError}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {checkoutError && (
                <div className="mb-6 p-4 rounded bg-red-500/10 border border-red-500/20 text-xs text-red-400 font-sans leading-relaxed">
                  <span className="font-semibold block mb-1">Reservation Alert:</span>
                  {checkoutError}
                </div>
              )}

              <button 
                disabled={isProcessing}
                type="submit"
                className="w-full h-16 bg-gold text-black font-extrabold uppercase tracking-[0.3em] text-[11px] rounded-sm flex items-center justify-center gap-3 transition-all relative overflow-hidden group disabled:opacity-50"
              >
                {isProcessing ? (
                  <div className="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    Confirm Order
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
              
              <div className="mt-8 flex items-center justify-center gap-3 text-white/30">
                <ShieldCheck size={16} />
                <span className="text-[10px] uppercase tracking-widest font-light">Secure Encrypted Transaction</span>
              </div>
            </div>
          </motion.div>
        </form>
      </div>
    </div>
  );
}
