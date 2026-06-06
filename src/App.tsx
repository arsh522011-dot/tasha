/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import { CartProvider } from './CartContext';
import PageTransition from './components/PageTransition';
import LoadingScreen from './components/LoadingScreen';
import Particles from './components/Particles';
import Navbar from './components/Navbar';
import ScrollToHashElement from './components/ScrollToHashElement';

// Lazy load pages
const Home = lazy(() => import('./pages/Home'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));
const OrderSuccess = lazy(() => import('./pages/OrderSuccess'));
const OrderTracking = lazy(() => import('./pages/OrderTracking'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));

function AppContent() {
  const location = useLocation();

  return (
    <div className="relative min-h-screen bg-black overflow-x-hidden selection:bg-gold selection:text-black font-sans">
      <LoadingScreen />
      <Particles />
      <Navbar />
      
      <Suspense fallback={
        <div className="h-screen bg-black flex items-center justify-center">
          <div className="w-12 h-12 border-2 border-gold border-t-transparent rounded-full animate-spin" />
        </div>
      }>
        <AnimatePresence mode="wait">
          {/* @ts-ignore */}
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<PageTransition><Home /></PageTransition>} />
            <Route path="/product/:id" element={<PageTransition><ProductDetail /></PageTransition>} />
            <Route path="/cart" element={<PageTransition><Cart /></PageTransition>} />
            <Route path="/checkout" element={<PageTransition><Checkout /></PageTransition>} />
            <Route path="/order-success/:orderId" element={<PageTransition><OrderSuccess /></PageTransition>} />
            <Route path="/track/:orderId" element={<PageTransition><OrderTracking /></PageTransition>} />
            <Route path="/admin" element={<PageTransition><AdminDashboard /></PageTransition>} />
          </Routes>
        </AnimatePresence>
      </Suspense>

      {/* Global Ambient Gradient */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gold/5 blur-[150px] -translate-y-1/2 translate-x-1/2 overflow-hidden" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-amber/5 blur-[150px] translate-y-1/2 -translate-x-1/2 overflow-hidden" />
      </div>
    </div>
  );
}

export default function App() {
  useEffect(() => {
    // Force scroll to top on reload
    window.scrollTo(0, 0);
    // Disable overflow initially for loading screen
    document.body.style.overflow = 'hidden';
  }, []);

  return (
    <Router>
      <ScrollToHashElement />
      <CartProvider>
        <AppContent />
      </CartProvider>
    </Router>
  );
}
