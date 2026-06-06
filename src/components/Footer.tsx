import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useLocation } from 'react-router-dom';
import { X, Shield, Scroll, Cookie } from 'lucide-react';
import { createPortal } from 'react-dom';

const MAISON_LINKS = [
  { label: 'Heritage', to: '/#heritage' },
  { label: 'Collections', to: '/#collection' },
  { label: 'Royal Circle', to: '/#testimonials' }
];

const ASSISTANCE_LINKS = [
  { label: 'Concierge', to: '/#contact' },
  { label: 'Contact Us', to: '/#contact' }
];

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const [activeModal, setActiveModal] = useState<'privacy' | 'terms' | 'cookies' | null>(null);
  const location = useLocation();

  const handleLogoClick = (e: React.MouseEvent) => {
    if (location.pathname === '/') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const getModalContent = () => {
    switch (activeModal) {
      case 'privacy':
        return {
          title: 'Privacy Charter',
          icon: <Shield className="text-gold w-8 h-8 mb-4" />,
          intro: 'Safeguarding your digital identity and olfactory profile is a fundamental pillar of Maison Tasha’s relationship with you.',
          sections: [
            {
              heading: '1. Olfactory & Personal Profile Custody',
              text: 'We respect the absolute sanctity of your individual profile. Rest assured, your sensory configurations, consultation interactions, and payment credentials are kept in strict confidence on encrypted local networks. Your files are accessible solely to our certifying artisans.'
            },
            {
              heading: '2. Exclusive Information Gathering',
              text: 'When registering for an official client profile, we capture your standard shipping data, purchase frequency, and preferred fragrance components. This lets us orchestrate personal invitations and private curator releases matching your aesthetic tastes.'
            },
            {
              heading: '3. Digital Protection & Third-Party Non-Disclosure',
              text: 'We never license, lease, or distribute your private contact details, olfactory formulas, or acquisition historical data to third-party brokers. All transport and storage conform completely to modern elite encryption measures.'
            }
          ]
        };
      case 'terms':
        return {
          title: 'Terms of Sovereignty',
          icon: <Scroll className="text-gold w-8 h-8 mb-4" />,
          intro: 'These terms guide your interaction with the Maison Tasha luxury acquisition ecosystem, reservation procedures, and dispatch guidelines.',
          sections: [
            {
              heading: '1. Luxury Curation & Final Release Rights',
              text: 'All rare, small-batch, and private collection formulas on Maison Tasha are formulated using precious, hand-sourced botanical raw items. Once the seals of our signature custom presentation packaging are opened, sales are completed to prevent chemical compromise.'
            },
            {
              heading: '2. Payment Sovereignty & Local Duties',
              text: 'All acquisitions are compiled in Indian Rupees (₹) unless noted. The final invoice includes concierge white-glove packaging. For international shipments, clients assume sole fiscal responsibility for local import procedures or custom clearance protocols.'
            },
            {
              heading: '3. High-Frequency Delivery & Reservation Holding',
              text: 'Custom sensory collections, order confirmations, and active flights are securely registered to the verified order ID. Maison Tasha reserves the final authority to postpone deliveries in scenarios of localized logistics limitations or raw ingredient delays.'
            }
          ]
        };
      case 'cookies':
        return {
          title: 'Cookie & Preference Protocol',
          icon: <Cookie className="text-gold w-8 h-8 mb-4" />,
          intro: 'Maison Tasha employs discrete preference memory files to tailor your interactive boutique journey perfectly.',
          sections: [
            {
              heading: '1. Essential Sensory Cache',
              text: 'These tiny data files remember which exquisite bottles sit inside your active shopping cart, and ensure your private profile stays gracefully authenticated as you browse between the fragrance archives and the boutique collections.'
            },
            {
              heading: '2. Aesthetic Customization Memory',
              text: 'We preserve your dynamic choices such as currency selections, view states, and sensory choices to ensure you never have to re-configure your preferences on subsequent visits to the House.'
            },
            {
              heading: '3. Subtle Analytical Diagnostics',
              text: 'We track aggregate user flow, scroll behaviors, and responsive page load indices using completely anonymized markers. This diagnostics layer allows our engineering team to continuous scale and polish the visual responsiveness of the interface.'
            }
          ]
        };
      default:
        return null;
    }
  };

  const modalContent = getModalContent();

  useEffect(() => {
    if (activeModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [activeModal]);

  return (
    <footer className="bg-black pt-24 pb-12 relative overflow-hidden">
      {/* Background Decorative Text */}
      <div className="absolute bottom-0 left-0 w-full opacity-[0.02] pointer-events-none select-none text-[300px] leading-none font-display italic -mb-20">
        TASHA
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-24 mb-20">
          {/* Brand Info */}
          <div className="col-span-1 md:col-span-1 lg:col-span-1">
            <Link to="/" onClick={handleLogoClick} className="inline-block mb-8 group">
              <span className="text-3xl font-display italic gold-text-gradient uppercase tracking-widest group-hover:scale-105 transition-transform duration-500 origin-left block">Tasha</span>
              <p className="text-[8px] tracking-[0.6em] uppercase text-white/50 -mt-1 group-hover:text-gold transition-colors duration-500">luxury perfume</p>
            </Link>
            <p className="text-white/40 text-sm leading-relaxed font-light mb-8 italic">
              Crafting scents that linger in time, capturing the invisible soul of elegance for those who define the moment.
            </p>
          </div>

          {/* Quick Links */}
          <div className="lg:ml-12">
            <h4 className="text-gold uppercase tracking-[0.5em] text-[10px] font-extrabold mb-8 italic">Maison</h4>
            <ul className="space-y-4">
              {MAISON_LINKS.map((item) => (
                <li key={item.label}>
                  <Link to={item.to} className="text-[10px] text-white/50 hover:text-white transition-colors uppercase tracking-[0.25em]">{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Assistance */}
          <div>
            <h4 className="text-gold uppercase tracking-[0.5em] text-[10px] font-extrabold mb-8 italic">Assistance</h4>
            <ul className="space-y-4">
              {ASSISTANCE_LINKS.map((item) => (
                <li key={item.label}>
                  <Link to={item.to} className="text-[10px] text-white/50 hover:text-white transition-colors uppercase tracking-[0.25em]">{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-gold uppercase tracking-[0.5em] text-[10px] font-extrabold mb-8 italic">Boutique</h4>
            <p className="text-[10px] text-white/50 leading-relaxed uppercase tracking-[0.2em] mb-4">
              12 Avenue Montaigne <br /> 75008 Paris, France
            </p>
            <p className="text-[10px] text-white/50 uppercase tracking-[0.2em]">
              contact@tashaperfume.com
            </p>
          </div>
        </div>

        <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-[10px] uppercase tracking-[0.3em] text-white/20 font-light">
            © {currentYear} Tasha luxury perfume. All Rights Reserved.
          </p>
          <div className="flex flex-wrap gap-x-8 gap-y-2 justify-center">
            <button
              onClick={() => setActiveModal('privacy')}
              className="text-[10px] uppercase tracking-[0.3em] text-white/20 hover:text-gold transition-colors focus:outline-none cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              onClick={() => setActiveModal('terms')}
              className="text-[10px] uppercase tracking-[0.3em] text-white/20 hover:text-gold transition-colors focus:outline-none cursor-pointer"
            >
              Terms of Service
            </button>
            <button
              onClick={() => setActiveModal('cookies')}
              className="text-[10px] uppercase tracking-[0.3em] text-white/20 hover:text-gold transition-colors focus:outline-none cursor-pointer"
            >
              Cookies
            </button>
            <Link
              to="/admin"
              className="text-[10px] uppercase tracking-[0.3em] text-white/20 hover:text-gold transition-colors focus:outline-none cursor-pointer"
            >
              Admin Login
            </Link>
          </div>
        </div>
      </div>

      {/* Interactive Information Overlay Modal */}
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {activeModal && modalContent && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/98 overflow-y-auto"
              onClick={() => setActiveModal(null)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className="bg-[#050505] border border-white/10 rounded-3xl p-8 max-w-2xl w-full m-auto relative z-10 shadow-2xl overflow-hidden text-left"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Decorative design highlight */}
                <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-gold to-transparent opacity-50" />

                {/* Close Button */}
                <button
                  onClick={() => setActiveModal(null)}
                  className="absolute top-6 right-6 text-white/40 hover:text-gold transition-colors focus:outline-none"
                  aria-label="Close dialog"
                >
                  <X size={24} />
                </button>

                {/* Icon & Title */}
                <div className="flex flex-col items-start mt-2">
                  {modalContent.icon}
                  <h3 className="text-2xl font-display font-medium tracking-wide text-white mb-2 uppercase italic">
                    {modalContent.title}
                  </h3>
                  <p className="text-xs text-white/30 tracking-widest uppercase mb-6 font-semibold">Maison Tasha Protocol</p>
                  
                  <p className="text-sm text-zinc-300 leading-relaxed italic mb-8 border-l border-gold/45 pl-4 font-sans">
                    {modalContent.intro}
                  </p>
                </div>

                {/* Sections */}
                <div className="space-y-6 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                  {modalContent.sections.map((section, idx) => (
                    <div key={idx} className="space-y-2 border-b border-white/[0.03] pb-6 last:border-0 last:pb-0">
                      <h4 className="text-gold text-xs uppercase tracking-widest font-bold">
                        {section.heading}
                      </h4>
                      <p className="text-xs text-white/50 leading-relaxed font-sans">
                        {section.text}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Close Action in bottom right or centered button */}
                <div className="mt-8 pt-6 border-t border-white/5 flex justify-end">
                  <button
                    onClick={() => setActiveModal(null)}
                    className="px-8 py-3 bg-white/5 hover:bg-gold hover:text-black hover:border-gold border border-white/10 rounded-sm text-[10px] uppercase tracking-[0.25em] font-bold text-white transition-all duration-300"
                  >
                    Acknowledge & Close
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </footer>
  );
}

