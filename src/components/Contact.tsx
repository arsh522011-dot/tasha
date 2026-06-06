import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Mail, MessageSquare, Instagram, Twitter, Facebook, CheckCircle, AlertCircle } from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export default function Contact() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setStatus('error');
      setFeedback('Please fill out the required fields (Full Name, Email, and Inquiry Detail).');
      return;
    }

    setStatus('submitting');
    
    try {
      await addDoc(collection(db, 'inquiries'), {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || '',
        message: message.trim(),
        createdAt: serverTimestamp(),
      });
      
      setStatus('success');
      setFeedback(`Bespoke inquiry received. Thank you, ${name}. Our luxury concierge artisans have registered your presence and will contact you via ${email} shortly.`);
      // Clear inputs
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (error: any) {
      console.error('Error saving bespoke inquiry:', error);
      setStatus('error');
      setFeedback('We were unable to transmit your inquiry to our archives. Please check your network connection or try again.');
    }
  };

  return (
    <section id="contact" className="py-24 md:py-32 bg-black relative">
      <div className="container mx-auto px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-20">
          {/* Left: Contact Info */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-gold uppercase tracking-[0.5em] text-[10px] font-bold mb-6">
              Establish Connection
            </h2>
            <h3 className="text-4xl md:text-7xl font-display italic mb-10 leading-tight">
              Let Your Presence <br />
              <span className="gold-text-gradient">Be Felt</span>
            </h3>
            
            <p className="text-white/50 font-light mb-12 max-w-md leading-relaxed">
              For bespoke fragrance consultations or private concierge inquiries, please reach out to our artisans.
            </p>

            <div className="space-y-8">
              <a 
                href="https://wa.me/919568596674?text=Hello%20Maison%20Tasha,%20I%20am%20interested%20in%20inquiring%20about%20a%20luxury%20bespoke%20perfume."
                target="_blank" 
                rel="noreferrer noopener"
                className="flex items-center space-x-6 group cursor-pointer focus:outline-none"
                title="Chat with us on WhatsApp"
              >
                <div className="w-12 h-12 rounded-full glass flex items-center justify-center group-hover:border-gold group-hover:bg-gold/5 transition-all duration-300">
                  <MessageSquare size={20} className="text-gold group-hover:scale-110 transition-transform" />
                </div>
                <div>
                  <p className="text-[10px] uppercase text-white/30 tracking-widest">WhatsApp Luxury</p>
                  <p className="text-sm font-heading text-white group-hover:text-gold transition-colors">Chat via WhatsApp</p>
                </div>
              </a>

              <a 
                href="mailto:tashaperfume@gmail.com" 
                className="flex items-center space-x-6 group cursor-pointer focus:outline-none"
                title="Email Maison Tasha"
              >
                <div className="w-12 h-12 rounded-full glass flex items-center justify-center group-hover:border-gold group-hover:bg-gold/5 transition-all duration-300">
                  <Mail size={20} className="text-gold group-hover:scale-110 transition-transform" />
                </div>
                <div>
                  <p className="text-[10px] uppercase text-white/30 tracking-widest">Write to our Haus</p>
                  <p className="text-sm font-heading text-white group-hover:text-gold transition-colors">tashaperfume@gmail.com</p>
                </div>
              </a>
            </div>

            <div className="mt-16">
              <p className="text-[10px] uppercase text-white/30 tracking-widest mb-6">Follow our Journey</p>
              <div className="flex space-x-6">
                {[Instagram, Twitter, Facebook].map((Icon, idx) => (
                  <motion.a
                    key={idx}
                    href="#"
                    whileHover={{ scale: 1.1, color: '#D4AF37' }}
                    className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-white/60"
                  >
                    <Icon size={18} />
                  </motion.a>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right: Form */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="glass-dark p-8 md:p-12 rounded-[40px] border-white/5"
          >
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col space-y-2">
                  <label className="text-[10px] uppercase tracking-widest text-white/40 ml-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-gold/50 transition-all text-sm text-white"
                  />
                </div>
                <div className="flex flex-col space-y-2">
                  <label className="text-[10px] uppercase tracking-widest text-white/40 ml-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-gold/50 transition-all text-sm text-white"
                  />
                </div>
              </div>

              <div className="flex flex-col space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-white/40 ml-1">Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Provide your contact"
                  className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-gold/50 transition-all text-sm text-white"
                />
              </div>

              <div className="flex flex-col space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-white/40 ml-1">Bespoke Inquiry *</label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How may we assist you?"
                  className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-gold/50 transition-all text-sm resize-none text-white"
                />
              </div>

              <AnimatePresence mode="wait">
                {status === 'success' && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="p-4 bg-gold/10 border border-gold/30 rounded-xl flex items-start gap-3 mt-4"
                  >
                    <CheckCircle className="text-gold flex-shrink-0 mt-0.5" size={16} />
                    <p className="text-xs text-zinc-300 leading-relaxed font-sans">{feedback}</p>
                  </motion.div>
                )}

                {status === 'error' && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="p-4 bg-red-950/20 border border-red-500/30 rounded-xl flex items-start gap-3 mt-4"
                  >
                    <AlertCircle className="text-red-400 flex-shrink-0 mt-0.5" size={16} />
                    <p className="text-xs text-red-300 leading-relaxed font-sans">{feedback}</p>
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.button
                type="submit"
                disabled={status === 'submitting'}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-4 bg-gold text-black font-bold uppercase tracking-[0.2em] text-xs rounded-xl shadow-[0_0_30px_rgba(212,175,55,0.2)] hover:shadow-[0_0_50px_rgba(212,175,55,0.4)] transition-all flex items-center justify-center space-x-2 disabled:bg-gold/55 disabled:cursor-not-allowed"
              >
                <span>{status === 'submitting' ? 'Transmitting...' : 'Send Message'}</span>
                <Send size={16} />
              </motion.button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
