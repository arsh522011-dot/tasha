import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, ShoppingBag, ListOrdered, Users, TrendingUp, Plus, Edit, Trash2, 
  Search, Filter, MoreVertical, X, LogIn, CloudLightning, Image, MessageSquare,
  Bell, Volume2, VolumeX, Eye, Gift, CheckCircle2, ChevronRight
} from 'lucide-react';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, onSnapshot, doc, updateDoc, setDoc, deleteDoc } from 'firebase/firestore';
import { signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut } from 'firebase/auth';
import { subscribeProducts, addProductToFirestore, deleteProductFromFirestore } from '../lib/productsService';
import { setCachedAccessToken, GMAIL_SCOPE, googleSignInWithGmail, getCachedAccessToken } from '../lib/workspaceAuth';
import { uploadImageToCloudinary, getCloudinaryConfig } from '../lib/cloudinary';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'orders' | 'customers' | 'inquiries' | 'notifications'>('overview');
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [user, setUser] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [inquirySearchTerm, setInquirySearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string>('');
  const [productToDeleteId, setProductToDeleteId] = useState<string | null>(null);
  const [productToDeleteName, setProductToDeleteName] = useState<string>('');
  const [deleteConfirmationStep, setDeleteConfirmationStep] = useState<1 | 2>(1);
  const [inquiryToDeleteId, setInquiryToDeleteId] = useState<string | null>(null);
  const [inquiryToDeleteName, setInquiryToDeleteName] = useState<string>('');
  const [inquiryDeleteConfirmationStep, setInquiryDeleteConfirmationStep] = useState<1 | 2>(1);
  const [alertNotification, setAlertNotification] = useState<string | null>(null);
  const [hasGmailAuth, setHasGmailAuth] = useState(!!getCachedAccessToken());

  // Luxury notification system state and controls
  const [adminNotifications, setAdminNotifications] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('tasha_admin_notifications');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [activeToast, setActiveToast] = useState<any | null>(null);
  const [isMuted, setIsMuted] = useState(() => {
    try {
      const saved = localStorage.getItem('tasha_notifications_muted');
      return saved === 'true';
    } catch {
      return false;
    }
  });

  const isFirstLoadRef = useRef(true);
  const [selectedNotificationId, setSelectedNotificationId] = useState<string | null>(null);

  useEffect(() => {
    if (adminNotifications.length > 0 && !selectedNotificationId) {
      setSelectedNotificationId(adminNotifications[0].id);
    }
  }, [adminNotifications, selectedNotificationId]);

  useEffect(() => {
    // Sync Gmail auth state periodically or when component mounts
    setHasGmailAuth(!!getCachedAccessToken());
  }, []);

  const handleLinkGmailInDashboard = async () => {
    try {
      setAlertNotification("Opening Google authorization popup... Please accept Gmail permissions.");
      const result = await googleSignInWithGmail();
      if (result) {
        setHasGmailAuth(true);
        setAlertNotification("Successfully linked custom Google Gmail dispatcher account! Real-time notifications are now active.");
      }
    } catch (err: any) {
      if (err?.code === 'auth/popup-closed-by-user' || err?.message?.includes('popup-closed-by-user')) {
        console.warn("Link Gmail cancelled: Popup closed by user.");
      } else {
        console.error("Link Gmail failure:", err);
      }
      let friendlyMessage = err?.message || String(err);
      if (err?.code === 'auth/popup-closed-by-user' || err?.message?.includes('popup-closed-by-user')) {
        friendlyMessage = 'Google permissions popup closed or blocked by browser.';
      }
      setAlertNotification(`Link Gmail failed: ${friendlyMessage}`);
    }
  };

  // Form states for creating/editing a luxury product
  const [newProductName, setNewProductName] = useState('');
  const [newProductPrice, setNewProductPrice] = useState('');
  const [newProductCategory, setNewProductCategory] = useState('Floral');
  const [newProductDescription, setNewProductDescription] = useState('');
  const [newProductImage, setNewProductImage] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  // Search & Filter & Sorting states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const [orderSearchTerm, setOrderSearchTerm] = useState('');
  const [selectedOrderStatus, setSelectedOrderStatus] = useState<string>('All');

  const [patronSearchTerm, setPatronSearchTerm] = useState('');
  const [patronSortBy, setPatronSortBy] = useState<'spend' | 'orders' | 'name'>('spend');

  // Auth Handling
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u) {
        setAuthError('');
      }
    });
    return () => unsub();
  }, []);

  const login = async () => {
    setAuthError('');
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const result = await signInWithPopup(auth, provider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        setCachedAccessToken(credential.accessToken);
        setHasGmailAuth(true);
      }
    } catch (error: any) {
      if (error?.code === 'auth/popup-closed-by-user' || error?.message?.includes('popup-closed-by-user')) {
        console.warn("Sign-in cancelled: Popup closed by user.");
      } else {
        console.error(error);
      }
      let friendlyMessage = 'Authentication connection unsuccessful.';
      const isInvalidCred = error?.code === 'auth/invalid-credential' || error?.message?.includes('auth/invalid-credential');
      const isUnauthorizedDomain = error?.code === 'auth/unauthorized-domain' || error?.message?.includes('unauthorized-domain');
      if (error?.code === 'auth/popup-closed-by-user' || error?.message?.includes('popup-closed-by-user')) {
        friendlyMessage = 'The Google sign-in popup was closed or blocked. Because this preview runs inside a sandboxed cross-origin iframe, popular web browsers frequently block popups or drop the auth connection to the parent page. To authorize your Gmail account successfully, please click the "Open in new window" button in the top-right corner of Google AI Studio to launch Tasha Perfume in its own browser tab.';
      } else if (error?.code === 'auth/network-request-failed' || error?.message?.includes('network-request-failed')) {
        friendlyMessage = 'Network connection blocked (auth/network-request-failed). This usually occurs when browser security shields, uBlock, Brave Shields, or other Ad-blockers intercept connection requests to Google Auth services. Please temporarily disable your ad-blocker or shields for this site, ensure third-party cookies are allowed, and try again.';
      } else if (isUnauthorizedDomain) {
        friendlyMessage = `Domain Unauthorized (auth/unauthorized-domain). The website domain you are currently visiting ("${window.location.hostname}") has not been whitelisted in your Firebase Console yet. To fix this: Go to your Firebase Console -> Authentication -> Settings -> Authorized domains -> click "Add domain" and enter "${window.location.hostname}".`;
      } else if (error?.code === 'auth/popup-blocked' || error?.message?.includes('popup-blocked')) {
        friendlyMessage = 'The Google sign-in popup was blocked by your browser settings. Please allow popups to proceed, or open the app in a standalone tab using the button in the top-right corner of AI Studio.';
      } else if (error?.code === 'auth/cancelled-popup-request' || error?.message?.includes('cancelled-popup-request')) {
        friendlyMessage = 'The authentication check was cancelled. Please try again.';
      } else if (isInvalidCred) {
        friendlyMessage = 'Google Sign-In is refused (auth/invalid-credential). This usually means the Google sign-in provider is not yet enabled/configured in your Firebase Console (Authentication > Sign-in method > Google). Please enable Google Sign-In with your support email on Firebase Console.';
      } else if (error?.message) {
        friendlyMessage = error.message;
      }
      setAuthError(friendlyMessage);
    }
  };

  const logout = () => signOut(auth);

  const playNotifySound = () => {
    if (isMuted) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      const now = ctx.currentTime;
      
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(659.25, now); // E5
      gain1.gain.setValueAtTime(0.12, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(987.77, now + 0.15); // B5
      gain2.gain.setValueAtTime(0.08, now + 0.15);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      
      osc1.start(now);
      osc1.stop(now + 1.2);
      osc2.start(now + 0.15);
      osc2.stop(now + 1.5);
    } catch (e) {
      console.warn("Audio Context playback failed or was blocked by browser security.", e);
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem('tasha_notifications_muted', isMuted ? 'true' : 'false');
    } catch {}
  }, [isMuted]);

  useEffect(() => {
    try {
      localStorage.setItem('tasha_admin_notifications', JSON.stringify(adminNotifications));
    } catch {}
  }, [adminNotifications]);

  const markNotificationAsRead = (id: string) => {
    setAdminNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  };

  const markAllNotificationsAsRead = () => {
    setAdminNotifications(prev => 
      prev.map(n => ({ ...n, read: true }))
    );
  };

  const clearAllNotifications = () => {
    setAdminNotifications([]);
  };

  const deleteNotification = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setAdminNotifications(prev => prev.filter(n => n.id !== id));
  };

  const handleViewNotificationOrder = (notification: any) => {
    markNotificationAsRead(notification.id);
    setActiveTab('orders');
    const targetOrder = orders.find(o => o.id === notification.orderId || o.orderId === notification.orderId);
    if (targetOrder) {
      setSelectedOrder(targetOrder);
    }
  };

  // Firestore Data
  useEffect(() => {
    if (!user || user.email !== 'arsh522011@gmail.com') return;

    isFirstLoadRef.current = true;

    // Listen to orders
    const qOrders = query(collection(db, 'orders'));
    const unsubOrders = onSnapshot(qOrders, (snapshot) => {
      const docs = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));

      if (isFirstLoadRef.current) {
        isFirstLoadRef.current = false;
      } else {
        snapshot.docChanges().forEach((change) => {
          if (change.type === 'added') {
            const docData = change.doc.data();
            const orderId = change.doc.id;
            
            // Avoid duplicate triggers (double protection)
            setAdminNotifications(prev => {
              if (prev.some(n => n.orderId === orderId)) return prev;
              
              const newNotify = {
                id: `${orderId}-${Date.now()}`,
                orderId,
                customerName: docData.customerName || 'Anonymous Client',
                customerEmail: docData.customerEmail || 'No Email Registered',
                customerPhone: docData.customerPhone || 'No Phone Registered',
                totalAmount: docData.totalAmount || 0,
                createdAt: new Date().toISOString(),
                items: docData.items || [],
                shippingAddress: docData.shippingAddress || 'No Address',
                read: false
              };
              
              setActiveToast(newNotify);
              playNotifySound();
              
              return [newNotify, ...prev];
            });
          }
        });
      }

      setOrders(docs);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'orders');
      setLoading(false);
    });

    // Listen to products
    const unsubProducts = subscribeProducts((loadedProducts) => {
      setProducts(loadedProducts);
    });

    // Listen to inquiries
    const qInquiries = query(collection(db, 'inquiries'));
    const unsubInquiries = onSnapshot(qInquiries, (snapshot) => {
      const docs = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      // Sort enquiries by createdAt descending if present
      const sorted = docs.sort((a: any, b: any) => {
        const timeA = a.createdAt?.seconds || 0;
        const timeB = b.createdAt?.seconds || 0;
        return timeB - timeA;
      });
      setInquiries(sorted);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'inquiries');
    });

    return () => {
      unsubOrders();
      unsubProducts();
      unsubInquiries();
    };
  }, [user]);

  const updateOrderStatus = async (orderId: string, status: string) => {
    const order = orders.find(o => o.id === orderId || o.orderId === orderId);
    if (!order) return;

    try {
      await updateDoc(doc(db, 'orders', orderId), { status });
      setAlertNotification(`Order status updated to ${status}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadError('');

    try {
      const res = await uploadImageToCloudinary(file);
      setNewProductImage(res.secure_url);
    } catch (err: any) {
      console.error(err);
      // Display unconfigured details beautifully, and default to random high fidelity Unspslah image fallback
      setUploadError(`Upload warning: ${err.message}. A beautiful backup essence preview has been provisioned.`);
      const fallbacks = [
        'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&q=80&w=800'
      ];
      setNewProductImage(fallbacks[Math.floor(Math.random() * fallbacks.length)]);
    } finally {
      setIsUploading(false);
    }
  };

  const handleCreateProduct = async () => {
    if (!newProductName || !newProductPrice) {
      setAlertNotification("Please designate a Name and Price for this creation.");
      return;
    }

    let formattedPrice = newProductPrice.trim();
    if (formattedPrice) {
      if (formattedPrice.startsWith('$')) {
        formattedPrice = formattedPrice.replace('$', '₹');
      }
      if (!formattedPrice.startsWith('₹')) {
        formattedPrice = `₹${formattedPrice}`;
      }
    }

    try {
      if (editingProduct) {
        // Mode: EDIT product
        const id = editingProduct.id;
        const productData = {
          name: newProductName,
          price: formattedPrice || '₹25,000',
          image: newProductImage || 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&q=80&w=800',
          category: newProductCategory,
          description: newProductDescription || 'A rare, limited-run fragrance curation from Maison Tasha.',
          rating: editingProduct.rating || 5.0,
          stock: editingProduct.stock || 50
        };
        await setDoc(doc(db, 'products', id), productData);
      } else {
        // Mode: CREATE product
        await addProductToFirestore({
          name: newProductName,
          price: formattedPrice || '₹25,000',
          image: newProductImage || 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&q=80&w=800',
          category: newProductCategory,
          description: newProductDescription,
          rating: 5.0,
        });
      }

      // Clear Form states
      setNewProductName('');
      setNewProductPrice('');
      setNewProductCategory('Floral');
      setNewProductDescription('');
      setNewProductImage('');
      setUploadError('');
      setIsAddingProduct(false);
      setEditingProduct(null);
    } catch (error) {
      console.error(error);
      setAlertNotification("Operation failed due to database connection. Please try again.");
    }
  };

  const handleDeleteProduct = (id: string, name: string) => {
    setProductToDeleteId(id);
    setProductToDeleteName(name);
    setDeleteConfirmationStep(1);
  };

  const confirmDeleteProduct = async () => {
    if (!productToDeleteId) return;
    try {
      await deleteProductFromFirestore(productToDeleteId);
      setProductToDeleteId(null);
      setProductToDeleteName('');
      setDeleteConfirmationStep(1);
    } catch (error) {
      console.error('Core Deletion Error:', error);
      let displayError = "Operation failed while removing creation from database. Please try again.";
      if (error instanceof Error && error.message) {
        try {
          const parsed = JSON.parse(error.message);
          if (parsed && parsed.error) {
            displayError = `Database Deletion Refused: ${parsed.error}`;
          } else {
            displayError = `Database Deletion Refused: ${error.message}`;
          }
        } catch (e) {
          displayError = `Database Deletion Refused: ${error.message}`;
        }
      }
      setAlertNotification(displayError);
    }
  };

  const handleDeleteInquiry = (id: string, name: string) => {
    setInquiryToDeleteId(id);
    setInquiryToDeleteName(name);
    setInquiryDeleteConfirmationStep(1);
  };

  const confirmDeleteInquiry = async () => {
    if (!inquiryToDeleteId) return;
    try {
      await deleteDoc(doc(db, 'inquiries', inquiryToDeleteId));
      setInquiryToDeleteId(null);
      setInquiryToDeleteName('');
      setInquiryDeleteConfirmationStep(1);
    } catch (error) {
      console.error('Inquiry Deletion Error:', error);
      let displayError = "Operation failed while removing inquiry from database. Please try again.";
      if (error instanceof Error && error.message) {
        try {
          const parsed = JSON.parse(error.message);
          if (parsed && parsed.error) {
            displayError = `Database Deletion Refused: ${parsed.error}`;
          } else {
            displayError = `Database Deletion Refused: ${error.message}`;
          }
        } catch (e) {
          displayError = `Database Deletion Refused: ${error.message}`;
        }
      }
      setAlertNotification(displayError);
    }
  };

  // Dynamics list of clients aggregated from Orders + default luxury patrons
  const enrichedPatrons = React.useMemo(() => {
    const defaultPatrons = [
      { name: 'Eleanor Vance', email: 'eleanor.vance@vogue.co', phone: '+91 98403 12534', totalSpend: 120400, totalOrders: 5, lastOrderDate: { toDate: () => new Date('2026-05-12') } },
      { name: 'Arthur Sterling', email: 'sterling@luxuryholdings.com', phone: '+91 80234 11985', totalSpend: 74600, totalOrders: 3, lastOrderDate: { toDate: () => new Date('2026-05-20') } },
      { name: 'Sienna Ross', email: 'sienna.ross@consulenza.it', phone: '+91 75640 12003', totalSpend: 34300, totalOrders: 2, lastOrderDate: { toDate: () => new Date('2026-05-24') } }
    ];
    
    const patronMap: { [email: string]: any } = {};
    
    // Add defaults first
    defaultPatrons.forEach(p => {
      patronMap[p.email.toLowerCase()] = p;
    });
    
    // Aggregate from real orders
    orders.forEach(order => {
      if (!order.customerEmail) return;
      const email = order.customerEmail.toLowerCase().trim();
      const priceVal = typeof order.totalAmount === 'number' 
        ? order.totalAmount 
        : typeof order.totalAmount === 'string'
          ? parseFloat(order.totalAmount.replace(/[^\d.]/g, '')) || 0
          : 0;
          
      if (!patronMap[email]) {
        patronMap[email] = {
          name: order.customerName || 'Anonymous Patron',
          email: order.customerEmail,
          phone: order.customerPhone || 'N/A',
          totalSpend: priceVal,
          totalOrders: 1,
          lastOrderDate: order.createdAt
        };
      } else {
        patronMap[email].totalSpend += priceVal;
        patronMap[email].totalOrders += 1;
        if (order.createdAt && (!patronMap[email].lastOrderDate || (order.createdAt.seconds > patronMap[email].lastOrderDate.seconds))) {
          patronMap[email].lastOrderDate = order.createdAt;
        }
      }
    });
    
    return Object.values(patronMap);
  }, [orders]);

  if (!user || user.email !== 'arsh522011@gmail.com') {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-6 pt-28">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-zinc-900/80 backdrop-blur-md border border-white/10 p-8 sm:p-12 rounded-sm text-center shadow-3xl"
        >
          <div className="w-16 h-16 bg-gold/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <LayoutDashboard className="text-gold" size={28} />
          </div>
          
          <h2 className="text-2xl sm:text-3xl font-display italic text-white mb-3">Director Access</h2>
          
          <p className="text-white/40 uppercase tracking-widest text-[9px] mb-8 leading-relaxed max-w-sm mx-auto">
            This module is reserved for authorized curators of Maison Tasha. Please authenticate via the Royal Google Protocol.
          </p>

          {/* Connected state but unauthorized email */}
          {user && user.email !== 'arsh522011@gmail.com' && (
            <div className="mb-6 p-4 bg-red-950/40 border border-red-500/20 text-left rounded-sm">
              <span className="text-red-400 font-bold uppercase tracking-widest text-[9px] block mb-2 font-mono">
                🛑 Access Denied
              </span>
              <p className="text-white/60 text-[11px] leading-relaxed mb-1">
                You signed in successfully, but your email is not registered as the administrator email.
              </p>
              <div className="bg-black/30 p-2 font-mono text-[10px] text-zinc-300 rounded overflow-x-auto select-all mb-3 border border-white/5">
                {user.email}
              </div>
              <p className="text-white/30 text-[9px] leading-relaxed">
                Registered administrator email is: <span className="text-gold font-mono break-all font-bold">arsh522011@gmail.com</span>
              </p>
            </div>
          )}

          {/* Authentication Errors */}
          {authError && (
            <div className="mb-6 p-4 bg-red-950/40 border border-red-500/20 text-left rounded-sm font-mono">
              <span className="text-red-400 font-bold uppercase tracking-widest text-[9px] block mb-1">
                ⚠️ Connection Error
              </span>
              <p className="text-white/70 text-[10px] leading-relaxed break-words">
                {authError}
              </p>
            </div>
          )}



          <div className="space-y-3">
            <button 
              onClick={login}
              className="w-full py-4.5 bg-gold text-black font-extrabold uppercase tracking-[0.25em] text-[10px] rounded-sm flex items-center justify-center gap-2.5 transition-all hover:bg-gold/95 hover:shadow-[0_0_30px_rgba(212,175,55,0.3)] duration-300"
            >
              <LogIn size={16} />
              {user ? 'Switch Google Account' : 'Authenticate Credentials'}
            </button>

            {user && (
              <button 
                onClick={logout}
                className="w-full py-3 bg-white/5 text-white/50 hover:text-white hover:bg-white/10 text-[9px] uppercase tracking-widest font-bold rounded-sm transition-all"
              >
                Sign Out
              </button>
            )}
          </div>

          {/* High-Fidelity Troubleshooting Guide */}
          <div className="mt-8 pt-8 border-t border-white/5 text-left">
            <h4 className="text-gold font-serif italic text-xs mb-3">Troubleshooting Guide</h4>
            <ul className="space-y-3 text-[11px] text-white/40 leading-relaxed list-none pl-0">
              <li className="flex items-start gap-2">
                <span className="text-gold font-bold select-none">1.</span>
                <span>
                  <strong>Open in New Tab:</strong> Because the website runs in an <code className="text-zinc-300 px-1 bg-white/5">iframe</code> in the previewer, Google Sign-In popups are often blocked. Click the **"Open Website in a New Tab"** button at the top right of the screen (or copy the URL) and log in from there.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-gold font-bold select-none">2.</span>
                <span>
                  <strong>Enable Google Sign-in:</strong> Ensure you have enabled the **Google** sign-in provider in your Firebase project console under <strong className="text-zinc-300">Authentication &gt; Sign-in method</strong>.
                </span>
              </li>
            </ul>
          </div>
        </motion.div>
      </div>
    );
  }

  const unreadCount = adminNotifications.filter(n => !n.read).length;

  const stats = [
    { label: 'Revenue', value: `₹${orders.reduce((acc, o) => acc + (o.totalAmount || 0), 0).toLocaleString('en-IN')}`, icon: <TrendingUp className="text-gold" />, trend: '+12%' },
    { label: 'Orders', value: orders.length.toString(), icon: <ListOrdered className="text-gold" />, trend: '+5%' },
    { label: 'Products', value: products.length.toString(), icon: <ShoppingBag className="text-gold" />, trend: 'Stable' },
    { label: 'Clients', value: enrichedPatrons.length.toString(), icon: <Users className="text-gold" />, trend: '+18%' },
  ];

  return (
    <div className="min-h-screen bg-black flex pt-20">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/5 bg-black/50 backdrop-blur-xl hidden lg:block sticky top-20 h-[calc(100vh-80px)] overflow-y-auto">
        <div className="p-8">
          <div className="flex items-center gap-4 mb-12">
            <div className="w-10 h-10 rounded-full bg-gold flex items-center justify-center text-black font-bold">A</div>
            <div>
              <h3 className="text-white font-bold text-xs uppercase tracking-widest">Admin Panel</h3>
              <p className="text-white/30 text-[9px] uppercase tracking-widest">Director Access</p>
            </div>
          </div>

          <nav className="space-y-2 mt-8">
            {[
              { id: 'overview', icon: <LayoutDashboard size={18} />, label: 'Overview' },
              { id: 'products', icon: <ShoppingBag size={18} />, label: 'Boutique' },
              { id: 'orders', icon: <ListOrdered size={18} />, label: 'Reservations' },
              { id: 'customers', icon: <Users size={18} />, label: 'Royal Circle' },
              { id: 'inquiries', icon: <MessageSquare size={18} />, label: 'Inquiries' },
              { 
                id: 'notifications', 
                icon: (
                  <div className="relative">
                    <Bell size={18} />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 bg-gold text-black text-[8px] font-extrabold rounded-full w-4 h-4 flex items-center justify-center animate-pulse">
                        {unreadCount}
                      </span>
                    )}
                  </div>
                ), 
                label: 'Notifications' 
              }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center gap-4 px-6 py-4 rounded-sm transition-all text-xs uppercase tracking-widest font-bold ${
                  activeTab === item.id 
                  ? 'bg-gold/10 text-gold border-r-2 border-gold' 
                  : 'text-white/40 hover:text-white hover:bg-white/5'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
            
            <button
                onClick={logout}
                className="w-full flex items-center gap-4 px-6 py-4 rounded-sm text-white/20 hover:text-red-500 hover:bg-white/5 transition-all text-xs uppercase tracking-widest font-bold mt-20"
            >
                <X size={18} />
                Terminate Session
            </button>
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 md:p-12 h-[calc(100vh-80px)] overflow-y-auto custom-scrollbar">
        <div className="container mx-auto max-w-6xl">
          {activeTab === 'overview' && (
            <div className="space-y-12">
              <div className="flex justify-between items-end">
                <div>
                  <h1 className="text-4xl font-display italic text-white mb-2">Director's <span className="gold-text-gradient">Overview</span></h1>
                  <p className="text-white/30 uppercase tracking-widest text-[10px]">Real-time performance of Maison Tasha</p>
                </div>
                <button className="px-8 py-3 bg-white/5 border border-white/10 text-white text-[10px] uppercase tracking-widest font-bold rounded-sm hover:bg-white/10 transition-all">Download Report</button>
              </div>

              {/* Gmail Automated Dispatch Integration Panel */}
              <div className="bg-zinc-900/60 border border-white/5 p-6 rounded-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-gold/5 blur-3xl group-hover:bg-gold/10 transition-all pointer-events-none" />
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <CloudLightning className="text-gold" size={14} />
                    <h3 className="text-white text-xs uppercase tracking-[0.2em] font-extrabold font-mono">Bespoke Gmail Dispatch Service</h3>
                  </div>
                  <p className="text-white/40 text-[10px] max-w-xl leading-relaxed">
                    {hasGmailAuth && getCachedAccessToken()
                      ? 'Authenticated: The live automated email confirmation and real-time status update dispatch systems are fully connected and online.'
                      : 'Not Linked: Google auth is required to automatically send receipt and status updates via your official Gmail account (arsh522011@gmail.com).'
                    }
                  </p>
                </div>
                <div className="flex items-center gap-4 z-10">
                  {hasGmailAuth && getCachedAccessToken() ? (
                    <div className="flex items-center gap-2 px-4 py-2 bg-green-500/10 border border-green-500/20 rounded-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                      <span className="text-green-400 text-[9px] uppercase tracking-widest font-extrabold font-mono">● LIVE SYSTEM ACTIVE</span>
                    </div>
                  ) : (
                    <button
                      onClick={handleLinkGmailInDashboard}
                      className="px-6 py-2.5 bg-gold hover:bg-gold/90 text-black text-[9px] uppercase tracking-widest font-extrabold rounded-sm transition-all hover:shadow-[0_0_20px_rgba(212,175,55,0.35)] cursor-pointer"
                    >
                      🔌 Link Gmail Account
                    </button>
                  )}
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {stats.map((stat, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="p-8 bg-white/5 border border-white/5 rounded-sm relative group overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 w-16 h-16 bg-gold/5 blur-2xl group-hover:bg-gold/10 transition-all" />
                    <div className="flex justify-between items-start mb-6">
                      <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center border border-white/5">{stat.icon}</div>
                      <span className={`text-[10px] font-bold ${stat.trend.startsWith('+') ? 'text-green-500' : 'text-white/30'}`}>{stat.trend}</span>
                    </div>
                    <h3 className="text-white/40 uppercase tracking-widest text-[10px] font-bold mb-1">{stat.label}</h3>
                    <p className="text-3xl font-display text-white">{stat.value}</p>
                  </motion.div>
                ))}
              </div>

              {/* Recent Orders List */}
              <div className="bg-white/5 border border-white/5 rounded-sm overflow-hidden">
                <div className="p-8 border-b border-white/5 flex justify-between items-center">
                    <h3 className="text-lg font-display italic text-white">Recent Reservations</h3>
                    <button onClick={() => setActiveTab('orders')} className="text-gold uppercase tracking-widest text-[10px] font-bold">View Archive</button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-white/5">
                            <tr>
                                <th className="px-8 py-4 text-[10px] uppercase tracking-widest text-white/30 font-bold">Order ID</th>
                                <th className="px-8 py-4 text-[10px] uppercase tracking-widest text-white/30 font-bold">Customer</th>
                                <th className="px-8 py-4 text-[10px] uppercase tracking-widest text-white/30 font-bold">Date</th>
                                <th className="px-8 py-4 text-[10px] uppercase tracking-widest text-white/30 font-bold">Status</th>
                                <th className="px-8 py-4 text-[10px] uppercase tracking-widest text-white/30 font-bold text-right">Total</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {orders.map((order) => (
                                <tr key={order.id} className="hover:bg-white/5 transition-colors group">
                                    <td className="px-8 py-6 text-white text-xs font-mono">{order.id}</td>
                                    <td className="px-8 py-6 text-white/80 font-bold text-xs uppercase tracking-widest">{order.customerName}</td>
                                    <td className="px-8 py-6 text-white/40 text-xs">{order.createdAt?.toDate ? order.createdAt.toDate().toLocaleDateString() : 'Pending'}</td>
                                    <td className="px-8 py-6">
                                        <span className={`px-4 py-1.5 rounded-full text-[8px] uppercase tracking-widest font-bold ${
                                            order.status === 'shipped' ? 'bg-blue-500/20 text-blue-400' :
                                            order.status === 'packed' ? 'bg-amber-500/20 text-amber-400' :
                                            'bg-gold/20 text-gold'
                                        }`}>
                                            {order.status}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6 text-right text-gold font-bold">
                                        {typeof order.totalAmount === 'number' ? `₹${order.totalAmount.toLocaleString('en-IN')}` : order.totalAmount}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <div className="space-y-8">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 font-sans">
                    <div>
                        <h1 className="text-4xl font-display italic text-white mb-2">Boutique <span className="gold-text-gradient">Archive</span></h1>
                        <p className="text-white/30 uppercase tracking-widest text-[10px]">Manage the Maison's rare essences</p>
                    </div>
                    <button 
                        onClick={() => {
                            setEditingProduct(null);
                            setNewProductName('');
                            setNewProductPrice('');
                            setNewProductCategory('Floral');
                            setNewProductDescription('');
                            setNewProductImage('');
                            setUploadError('');
                            setIsAddingProduct(true);
                        }}
                        className="px-8 py-4 bg-gold text-black font-extrabold uppercase tracking-widest text-[10px] rounded-sm flex items-center gap-3 transition-all hover:shadow-[0_0_30px_rgba(212,175,55,0.4)]"
                    >
                        <Plus size={16} />
                        New Creation
                    </button>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 mb-8 font-sans">
                    <div className="flex-1 relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={16} />
                        <input 
                            type="text" 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search boutique collection (e.g. Amber, Floral, Oud)..." 
                            className="w-full bg-white/5 border border-white/10 rounded-sm pl-12 pr-6 py-4 text-white text-xs outline-none focus:border-gold transition-colors font-sans"
                        />
                        {searchTerm && (
                            <button 
                                onClick={() => setSearchTerm('')}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
                            >
                                <X size={14} />
                            </button>
                        )}
                    </div>
                    
                    {/* Category Filter Pills */}
                    <div className="flex flex-wrap gap-2 items-center">
                        {['All', 'Orient', 'Fresh', 'Floral', 'Majestic', 'Woody'].map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`px-4 py-2 border text-[9px] uppercase tracking-widest font-bold rounded-sm transition-all ${
                                    selectedCategory === cat
                                    ? 'bg-gold/10 text-gold border-gold/40 shadow-[0_0_15px_rgba(212,175,55,0.1)]'
                                    : 'bg-white/5 border-white/5 text-white/40 hover:text-white hover:border-white/10'
                                }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 font-sans">
                    {products.filter((product) => {
                        const matchesSearch = 
                            product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            product.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            (product.description || '').toLowerCase().includes(searchTerm.toLowerCase());
                        const matchesCategory = 
                            selectedCategory === 'All' || 
                            product.category.toLowerCase() === selectedCategory.toLowerCase();
                        return matchesSearch && matchesCategory;
                    }).map((product) => (
                        <div key={product.id} className="bg-white/5 border border-white/5 rounded-sm p-6 group hover:border-gold/30 transition-all font-sans relative">
                            <div className="aspect-[4/5] bg-white/10 rounded-sm overflow-hidden mb-6 relative">
                                <img src={product.image} alt={product.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" referrerPolicy="no-referrer" />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                
                                <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                    <button 
                                        onClick={() => {
                                            setEditingProduct(product);
                                            setNewProductName(product.name);
                                            setNewProductPrice(product.price);
                                            setNewProductCategory(product.category);
                                            setNewProductDescription(product.description || '');
                                            setNewProductImage(product.image);
                                            setIsAddingProduct(true);
                                        }}
                                        className="p-3 bg-black/90 backdrop-blur-md rounded-sm text-gold hover:bg-gold hover:text-black transition-all shadow-lg"
                                        title="Edit Creation"
                                    >
                                        <Edit size={14} />
                                    </button>
                                    {!product.id.startsWith('PROD-') && (
                                        <span className="px-3 py-1 bg-black/85 text-[8px] uppercase tracking-widest text-[#d4af37] border border-gold/20 font-bold rounded-sm select-none flex items-center">
                                            Heritage
                                        </span>
                                    )}
                                    <button 
                                        onClick={() => handleDeleteProduct(product.id, product.name)}
                                        className="p-3 bg-black/90 backdrop-blur-md rounded-sm text-red-500 hover:bg-red-500 hover:text-white transition-all shadow-lg"
                                        title="Delete Creation"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h4 className="text-white font-bold uppercase tracking-widest text-xs group-hover:text-gold transition-colors">{product.name}</h4>
                                    <p className="text-white/30 text-[10px] uppercase tracking-widest mt-1">{product.category}</p>
                                </div>
                                <span className="text-gold font-bold">{product.price}</span>
                            </div>
                            <div className="flex justify-between items-center pt-4 border-t border-white/5">
                                <div className="flex text-gold">
                                    <TrendingUp size={12} className="mr-2" />
                                    <span className="text-[9px] uppercase tracking-widest font-bold">High Demand</span>
                                </div>
                                <div className="flex items-center gap-2 font-mono">
                                    <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                                    <span className="text-[9px] uppercase tracking-widest text-white/40 font-bold">In Stock</span>
                                </div>
                            </div>
                        </div>
                    ))}
                    {products.filter((product) => {
                        const matchesSearch = 
                            product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            product.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            (product.description || '').toLowerCase().includes(searchTerm.toLowerCase());
                        const matchesCategory = 
                            selectedCategory === 'All' || 
                            product.category.toLowerCase() === selectedCategory.toLowerCase();
                        return matchesSearch && matchesCategory;
                    }).length === 0 && (
                        <div className="col-span-full py-20 text-center border border-dashed border-white/5 rounded-sm bg-white/[0.02]">
                            <p className="text-white/40 uppercase tracking-widest text-xs">No Boutique items match your curational filters.</p>
                            <button onClick={() => { setSearchTerm(''); setSelectedCategory('All'); }} className="text-gold mt-4 uppercase tracking-widest text-[9px] font-bold">Reset Filters</button>
                        </div>
                    )}
                </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-8 font-sans">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                    <div>
                        <h1 className="text-4xl font-display italic text-white mb-2">Reservation <span className="gold-text-gradient">Logs</span></h1>
                        <p className="text-white/30 uppercase tracking-widest text-[10px]">Track and refine all noble acquisitions</p>
                    </div>

                    {/* Status Filter */}
                    <div className="flex items-center gap-3">
                        <span className="text-white/30 text-[9px] uppercase tracking-widest font-bold">Status:</span>
                        <div className="flex gap-1 bg-white/5 p-1 rounded-sm border border-white/5">
                            {['All', 'placed', 'confirmed', 'packed', 'shipped', 'delivered'].map((st) => (
                                <button
                                    key={st}
                                    onClick={() => setSelectedOrderStatus(st)}
                                    className={`px-3 py-1.5 rounded-sm text-[8px] uppercase tracking-widest font-bold transition-all ${
                                        selectedOrderStatus === st
                                        ? 'bg-gold text-black'
                                        : 'text-white/40 hover:text-white'
                                    }`}
                                >
                                    {st}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Search Bar */}
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={16} />
                    <input 
                        type="text" 
                        value={orderSearchTerm}
                        onChange={(e) => setOrderSearchTerm(e.target.value)}
                        placeholder="Search reservations by ID, customer name, email..." 
                        className="w-full bg-white/5 border border-white/10 rounded-sm pl-12 pr-6 py-4 text-white text-xs outline-none focus:border-gold transition-colors font-sans"
                    />
                    {orderSearchTerm && (
                        <button 
                            onClick={() => setOrderSearchTerm('')}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
                        >
                            <X size={14} />
                        </button>
                    )}
                </div>

                <div className="bg-white/5 border border-white/5 rounded-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-white/5 text-white/40">
                                <tr>
                                    <th className="px-8 py-6 text-[10px] uppercase tracking-widest font-bold">Identifier</th>
                                    <th className="px-8 py-6 text-[10px] uppercase tracking-widest font-bold">Patron</th>
                                    <th className="px-8 py-6 text-[10px] uppercase tracking-widest font-bold">Status</th>
                                    <th className="px-8 py-6 text-[10px] uppercase tracking-widest font-bold text-center">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {orders.filter((order) => {
                                    const term = orderSearchTerm.toLowerCase();
                                    const matchesSearch = !term || 
                                                          (order.id && order.id.toLowerCase().includes(term)) ||
                                                          (order.customerName && order.customerName.toLowerCase().includes(term)) ||
                                                          (order.customerEmail && order.customerEmail.toLowerCase().includes(term));
                                    const matchesStatus = selectedOrderStatus === 'All' || order.status === selectedOrderStatus;
                                    return matchesSearch && matchesStatus;
                                }).map((order) => (
                                    <tr 
                                        key={order.id} 
                                        onClick={() => setSelectedOrder(order)}
                                        className="hover:bg-white/10 transition-all cursor-pointer group"
                                    >
                                        <td className="px-8 py-8">
                                            <p className="text-white font-mono text-sm mb-1 group-hover:text-gold transition-colors">{order.id}</p>
                                            <p className="text-white/30 text-[9px] uppercase tracking-widest">{order.createdAt?.toDate ? order.createdAt.toDate().toLocaleDateString() : 'Pending'}</p>
                                        </td>
                                        <td className="px-8 py-8">
                                            <p className="text-white font-bold text-xs uppercase tracking-widest">{order.customerName}</p>
                                            <p className="text-white/30 text-[9px] uppercase tracking-widest">{order.customerEmail}</p>
                                        </td>
                                        <td className="px-8 py-8" onClick={(e) => e.stopPropagation()}>
                                            <select 
                                                value={order.status}
                                                onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                                                className={`bg-black border border-white/10 text-[9px] uppercase tracking-widest font-bold px-4 py-2 rounded-full outline-none focus:border-gold transition-all ${
                                                    order.status === 'shipped' ? 'text-blue-400 border-blue-400/20' :
                                                    order.status === 'packed' ? 'text-amber-400 border-amber-400/20' :
                                                    order.status === 'delivered' ? 'text-green-400 border-green-400/20' :
                                                    'text-gold border-gold/20'
                                                }`}
                                            >
                                                <option value="placed">Placed</option>
                                                <option value="confirmed">Confirmed</option>
                                                <option value="packed">Packed</option>
                                                <option value="shipped">Shipped</option>
                                                <option value="delivered">Delivered</option>
                                            </select>
                                        </td>
                                        <td className="px-8 py-8 text-center" onClick={(e) => { e.stopPropagation(); setSelectedOrder(order); }}>
                                            <button className="text-white/20 hover:text-gold transition-colors text-xs uppercase tracking-widest font-bold flex items-center justify-center gap-1.5 mx-auto">
                                                <MoreVertical size={16} />
                                                <span>Inspect Ledger</span>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {orders.filter((order) => {
                                    const term = orderSearchTerm.toLowerCase();
                                    const matchesSearch = !term || 
                                                          (order.id && order.id.toLowerCase().includes(term)) ||
                                                          (order.customerName && order.customerName.toLowerCase().includes(term)) ||
                                                          (order.customerEmail && order.customerEmail.toLowerCase().includes(term));
                                    const matchesStatus = selectedOrderStatus === 'All' || order.status === selectedOrderStatus;
                                    return matchesSearch && matchesStatus;
                                }).length === 0 && (
                                    <tr>
                                        <td colSpan={4} className="py-16 text-center text-white/30 uppercase tracking-widest text-[10px]">
                                            No sovereign reservations correspond to the dynamic filters.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
          )}

          {activeTab === 'customers' && (
            <div className="space-y-8 font-sans animate-fade-in">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                    <div>
                        <h1 className="text-4xl font-display italic text-white mb-2">Royal Circle <span className="gold-text-gradient">Patrons</span></h1>
                        <p className="text-white/30 uppercase tracking-widest text-[10px]">Inducted members of the Maison ledger</p>
                    </div>
                    
                    {/* Sort Selector */}
                    <div className="flex items-center gap-3 font-sans">
                        <span className="text-white/30 text-[9px] uppercase tracking-widest font-bold">Sort By:</span>
                        <select
                            value={patronSortBy}
                            onChange={(e) => setPatronSortBy(e.target.value as any)}
                            className="bg-zinc-900 border border-white/10 text-white text-[9px] uppercase tracking-widest font-bold px-4 py-2 rounded-sm focus:border-gold outline-none cursor-pointer font-sans"
                        >
                            <option value="spend">Total Sovereign Spend</option>
                            <option value="orders">Total Curation Orders</option>
                            <option value="name">Alphabetical Name</option>
                        </select>
                    </div>
                </div>

                {/* Search input for Patrons */}
                <div className="relative font-sans">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={16} />
                    <input 
                        type="text" 
                        value={patronSearchTerm}
                        onChange={(e) => setPatronSearchTerm(e.target.value)}
                        placeholder="Search patrons by name, email, or telephone..." 
                        className="w-full bg-white/5 border border-white/10 rounded-sm pl-12 pr-6 py-4 text-white text-xs outline-none focus:border-gold transition-colors font-sans"
                    />
                    {patronSearchTerm && (
                        <button 
                            onClick={() => setPatronSearchTerm('')}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
                        >
                            <X size={14} />
                        </button>
                    )}
                </div>

                {/* Table list of patrons */}
                <div className="bg-white/5 border border-white/5 rounded-sm overflow-hidden font-sans">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-white/5">
                                <tr>
                                    <th className="px-8 py-5 text-[10px] uppercase tracking-widest text-white/30 font-bold">Patron Credentials</th>
                                    <th className="px-8 py-5 text-[10px] uppercase tracking-widest text-white/30 font-bold">Loyalty Status Tier</th>
                                    <th className="px-8 py-5 text-[10px] uppercase tracking-widest text-white/30 font-bold text-center">Curations Secured</th>
                                    <th className="px-8 py-5 text-[10px] uppercase tracking-widest text-white/30 font-bold">Last Sighting</th>
                                    <th className="px-8 py-5 text-[10px] uppercase tracking-widest text-white/30 font-bold text-right font-serif">Sovereign Investment</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {enrichedPatrons.filter(p => {
                                    const term = patronSearchTerm.toLowerCase();
                                    return !term || 
                                           p.name.toLowerCase().includes(term) || 
                                           p.email.toLowerCase().includes(term) || 
                                           p.phone.includes(term);
                                }).sort((a, b) => {
                                    if (patronSortBy === 'spend') {
                                        return b.totalSpend - a.totalSpend;
                                    } else if (patronSortBy === 'orders') {
                                        return b.totalOrders - a.totalOrders;
                                    } else {
                                        return a.name.localeCompare(b.name);
                                    }
                                }).map((patron, idx) => {
                                    // Determine loyalty tier
                                    let tierLabel = 'Legacy Member';
                                    let tierStyle = 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20';
                                    if (patron.totalSpend >= 100000) {
                                        tierLabel = 'Crown Sovereign';
                                        tierStyle = 'bg-purple-500/15 text-purple-300 border-purple-300/30';
                                    } else if (patron.totalSpend >= 50000) {
                                        tierLabel = 'Grand Patron';
                                        tierStyle = 'bg-yellow-500/15 text-gold border-gold/45 shadow-[0_0_15px_rgba(212,175,55,0.15)]';
                                    } else if (patron.totalSpend >= 20000) {
                                        tierLabel = 'Boutique Connoisseur';
                                        tierStyle = 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
                                    }

                                    return (
                                        <tr key={idx} className="hover:bg-white/[0.02] transition-colors">
                                            <td className="px-8 py-6">
                                                <p className="text-white font-bold text-xs uppercase tracking-widest">{patron.name}</p>
                                                <div className="flex flex-col sm:flex-row gap-1 sm:gap-4 mt-1 font-mono text-[9px] text-white/30">
                                                    <span>{patron.email}</span>
                                                    <span className="hidden sm:inline text-white/10">|</span>
                                                    <span>{patron.phone}</span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <span className={`px-4 py-1.5 border rounded-full text-[8px] uppercase tracking-widest font-extrabold ${tierStyle}`}>
                                                    {tierLabel}
                                                </span>
                                            </td>
                                            <td className="px-8 py-6 text-center text-white/80 font-bold font-mono text-xs">
                                                {patron.totalOrders}
                                            </td>
                                            <td className="px-8 py-6 text-white/40 text-xs">
                                                {patron.lastOrderDate?.toDate 
                                                    ? patron.lastOrderDate.toDate().toLocaleDateString() 
                                                    : patron.lastOrderDate instanceof Date 
                                                        ? patron.lastOrderDate.toLocaleDateString()
                                                        : 'Pending registration'}
                                            </td>
                                            <td className="px-8 py-6 text-right text-gold font-bold font-serif text-sm">
                                                ₹{patron.totalSpend.toLocaleString('en-IN')}
                                            </td>
                                        </tr>
                                    );
                                })}
                                {enrichedPatrons.filter(p => {
                                    const term = patronSearchTerm.toLowerCase();
                                    return !term || 
                                           p.name.toLowerCase().includes(term) || 
                                           p.email.toLowerCase().includes(term) || 
                                           p.phone.includes(term);
                                }).length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="py-16 text-center text-white/30 uppercase tracking-widest text-[10px]">
                                            No sovereign patrons correspond to the search ledger index.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
          )}

          {activeTab === 'inquiries' && (
            <div className="space-y-8 font-sans animate-fade-in">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                    <div>
                        <h1 className="text-4xl font-display italic text-white mb-2">Bespoke <span className="gold-text-gradient">Inquiries</span></h1>
                        <p className="text-white/30 uppercase tracking-widest text-[10px]">Private consultations and message registries from visitors</p>
                    </div>
                </div>

                {/* Search input for Inquiries */}
                <div className="relative font-sans">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={16} />
                    <input 
                        type="text" 
                        value={inquirySearchTerm}
                        onChange={(e) => setInquirySearchTerm(e.target.value)}
                        placeholder="Search inquiries by patron name, email, or message contents..." 
                        className="w-full bg-white/5 border border-white/10 rounded-sm pl-12 pr-6 py-4 text-white text-xs outline-none focus:border-gold transition-colors font-sans"
                    />
                    {inquirySearchTerm && (
                        <button 
                            onClick={() => setInquirySearchTerm('')}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
                        >
                            <X size={14} />
                        </button>
                    )}
                </div>

                {/* Table list of inquiries */}
                <div className="bg-white/5 border border-white/5 rounded-sm overflow-hidden font-sans">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-white/5 font-sans">
                                <tr>
                                    <th className="px-8 py-5 text-[10px] uppercase tracking-widest text-white/30 font-bold">Patron Credentials</th>
                                    <th className="px-8 py-5 text-[10px] uppercase tracking-widest text-white/30 font-bold">Sovereign Contact</th>
                                    <th className="px-8 py-5 text-[10px] uppercase tracking-widest text-white/30 font-bold">Received Date</th>
                                    <th className="px-8 py-5 text-[10px] uppercase tracking-widest text-white/30 font-bold">Bespoke Inquiry detail</th>
                                    <th className="px-8 py-5 text-[10px] uppercase tracking-widest text-white/30 font-bold text-right pr-4">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5 font-sans">
                                {inquiries.filter((item) => {
                                    const term = inquirySearchTerm.toLowerCase();
                                    return !term || 
                                           (item.name && item.name.toLowerCase().includes(term)) || 
                                           (item.email && item.email.toLowerCase().includes(term)) ||
                                           (item.phone && item.phone.includes(term)) ||
                                           (item.message && item.message.toLowerCase().includes(term));
                                }).map((inquiry) => {
                                    const formattedDate = inquiry.createdAt?.toDate 
                                        ? inquiry.createdAt.toDate().toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
                                        : inquiry.createdAt instanceof Date 
                                            ? inquiry.createdAt.toLocaleString()
                                            : 'Sovereign Sighting';

                                    return (
                                        <tr key={inquiry.id} className="hover:bg-white/[0.02] transition-colors group">
                                            <td className="px-8 py-6">
                                                <div className="text-white font-bold text-sm tracking-wide">{inquiry.name}</div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="text-zinc-300 text-xs font-mono">{inquiry.email}</div>
                                                {inquiry.phone && (
                                                    <div className="text-white/35 text-[10px] uppercase tracking-wider mt-1 font-mono">{inquiry.phone}</div>
                                                )}
                                            </td>
                                            <td className="px-8 py-6 text-white/40 text-xs font-mono">
                                                {formattedDate}
                                            </td>
                                            <td className="px-8 py-6 max-w-md">
                                                <p className="text-white/80 text-xs leading-relaxed break-words whitespace-pre-wrap">{inquiry.message}</p>
                                            </td>
                                            <td className="px-8 py-6 text-right font-sans">
                                                <button 
                                                    onClick={() => handleDeleteInquiry(inquiry.id, inquiry.name)}
                                                    className="w-10 h-10 inline-flex items-center justify-center rounded-sm text-red-400 hover:text-red-300 hover:bg-red-950/20 border border-transparent hover:border-red-500/20 transition-all font-sans mr-4"
                                                    title="Purge Inquiry"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                                {inquiries.filter((item) => {
                                    const term = inquirySearchTerm.toLowerCase();
                                    return !term || 
                                           (item.name && item.name.toLowerCase().includes(term)) || 
                                           (item.email && item.email.toLowerCase().includes(term)) ||
                                           (item.phone && item.phone.includes(term)) ||
                                           (item.message && item.message.toLowerCase().includes(term));
                                }).length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="py-20 text-center text-white/30 uppercase tracking-widest text-[10px]">
                                            No bespoke inquiries correspond to the quest.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-8 font-sans animate-fade-in text-white">
              {/* Header block */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-white/5 pb-6">
                <div>
                  <h1 className="text-4xl font-display italic text-white mb-2">
                    Notification <span className="gold-text-gradient">Registry</span>
                  </h1>
                  <p className="text-white/30 uppercase tracking-widest text-[10px]">
                    Real-time alerts and detailed order dispatch logs
                  </p>
                </div>
                
                <div className="flex flex-wrap items-center gap-3">
                  {/* Luxury sound control toggle */}
                  <button
                    onClick={() => setIsMuted(prev => !prev)}
                    className={`px-4 py-2 border rounded-sm text-[10px] uppercase tracking-widest font-bold flex items-center gap-2 transition-all ${
                      isMuted 
                        ? 'bg-zinc-900 border-white/10 text-white/40 hover:text-white/70' 
                        : 'bg-gold/10 border-gold/20 text-gold hover:bg-gold/20'
                    }`}
                    title={isMuted ? "Unmute sensory chimes" : "Mute sensory chimes"}
                  >
                    {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                    Chime: {isMuted ? 'Muted' : 'Acoustics On'}
                  </button>

                  <button
                    onClick={markAllNotificationsAsRead}
                    disabled={unreadCount === 0}
                    className="px-4 py-2 bg-white/5 border border-white/10 hover:border-gold/30 hover:bg-white/10 text-white text-[10px] uppercase tracking-widest font-bold rounded-sm transition-all disabled:opacity-30 disabled:pointer-events-none"
                  >
                    Mark All Read
                  </button>
                  
                  <button
                    onClick={clearAllNotifications}
                    disabled={adminNotifications.length === 0}
                    className="px-4 py-2 bg-red-950/20 border border-red-500/10 hover:border-red-500/30 hover:bg-red-950/30 text-red-400 text-[10px] uppercase tracking-widest font-bold rounded-sm transition-all disabled:opacity-30 disabled:pointer-events-none"
                  >
                    Purge History
                  </button>
                </div>
              </div>

              {adminNotifications.length === 0 ? (
                /* Glowing Empty state representing complete safety */
                <div className="text-center py-24 bg-zinc-900/40 border border-white/5 rounded-sm relative overflow-hidden group">
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-gold/5 blur-3xl rounded-full pointer-events-none" />
                  <div className="w-16 h-16 rounded-full bg-zinc-950 border border-white/5 flex items-center justify-center mx-auto mb-6 relative">
                    <Bell className="text-white/20" size={24} />
                    <span className="absolute top-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-zinc-950 animate-pulse" />
                  </div>
                  <h3 className="font-serif italic text-white text-lg mb-2">Boutique Ledgers Pristine</h3>
                  <p className="text-white/30 text-xs uppercase tracking-widest max-w-md mx-auto leading-relaxed">
                    No new fragrance reservation alerts are currently pending. The automated dispatch gateway is monitoring in real-time.
                  </p>
                </div>
              ) : (
                /* Master-Detail Grid */
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  {/* Left Column - Notifications list (lg:col-span-5) */}
                  <div className="lg:col-span-5 space-y-3 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
                    <p className="text-[9px] uppercase tracking-[0.2em] font-extrabold text-white/30 mb-2">
                      Notification History List ({adminNotifications.length})
                    </p>
                    {adminNotifications.map((n) => {
                      const isSelected = selectedNotificationId === n.id;
                      return (
                        <div
                          key={n.id}
                          onClick={() => {
                            setSelectedNotificationId(n.id);
                            markNotificationAsRead(n.id);
                          }}
                          className={`p-5 rounded-sm border cursor-pointer text-left transition-all duration-300 relative group overflow-hidden ${
                            isSelected 
                              ? 'bg-gold/5 border-gold/30 shadow-[0_0_15px_rgba(212,175,55,0.05)]' 
                              : n.read 
                                ? 'bg-zinc-950/60 border-white/5 hover:border-white/10' 
                                : 'bg-zinc-900/80 border-white/10 hover:border-gold/20'
                          }`}
                        >
                          {/* Left boundary glow accent */}
                          {!n.read && (
                            <span className="absolute left-0 top-0 bottom-0 w-1 bg-gold" />
                          )}
                          
                          <div className="flex justify-between items-start gap-2 mb-2">
                            <span className={`text-[10px] font-mono uppercase tracking-widest ${isSelected ? 'text-gold font-bold' : 'text-white/60'}`}>
                              Order {n.orderId}
                            </span>
                            <div className="flex items-center gap-2">
                              <span className="text-[9px] text-white/30">
                                {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                              <button
                                onClick={(e) => deleteNotification(n.id, e)}
                                className="text-white/20 hover:text-red-400 p-1 rounded transition-colors"
                                title="Dismiss notification"
                              >
                                <X size={12} />
                              </button>
                            </div>
                          </div>

                          <h4 className="text-xs text-white font-semibold mb-1 font-sans">
                            {n.customerName}
                          </h4>
                          
                          <div className="flex justify-between items-center text-[10px] mt-3">
                            <span className="text-white/40 font-mono">
                              {n.items.length} {n.items.length === 1 ? 'essence' : 'essences'}
                            </span>
                            <span className="text-gold font-bold font-mono">
                              ₹{Number(n.totalAmount).toLocaleString("en-IN")}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Right Column - Selected Notification Details (lg:col-span-7) */}
                  <div className="lg:col-span-7">
                    {(() => {
                      const selectedNotify = adminNotifications.find(n => n.id === selectedNotificationId);
                      if (!selectedNotify) {
                        return (
                          <div className="border border-white/5 bg-zinc-950/40 p-12 text-center rounded-sm">
                            <Eye className="text-white/10 mx-auto mb-4" size={24} />
                            <p className="text-white/30 text-xs uppercase tracking-widest font-medium">
                              Select a notification dispatch to inspect details
                            </p>
                          </div>
                        );
                      }

                      return (
                        <div className="border border-white/5 bg-zinc-900/40 rounded-sm overflow-hidden animate-fade-in relative">
                          {/* Elegant gold corner badge */}
                          <div className="absolute top-0 right-0 py-1.5 px-3 bg-gold/10 border-b border-l border-gold/20 text-gold text-[8px] uppercase tracking-[0.2em] font-extrabold font-mono">
                            Reserved System Log
                          </div>

                          {/* Detail body */}
                          <div className="p-8 space-y-6 text-left">
                            {/* Title banner */}
                            <div>
                              <span className="text-gold text-[9px] uppercase tracking-[0.25em] font-extrabold font-mono block mb-1">
                                Luxury Olfactory Acquisition Alert
                              </span>
                              <h3 className="text-2xl font-serif italic text-white flex items-center gap-3">
                                {selectedNotify.customerName}
                              </h3>
                              <p className="text-white/30 text-[9px] uppercase tracking-widest font-mono mt-1">
                                Order Reference ID: {selectedNotify.orderId} • Logged on {new Date(selectedNotify.createdAt).toLocaleString()}
                              </p>
                            </div>

                            {/* Client Profiler Details Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-zinc-950/60 p-6 border border-white/5 rounded-sm">
                              <div className="space-y-1.5">
                                <span className="text-[9px] uppercase tracking-widest text-white/30 font-bold block">VIP Patron Profile</span>
                                <p className="text-xs text-white font-bold">{selectedNotify.customerName}</p>
                                <p className="text-xs text-white/50 font-mono">{selectedNotify.customerEmail}</p>
                                <p className="text-xs text-white/50 font-mono">{selectedNotify.customerPhone}</p>
                              </div>

                              <div className="space-y-1.5">
                                <span className="text-[9px] uppercase tracking-widest text-white/30 font-bold block">Delivery Destination Node</span>
                                <p className="text-xs text-white/70 leading-relaxed font-sans uppercase tracking-[0.05em]">{selectedNotify.shippingAddress}</p>
                              </div>

                              {/* Direct action shortcuts for quick handling */}
                              <div className="md:col-span-2 pt-3 border-t border-white/5 flex flex-wrap gap-3">
                                <a
                                  href={`https://wa.me/${selectedNotify.customerPhone.replace(/\D/g, "")}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-3 py-1.5 bg-green-500/10 border border-green-500/20 hover:bg-green-500/25 text-green-400 text-[9px] uppercase tracking-widest font-extrabold rounded-sm transition-all"
                                >
                                  💬 Contact via WhatsApp
                                </a>
                                <a
                                  href={`tel:${selectedNotify.customerPhone}`}
                                  className="px-3 py-1.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white text-[9px] uppercase tracking-widest font-extrabold rounded-sm transition-all"
                                >
                                  📞 Call phone line
                                </a>
                                <a
                                  href={`mailto:${selectedNotify.customerEmail}`}
                                  className="px-3 py-1.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white text-[9px] uppercase tracking-widest font-extrabold rounded-sm transition-all"
                                >
                                  ✉️ Dispatch Direct Email
                                </a>
                              </div>
                            </div>

                            {/* sensory package products details */}
                            <div className="space-y-3">
                              <span className="text-[9px] uppercase tracking-widest text-white/30 font-bold block">
                                Reserved Sensory Artifacts Content
                              </span>
                              
                              <div className="space-y-2">
                                {selectedNotify.items.map((item: any, idx: number) => (
                                  <div key={idx} className="flex justify-between items-center bg-zinc-950/20 p-4 border border-white/5 rounded-sm relative group overflow-hidden">
                                    <div className="flex items-center gap-4">
                                      {item.image ? (
                                        <div className="w-10 h-10 bg-zinc-950 border border-white/10 p-1 flex items-center justify-center rounded-sm">
                                          <img 
                                            src={item.image} 
                                            alt={item.name} 
                                            referrerPolicy="no-referrer"
                                            className="max-w-full max-h-full object-contain"
                                          />
                                        </div>
                                      ) : (
                                        <div className="w-10 h-10 bg-zinc-950 border border-white/10 flex items-center justify-center text-gold/30 rounded-sm">
                                          <ShoppingBag size={16} />
                                        </div>
                                      )}
                                      <div>
                                        <h4 className="text-xs text-white/90 font-bold uppercase tracking-wide">{item.name}</h4>
                                        <span className="text-[9px] text-white/40 font-mono">
                                          Qty: {item.quantity} units • ₹{Number(item.price).toLocaleString("en-IN")} each
                                        </span>
                                      </div>
                                    </div>
                                    <span className="text-xs text-gold font-mono font-bold">
                                      ₹{(Number(item.price) * item.quantity).toLocaleString("en-IN")}
                                    </span>
                                  </div>
                                ))}
                              </div>

                              {/* Presentation case note */}
                              <div className="p-4 bg-gold/5 border border-gold/10 rounded-sm flex items-start gap-3 mt-4">
                                <Gift className="text-gold mt-0.5 shrink-0" size={14} />
                                <p className="text-[10px] text-white/60 leading-relaxed italic">
                                  Sensory package curated inside signature black satin luxury presentation casket with complimentary private archives discovery vial choice.
                                </p>
                              </div>
                            </div>

                            {/* accounting sub-total and pricing summary */}
                            <div className="border-t border-white/5 pt-4 space-y-2">
                              <div className="flex justify-between text-[10px] text-white/40">
                                <span>Curations Subtotal</span>
                                <span className="font-mono">₹{Number(selectedNotify.totalAmount).toLocaleString("en-IN")}</span>
                              </div>
                              <div className="flex justify-between text-[10px] text-white/40">
                                <span>Bespoke Dispatch Casket Service</span>
                                <span className="text-green-400 font-extrabold uppercase tracking-widest text-[9px] font-mono">COMPLIMENTARY</span>
                              </div>
                              <div className="flex justify-between text-xs text-white border-t border-white/5 pt-3">
                                <span className="uppercase tracking-widest font-extrabold text-[10px] text-gold">Total Yield Investment</span>
                                <span className="font-mono text-gold font-bold text-sm">
                                  ₹{Number(selectedNotify.totalAmount).toLocaleString("en-IN")}
                                </span>
                              </div>
                            </div>

                            {/* Direct Action triggers */}
                            <div className="pt-4 border-t border-white/5 flex gap-4">
                              <button
                                onClick={() => handleViewNotificationOrder(selectedNotify)}
                                className="flex-1 py-3 bg-gold hover:bg-gold/90 text-black text-[10px] uppercase tracking-widest font-extrabold rounded-sm transition-all duration-300 hover:shadow-[0_0_20px_rgba(212,175,55,0.2)]"
                              >
                                🗺️ Locate reservation inside system logs
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Modal - Add/Edit Product */}
      <AnimatePresence>
        {isAddingProduct && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setIsAddingProduct(false);
                setEditingProduct(null);
              }}
              className="absolute inset-0 bg-black/80 backdrop-blur-md" 
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-zinc-900 border border-white/10 p-10 rounded-sm shadow-2xl"
            >
              <button 
                onClick={() => {
                  setIsAddingProduct(false);
                  setEditingProduct(null);
                }}
                className="absolute top-8 right-8 text-white/30 hover:text-white"
              >
                <X size={24} />
              </button>
              <h2 className="text-3xl font-display italic text-white mb-6">
                {editingProduct ? 'Refine Scent' : 'Curate New'} <span className="gold-text-gradient">{editingProduct ? 'Architecture' : 'Creation'}</span>
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8 overflow-y-auto max-h-[60vh] pr-2">
                <div className="space-y-4">
                    <div>
                        <label className="block text-[9px] uppercase tracking-[0.2em] text-white/40 mb-2 font-bold">Fragrance Name</label>
                        <input 
                            type="text" 
                            value={newProductName}
                            onChange={(e) => setNewProductName(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-sm px-5 py-3.5 text-white text-xs outline-none focus:border-gold transition-colors" 
                            placeholder="e.g. Royal Amber" 
                        />
                    </div>
                    <div>
                        <label className="block text-[9px] uppercase tracking-[0.2em] text-white/40 mb-2 font-bold">Investment (Price)</label>
                        <input 
                            type="text" 
                            value={newProductPrice}
                            onChange={(e) => setNewProductPrice(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-sm px-5 py-3.5 text-white text-xs outline-none focus:border-gold transition-colors" 
                            placeholder="e.g. ₹19,500" 
                        />
                    </div>
                    <div>
                        <label className="block text-[9px] uppercase tracking-[0.2em] text-white/40 mb-2 font-bold">Aroma Category</label>
                        <select 
                            value={newProductCategory}
                            onChange={(e) => setNewProductCategory(e.target.value)}
                            className="w-full bg-[#111] border border-white/10 rounded-sm px-5 py-3.5 text-white text-xs outline-none focus:border-gold transition-colors uppercase tracking-widest text-[10px] font-bold"
                        >
                            <option value="Oriental">Oriental</option>
                            <option value="Floral">Floral</option>
                            <option value="Fresh">Fresh</option>
                            <option value="Majestic">Majestic</option>
                            <option value="Woody">Woody</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-[9px] uppercase tracking-[0.2em] text-white/40 mb-2 font-bold">Essence Alchemy (Description)</label>
                        <textarea 
                            value={newProductDescription}
                            onChange={(e) => setNewProductDescription(e.target.value)}
                            rows={3}
                            className="w-full bg-white/5 border border-white/10 rounded-sm px-5 py-3.5 text-white text-xs outline-none focus:border-gold transition-colors resize-none" 
                            placeholder="Describe the blend of rare essences..." 
                        />
                    </div>
                </div>
                <div className="flex flex-col">
                   <label className="block text-[9px] uppercase tracking-[0.2em] text-white/40 mb-2 font-bold">Image Blueprint</label>
                   
                   <input 
                       type="file" 
                       className="hidden-file-input hidden" 
                       id="cloudinary-file-input"
                       accept="image/*"
                       onChange={handleImageUpload}
                   />
                   
                   <label 
                       htmlFor="cloudinary-file-input"
                       className="w-full flex-1 aspect-[4/5] bg-white/5 border border-dashed border-white/10 rounded-sm flex flex-col items-center justify-center text-white/20 hover:text-gold hover:border-gold/30 transition-all cursor-pointer relative overflow-hidden p-4 group"
                   >
                        {newProductImage ? (
                            <>
                                <img src={newProductImage} alt="Premium Blueprint Preview" className="absolute inset-0 w-full h-full object-cover group-hover:opacity-45 transition-opacity" />
                                <div className="absolute inset-0 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/75">
                                   <Image size={24} className="text-gold mb-2" />
                                   <span className="text-[10px] uppercase tracking-widest text-gold font-bold">Swap Aesthetic</span>
                                </div>
                            </>
                        ) : isUploading ? (
                            <div className="text-center p-4">
                                <div className="w-10 h-10 border-2 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                                <span className="text-[10px] uppercase tracking-widest text-gold font-bold animate-pulse">Uploading to Cloud...</span>
                            </div>
                        ) : (
                            <>
                                <CloudLightning size={32} className="mb-4 text-white/15 group-hover:text-gold transition-colors" />
                                <span className="text-[10px] uppercase tracking-widest font-bold text-white/45 group-hover:text-white transition-colors mb-2">Cloudinary Upload</span>
                                <span className="text-[8px] uppercase tracking-widest text-white/20 text-center leading-relaxed">Select high-fidelity aesthetic portrait</span>
                            </>
                        )}
                   </label>

                   {!getCloudinaryConfig().isConfigured && (
                       <span className="text-[8px] text-amber-500/80 uppercase tracking-widest font-semibold mt-3 text-center leading-relaxed bg-amber-500/5 p-2 border border-amber-500/10 rounded-sm">
                           ☁️ Cloudinary is in local fallback mode. Define VITE_CLOUDINARY_CLOUD_NAME & VITE_CLOUDINARY_UPLOAD_PRESET to enable active Cloud storage!
                       </span>
                   )}

                   {uploadError && (
                       <span className="text-[7px] text-red-400 uppercase tracking-widest mt-2 block break-words border-t border-white/5 pt-2 max-w-full">
                           {uploadError}
                       </span>
                   )}
                </div>
              </div>

              <div className="flex gap-4">
                <button 
                    onClick={handleCreateProduct}
                    disabled={isUploading}
                    className="flex-1 py-5 bg-gold text-black font-extrabold uppercase tracking-widest text-[10px] rounded-sm disabled:opacity-50 transition-all hover:bg-gold/90"
                >
                    {editingProduct ? 'Save Scent Architecture' : 'Initiate Creation'}
                </button>
                <button 
                    onClick={() => {
                        setIsAddingProduct(false);
                        setEditingProduct(null);
                        setUploadError('');
                    }} 
                    className="px-10 py-5 bg-white/5 text-white font-extrabold uppercase tracking-widest text-[10px] rounded-sm hover:bg-white/10 transition-colors"
                >
                    Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* High-Fidelity Patron Reservation Inspect Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 font-sans">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedOrder(null)}
              className="absolute inset-0 bg-black/85 backdrop-blur-md" 
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-2xl bg-zinc-950 border border-gold/15 p-10 rounded-sm shadow-3xl text-left overflow-y-auto max-h-[90vh]"
            >
              <button 
                onClick={() => setSelectedOrder(null)}
                className="absolute top-8 right-8 text-white/30 hover:text-white"
              >
                <X size={20} />
              </button>

              <div className="border-b border-white/5 pb-6 mb-6 font-sans">
                <span className="px-3 py-1 bg-gold/10 text-gold text-[8px] uppercase tracking-widest font-bold border border-gold/20 rounded-sm mb-3 inline-block">
                  Signature Reservation
                </span>
                <h3 className="text-3xl font-display italic text-white font-serif">{selectedOrder.id}</h3>
                <p className="text-white/40 text-[9px] uppercase tracking-widest mt-1">Concluded {selectedOrder.createdAt?.toDate ? selectedOrder.createdAt.toDate().toLocaleString('en-IN') : 'Pending processing'}</p>
              </div>

              {/* Patron Card */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8 font-sans">
                <div>
                  <h4 className="text-white/30 text-[9px] uppercase tracking-widest font-bold mb-3">Patron Credentials</h4>
                  <p className="text-white font-bold text-xs uppercase tracking-widest">{selectedOrder.customerName}</p>
                  <p className="text-white/60 text-xs mt-1 font-mono">{selectedOrder.customerEmail}</p>
                  <p className="text-white/60 text-xs mt-1 font-mono">{selectedOrder.customerPhone || 'N/A'}</p>
                </div>
                <div>
                  <h4 className="text-white/30 text-[9px] uppercase tracking-widest font-bold mb-3">Delivery Destination</h4>
                  <p className="text-[#eee] text-xs leading-relaxed uppercase tracking-wide">{selectedOrder.shippingAddress || 'Digital distribution / Boutique pickup'}</p>
                </div>
              </div>

              {/* Items Card */}
              <div className="mb-8 font-sans">
                <h4 className="text-white/30 text-[9px] uppercase tracking-widest font-bold mb-3">Curated Scent Masterpieces</h4>
                <div className="space-y-4 max-h-48 overflow-y-auto pr-2 border border-white/5 rounded p-4 bg-white/[0.01]">
                  {(selectedOrder.items || []).map((item: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-center bg-white/[0.02] border border-white/5 p-3 rounded-sm font-sans">
                      <div className="flex items-center gap-3">
                        {item.image && (
                          <img src={item.image} alt={item.name} className="w-10 h-10 object-cover rounded-sm border border-white/10" referrerPolicy="no-referrer" />
                        )}
                        <div>
                          <p className="text-white text-xs font-bold uppercase tracking-widest">{item.name}</p>
                          <p className="text-white/40 text-[9px] uppercase tracking-widest font-mono">Quantity: {item.quantity || 1}</p>
                        </div>
                      </div>
                      <span className="text-gold text-xs font-bold font-mono">{item.price}</span>
                    </div>
                  ))}
                  {(!selectedOrder.items || selectedOrder.items.length === 0) && (
                    <div className="flex justify-between items-center bg-white/[0.02] border border-white/5 p-3 rounded-sm">
                      <span className="text-white/60 text-xs uppercase">Premium Scent Curation</span>
                      <span className="text-gold text-xs font-bold font-mono">{selectedOrder.totalAmount ? (typeof selectedOrder.totalAmount === 'number' ? `₹${selectedOrder.totalAmount.toLocaleString('en-IN')}` : selectedOrder.totalAmount) : 'N/A'}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="border-t border-white/5 pt-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 font-sans">
                <div>
                  <span className="text-white/30 text-[9px] uppercase tracking-widest font-bold block mb-1">Curation Ledger Status</span>
                  <select 
                    value={selectedOrder.status}
                    onChange={(e) => {
                      updateOrderStatus(selectedOrder.id, e.target.value);
                      setSelectedOrder({ ...selectedOrder, status: e.target.value });
                    }}
                    className="bg-black border border-gold/30 text-[9px] text-gold uppercase tracking-widest font-bold px-4 py-2.5 rounded-sm outline-none focus:border-gold transition-all"
                  >
                    <option value="placed">Placed</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="packed">Packed</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                  </select>
                </div>

                <div className="text-right sm:text-right w-full sm:w-auto font-sans">
                  <span className="text-white/30 text-[9px] uppercase tracking-widest font-bold block mb-1">Total Sovereign Spend</span>
                  <p className="text-2xl font-serif text-gold font-bold">
                    {typeof selectedOrder.totalAmount === 'number' 
                      ? `₹${selectedOrder.totalAmount.toLocaleString('en-IN')}` 
                      : selectedOrder.totalAmount}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Premium Deletion Confirmation Modal */}
      <AnimatePresence>
        {productToDeleteId && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 font-sans">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setProductToDeleteId(null);
                setProductToDeleteName('');
              }}
              className="absolute inset-0 bg-black/90 backdrop-blur-md" 
            />
            
            {deleteConfirmationStep === 1 ? (
              <motion.div
                key="step-1"
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                className="relative w-full max-w-sm bg-zinc-950 border border-red-500/30 p-10 rounded-sm shadow-3xl text-center"
              >
                <div className="w-16 h-16 bg-red-500/10 border border-red-500/20 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Trash2 size={24} />
                </div>

                <h3 className="text-2xl font-display italic text-white mb-2">Purge <span className="text-red-500">Creation</span></h3>
                <p className="text-white/40 text-[9px] uppercase tracking-widest mb-6">Irrevocable Sovereign Decision</p>

                <p className="text-white/70 text-xs leading-relaxed mb-8">
                  Are you absolutely certain you wish to purge <span className="text-white font-bold uppercase tracking-wider">"{productToDeleteName}"</span> from the Maison's active scent archives?
                </p>

                <div className="flex gap-4">
                  <button
                    onClick={() => setDeleteConfirmationStep(2)}
                    className="flex-1 py-4 bg-red-600 hover:bg-red-700 text-white font-extrabold uppercase tracking-widest text-[10px] rounded-sm transition-all"
                  >
                    Confirm Purge
                  </button>
                  <button 
                    onClick={() => {
                      setProductToDeleteId(null);
                      setProductToDeleteName('');
                    }} 
                    className="flex-1 py-4 bg-white/5 hover:bg-white/10 text-white font-extrabold uppercase tracking-widest text-[10px] border border-white/10 rounded-sm transition-colors"
                  >
                    Sustain Creation
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="step-2"
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                className="relative w-full max-w-sm bg-zinc-950 border border-amber-500/40 p-10 rounded-sm shadow-3xl text-center"
              >
                <div className="w-16 h-16 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CloudLightning size={24} />
                </div>

                <h3 className="text-2xl font-display italic text-white mb-2">Final <span className="text-amber-500">Authorization</span></h3>
                <p className="text-white/40 text-[9px] uppercase tracking-widest mb-6">Critical Safety Gateway</p>

                <p className="text-white/75 text-xs leading-relaxed mb-4">
                  This action cannot be undone. To finalize, confirm that you want to delete this creation from the digital ledger:
                </p>

                <div className="my-6 p-4 bg-red-950/20 border border-red-500/10 rounded-sm text-center">
                  <span className="text-red-400 font-mono font-bold tracking-widest text-[9px] uppercase block mb-1.5">Selected Asset</span>
                  <span className="text-white font-bold text-sm font-display uppercase tracking-wider">
                    "{productToDeleteName}"
                  </span>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={confirmDeleteProduct}
                    className="flex-1 py-4 bg-amber-600 hover:bg-amber-700 text-black font-extrabold uppercase tracking-widest text-[10px] rounded-sm transition-all"
                  >
                    Perm Purge
                  </button>
                  <button 
                    onClick={() => {
                      setProductToDeleteId(null);
                      setProductToDeleteName('');
                      setDeleteConfirmationStep(1);
                    }} 
                    className="flex-1 py-4 bg-white/5 hover:bg-white/10 text-white font-extrabold uppercase tracking-widest text-[10px] border border-white/10 rounded-sm transition-colors"
                  >
                    Abort Purge
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        )}
      </AnimatePresence>

      {/* Premium Inquiry Deletion Confirmation Modal */}
      <AnimatePresence>
        {inquiryToDeleteId && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 font-sans">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setInquiryToDeleteId(null);
                setInquiryToDeleteName('');
              }}
              className="absolute inset-0 bg-black/90 backdrop-blur-md" 
            />
            
            {inquiryDeleteConfirmationStep === 1 ? (
              <motion.div
                key="inquiry-step-1"
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                className="relative w-full max-w-sm bg-zinc-950 border border-red-500/30 p-10 rounded-sm shadow-3xl text-center"
              >
                <div className="w-16 h-16 bg-red-500/10 border border-red-500/20 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Trash2 size={24} />
                </div>

                <h3 className="text-2xl font-display italic text-white mb-2">Purge <span className="text-red-500">Inquiry</span></h3>
                <p className="text-white/40 text-[9px] uppercase tracking-widest mb-6">Irrevocable Sovereign Decision</p>

                <p className="text-white/70 text-xs leading-relaxed mb-8">
                  Are you absolutely certain you wish to purge the bespoke inquiry from patron <span className="text-white font-bold uppercase tracking-wider">"{inquiryToDeleteName}"</span> from the archives?
                </p>

                <div className="flex gap-4">
                  <button
                    onClick={() => setInquiryDeleteConfirmationStep(2)}
                    className="flex-1 py-4 bg-red-600 hover:bg-red-700 text-white font-extrabold uppercase tracking-widest text-[10px] rounded-sm transition-all"
                  >
                    Confirm Purge
                  </button>
                  <button 
                    onClick={() => {
                      setInquiryToDeleteId(null);
                      setInquiryToDeleteName('');
                    }} 
                    className="flex-1 py-4 bg-white/5 hover:bg-white/10 text-white font-extrabold uppercase tracking-widest text-[10px] border border-white/10 rounded-sm transition-colors"
                  >
                    Sustain Inquiry
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="inquiry-step-2"
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                className="relative w-full max-w-sm bg-zinc-950 border border-amber-500/40 p-10 rounded-sm shadow-3xl text-center"
              >
                <div className="w-16 h-16 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CloudLightning size={24} />
                </div>

                <h3 className="text-2xl font-display italic text-white mb-2">Final <span className="text-amber-400">Authorization</span></h3>
                <p className="text-white/40 text-[9px] uppercase tracking-widest mb-6">Critical Safety Gateway</p>

                <p className="text-white/75 text-xs leading-relaxed mb-4">
                  This action cannot be undone. To finalize, confirm that you want to delete this inquiry from the digital ledger:
                </p>

                <div className="my-6 p-4 bg-red-950/20 border border-red-500/10 rounded-sm text-center">
                  <span className="text-red-400 font-mono font-bold tracking-widest text-[9px] uppercase block mb-1.5">Inquiry From</span>
                  <span className="text-white font-bold text-sm font-display uppercase tracking-wider">
                    "{inquiryToDeleteName}"
                  </span>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={confirmDeleteInquiry}
                    className="flex-1 py-4 bg-amber-600 hover:bg-amber-700 text-black font-extrabold uppercase tracking-widest text-[10px] rounded-sm transition-all"
                  >
                    Perm Purge
                  </button>
                  <button 
                    onClick={() => {
                      setInquiryToDeleteId(null);
                      setInquiryToDeleteName('');
                      setInquiryDeleteConfirmationStep(1);
                    }} 
                    className="flex-1 py-4 bg-white/5 hover:bg-white/10 text-white font-extrabold uppercase tracking-widest text-[10px] border border-white/10 rounded-sm transition-colors"
                  >
                    Abort Purge
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        )}
      </AnimatePresence>

      {/* Premium Notification/Alert Modal */}
      <AnimatePresence>
        {alertNotification && (
          <div className="fixed inset-0 z-[130] flex items-center justify-center p-6 font-sans">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setAlertNotification(null)}
              className="absolute inset-0 bg-black/85 backdrop-blur-md" 
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-sm bg-zinc-950 border border-gold/20 p-10 rounded-sm shadow-3xl text-center"
            >
              <div className="w-12 h-12 bg-gold/10 border border-gold/20 text-gold rounded-full flex items-center justify-center mx-auto mb-6">
                <CloudLightning size={18} />
              </div>

              <h3 className="text-xl font-display italic text-white mb-2">Maison <span className="gold-text-gradient">Notice</span></h3>
              <p className="text-white/40 text-[8px] uppercase tracking-widest mb-6">Imperial Ledger Advisory</p>

              <p className="text-white/80 text-xs leading-relaxed mb-8">
                {alertNotification}
              </p>

              <button 
                onClick={() => setAlertNotification(null)} 
                className="w-full py-4 bg-gold text-black font-extrabold uppercase tracking-widest text-[10px] rounded-sm hover:bg-gold/90 transition-colors"
              >
                Acknowledged
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Real-time Order Alert Toast Popup */}
      <AnimatePresence>
        {activeToast && (
          <motion.div
            initial={{ opacity: 0, x: 100, y: 0, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 50, scale: 0.95 }}
            transition={{ type: 'spring', damping: 20, stiffness: 100 }}
            className="fixed top-24 right-8 z-[150] w-full max-w-sm bg-zinc-950/95 border border-gold/30 rounded-sm shadow-2xl p-6 backdrop-blur-xl"
          >
            {/* Top close button */}
            <button
              onClick={() => setActiveToast(null)}
              className="absolute top-4 right-4 text-white/30 hover:text-white transition-colors"
            >
              <X size={16} />
            </button>

            {/* Content block */}
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-gold/15 border border-gold/20 flex items-center justify-center text-gold shrink-0 animate-bounce">
                <Bell size={18} />
              </div>
              
              <div className="text-left space-y-2 flex-1">
                <div>
                  <span className="text-[8px] uppercase tracking-[0.25em] font-extrabold text-gold block">
                    Real-time Reserve Alert
                  </span>
                  <h4 className="text-xs text-white font-bold uppercase tracking-wider font-sans mt-0.5">
                    Order {activeToast.orderId} Created
                  </h4>
                  <p className="text-[9px] text-white/30 uppercase tracking-widest font-mono">
                    Just placed by patron
                  </p>
                </div>

                <div className="bg-white/[0.02] border border-white/5 p-3 rounded-sm space-y-1 font-mono text-[10px]">
                  <p className="text-white font-bold"><span className="text-white/40">Patron:</span> {activeToast.customerName}</p>
                  <p className="text-white"><span className="text-white/40">Phone:</span> {activeToast.customerPhone}</p>
                  <p className="text-white"><span className="text-white/40">Item(s):</span> {activeToast.items.length} {activeToast.items.length === 1 ? 'creation' : 'creations'}</p>
                  <p className="text-gold font-bold"><span className="text-white/40">Yield Value:</span> ₹{Number(activeToast.totalAmount).toLocaleString("en-IN")}</p>
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    onClick={() => {
                      handleViewNotificationOrder(activeToast);
                      setActiveToast(null);
                    }}
                    className="flex-1 py-2.5 bg-gold text-black font-extrabold uppercase tracking-widest text-[9px] rounded-sm hover:bg-gold/90 transition-all text-center"
                  >
                    Inspect
                  </button>
                  <button
                    onClick={() => {
                      // Navigate directly to notification registry tab
                      setActiveTab('notifications');
                      setActiveToast(null);
                    }}
                    className="px-3 py-2.5 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white font-extrabold uppercase tracking-widest text-[9px] rounded-sm border border-white/10 transition-all text-center"
                  >
                    View All
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
