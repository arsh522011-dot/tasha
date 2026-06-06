import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X, ShoppingBag, User, Search, Package } from 'lucide-react';
import { useCart } from '../CartContext';
import { Link, useLocation } from 'react-router-dom';
import AccountOverlay from './AccountOverlay';
import OrdersOverlay from './OrdersOverlay';
import { subscribeProducts } from '../lib/productsService';
import { Product } from '../constants';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);
  
  // Inline search states
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);

  const { totalItems } = useCart();
  const location = useLocation();
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const handleLogoClick = (e: React.MouseEvent) => {
    if (location.pathname === '/') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  // Close search on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsSearchExpanded(false);
        setSearchQuery('');
      }
    };
    if (isSearchExpanded) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isSearchExpanded]);

  // Subscribe to real-time products for search
  useEffect(() => {
    if (!isSearchExpanded) return;
    const unsubscribe = subscribeProducts((updatedProducts) => {
      setProducts(updatedProducts);
    });
    return () => unsubscribe();
  }, [isSearchExpanded]);

  // Filter products by search query
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredProducts([]);
      return;
    }

    const lowerQuery = searchQuery.toLowerCase();
    const results = products.filter((prod) => {
      return (
        prod.name.toLowerCase().includes(lowerQuery) ||
        prod.category.toLowerCase().includes(lowerQuery) ||
        prod.description.toLowerCase().includes(lowerQuery)
      );
    });

    setFilteredProducts(results);
  }, [searchQuery, products]);

  const navLinks = [
    { name: 'Collection', href: '/#collection' },
    { name: 'Heritage', href: '/#heritage' },
    { name: 'Experience', href: '/#experience' },
    { name: 'Concierge', href: '/#contact' },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${
        isScrolled || location.pathname !== '/' ? 'py-4 glass-dark shadow-[0_8px_32px_rgba(0,0,0,0.5)]' : 'py-8 bg-transparent'
      }`}
    >
      <div className="container mx-auto px-6 flex items-center justify-between relative">
        {/* Left Section: Logo */}
        <div className="flex items-center">
          <Link to="/" onClick={handleLogoClick} className="flex flex-col items-start group">
            <span className="text-xl md:text-2xl font-display silver tracking-[0.2em] uppercase gold-text-gradient group-hover:scale-105 transition-transform duration-500 origin-left">
              Tasha
            </span>
            <span className="text-[7px] tracking-[0.6em] uppercase text-white/40 -mt-1 group-hover:text-gold transition-colors duration-500">
              luxury perfume
            </span>
          </Link>
        </div>

        {/* Center/Main Section: Grouped Links */}
        <div 
          className={`hidden lg:flex items-center space-x-8 xl:space-x-10 absolute left-1/2 -translate-x-1/2 transition-all duration-300 ${
            isSearchExpanded 
              ? 'opacity-0 scale-95 pointer-events-none invisible' 
              : 'opacity-100 scale-100 pointer-events-auto'
          }`}
        >
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.href}
              className="text-[10px] uppercase tracking-[0.4em] font-medium hover:text-gold transition-colors whitespace-nowrap"
            >
              {link.name}
            </Link>
          ))}
          <button
            onClick={() => setIsOrdersOpen(true)}
            className="text-[10px] uppercase tracking-[0.4em] hover:text-gold transition-colors whitespace-nowrap cursor-pointer tracking-[0.4em] font-medium"
          >
            My Orders
          </button>
        </div>

        {/* Right Section: Icons + Mobile Menu Toggle */}
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-4 md:space-x-6">

            {/* Elegant Inline Search Bar */}
            <div ref={searchContainerRef} className="relative flex items-center">
              <AnimatePresence>
                {isSearchExpanded && (
                  <motion.div
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: window.innerWidth < 640 ? 140 : 220, opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                    className="overflow-hidden mr-2 relative flex items-center"
                  >
                    <input
                      ref={searchInputRef}
                      type="text"
                      placeholder="Search note, category..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 focus:border-gold/50 rounded-full py-1 pl-4 pr-10 text-xs text-white placeholder-white/20 focus:outline-none transition-colors font-sans"
                    />
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery('')}
                        className="absolute right-3.5 text-white/40 hover:text-gold text-[10px] font-sans transition-colors"
                      >
                        Clear
                      </button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
              <button
                onClick={() => {
                  if (isSearchExpanded) {
                    if (!searchQuery) {
                      setIsSearchExpanded(false);
                    }
                  } else {
                    setIsSearchExpanded(true);
                    setTimeout(() => {
                      searchInputRef.current?.focus();
                    }, 100);
                  }
                }}
                className={`transition-colors relative group p-1 ${isSearchExpanded ? 'text-gold' : 'text-white/40 hover:text-gold'}`}
                aria-label="Search products"
              >
                <Search size={18} className="group-hover:scale-110 transition-transform" />
              </button>
            </div>

            <button
              onClick={() => setIsAccountOpen(true)}
              className={`text-white/40 hover:text-gold focus:outline-none hover:scale-110 transition-all duration-300 ${
                isSearchExpanded ? 'hidden sm:flex' : 'flex'
              } items-center`}
              aria-label="Account controls"
            >
              <User size={18} />
            </button>
            <Link 
              to="/cart" 
              className={`text-white/70 hover:text-gold relative group transition-all duration-300 ${
                isSearchExpanded ? 'hidden sm:flex' : 'flex'
              } items-center`}
            >
              <ShoppingBag size={18} className="group-hover:scale-110 transition-transform" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-gold rounded-full text-[7px] flex items-center justify-center text-black font-extrabold shadow-[0_0_10px_rgba(212,175,55,0.5)]">
                  {totalItems}
                </span>
              )}
            </Link>
          </div>

          <button
            className="lg:hidden text-white hover:text-gold transition-colors navbar-toggle"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Dynamic Float Search Dropdown Results inside container */}
        <AnimatePresence>
          {isSearchExpanded && searchQuery.trim() && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="absolute right-6 md:right-24 mt-4 w-[calc(100vw-48px)] max-w-sm bg-black/95 backdrop-blur-2xl border border-white/10 rounded-sm shadow-[0_20px_50px_rgba(0,0,0,0.9)] z-[200] p-4 max-h-[350px] overflow-y-auto no-scrollbar"
              style={{ top: '100%' }}
            >
              {filteredProducts.length > 0 ? (
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-white/30 pb-2 border-b border-white/5">
                    <span className="uppercase tracking-[0.3em] text-[8px] font-bold">
                      Matches ({filteredProducts.length})
                    </span>
                  </div>
                  <div className="space-y-2">
                    {filteredProducts.map((prod) => (
                      <Link
                        key={prod.id}
                        to={`/product/${prod.id}`}
                        onClick={() => {
                          setIsSearchExpanded(false);
                          setSearchQuery('');
                        }}
                        className="flex items-center gap-3 p-2 bg-white/[0.01] border border-white/5 rounded-sm hover:border-gold/30 hover:bg-white/[0.03] transition-all duration-300 group"
                      >
                        <div className="w-10 h-10 bg-neutral-900 rounded overflow-hidden flex-shrink-0">
                          <img
                            src={prod.image}
                            alt={prod.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div className="flex-1 min-w-0 text-left">
                          <span className="text-gold font-serif italic text-[10px] block leading-none mb-0.5">
                            {prod.category}
                          </span>
                          <h4 className="text-white font-medium text-xs tracking-wider uppercase truncate group-hover:text-gold transition-colors leading-tight">
                            {prod.name}
                          </h4>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <span className="text-gold font-mono text-xs block font-bold">
                            {prod.price}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <p className="text-white/50 text-xs tracking-wider uppercase font-light">
                    No results found
                  </p>
                  <p className="text-white/30 text-[10px] mt-1 font-sans">
                    Try another fragrance or category name.
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: '-100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-[100] bg-[#050505] backdrop-blur-2xl flex flex-col pt-32 px-10 lg:hidden overflow-y-auto"
          >
            <button 
              onClick={() => setIsMenuOpen(false)}
              className="absolute top-10 right-10 text-white/50 hover:text-gold z-[110]"
              aria-label="Close menu"
            >
              <X size={32} />
            </button>
            <div className="flex flex-col space-y-8">
              {navLinks.map((link, idx) => (
                <motion.div
                  key={link.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * idx }}
                >
                  <Link
                    to={link.href}
                    className="text-4xl font-display italic text-white/80 hover:text-gold transition-colors block"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {link.name}
                  </Link>
                </motion.div>
              ))}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * navLinks.length }}
              >
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    setIsOrdersOpen(true);
                  }}
                  className="flex items-center gap-3 text-2xl uppercase tracking-[0.2em] text-white hover:text-gold transition-colors block text-left cursor-pointer font-display italic"
                >
                  <Package className="text-gold" size={24} />
                  My Orders
                </button>
              </motion.div>
              {/* Admin console is accessible via the footholder of the page if desired */}
            </div>
            
            <div className="mt-auto mb-10 pt-10 border-t border-white/10">
              <p className="text-[10px] uppercase tracking-[0.2em] text-white/40 mb-4">
                The Essence of Luxury
              </p>
              <div className="flex space-x-8">
                <span className="text-[10px] uppercase tracking-widest text-gold font-bold">Instagram</span>
                <span className="text-[10px] uppercase tracking-widest text-gold font-bold">Maison Archive</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AccountOverlay isOpen={isAccountOpen} onClose={() => setIsAccountOpen(false)} />
      <OrdersOverlay isOpen={isOrdersOpen} onClose={() => setIsOrdersOpen(false)} />
    </nav>
  );
}
