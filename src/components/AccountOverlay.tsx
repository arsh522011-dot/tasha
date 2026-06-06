import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  User, 
  LogOut, 
  Shield, 
  Settings, 
  UserCheck, 
  Eye, 
  EyeOff, 
  Loader2, 
  CheckCheck,
  Lock,
  Mail,
  Sparkles
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../lib/firebase';
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile
} from 'firebase/auth';
import { setCachedAccessToken, GMAIL_SCOPE } from '../lib/workspaceAuth';

interface AccountOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AccountOverlay({ isOpen, onClose }: AccountOverlayProps) {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showDiagnostics, setShowDiagnostics] = useState(false);

  // Email login / register state
  const [emailAuthMode, setEmailAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // Pre-fill email on mount if saved
  useEffect(() => {
    const savedEmail = localStorage.getItem('tasha_remember_email');
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

  // Listen to Auth State Changes
  useEffect(() => {
    if (!isOpen) return;
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, [isOpen]);

  // Escape key and background body scroll prevention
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

  // Federated Google Sign-In
  const handleSignIn = async () => {
    setIsLoading(true);
    setErrorMsg('');
    setShowDiagnostics(false);
    try {
      const provider = new GoogleAuthProvider();
      provider.addScope(GMAIL_SCOPE);
      provider.setCustomParameters({ prompt: 'select_account' });
      const result = await signInWithPopup(auth, provider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        setCachedAccessToken(credential.accessToken);
      }
      onClose(); // Automatically close on successful auth
    } catch (error: any) {
      if (error?.code === 'auth/popup-closed-by-user' || error?.message?.includes('popup-closed-by-user')) {
        console.warn('Sign-In: Popup was closed by user.');
      } else {
        console.error(error);
      }
      const isInvalidCred = error?.code === 'auth/invalid-credential' || error?.message?.includes('auth/invalid-credential');
      const isNetworkError = error?.code === 'auth/network-request-failed' || error?.message?.includes('network-request-failed');
      const isUnauthorizedDomain = error?.code === 'auth/unauthorized-domain' || error?.message?.includes('unauthorized-domain');
      if (isUnauthorizedDomain) {
        setErrorMsg(`Domain Unauthorized (auth/unauthorized-domain). The domain you are visiting ("${window.location.hostname}") is not currently whitelisted in your Firebase Console. Open Firebase Console -> Authentication -> Settings -> Authorized domains -> click "Add domain" and whitelist "${window.location.hostname}".`);
      } else if (isInvalidCred) {
        setShowDiagnostics(true);
        setErrorMsg('Bespoke authorization credential was refused by Firebase security.');
      } else if (isNetworkError) {
        setErrorMsg('Network Connection Blocked (auth/network-request-failed). This is typically caused by browser extensions like Ad-Blockers, Brave Shields, or privacy blocker extensions that intercept connection requests to Google services. Please temporarily disable your ad-blocker or Shields for this page, check that 3rd-party cookies are allowed, and try again.');
      } else if (error?.code === 'auth/popup-closed-by-user') {
        setErrorMsg('The sign-in popup window was closed or blocked. Because the application runs inside a sandboxed preview iframe, browsers often block popups or fail to establish popup-to-iframe communication. To continue, please click the "Open in new window" icon / button in the top-right corner of Google AI Studio to run the app in a standalone tab, or check your browser\'s popup/cookie/redirect settings.');
      } else {
        setErrorMsg(error?.message || 'Authentication unsuccessful. Please confirm popups are permitted.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // E-mail Authentication
  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setShowDiagnostics(false);
    setIsLoading(true);
    
    if (!email || !password) {
      setErrorMsg('Please enter both your email and password credentials.');
      setIsLoading(false);
      return;
    }
    
    if (emailAuthMode === 'register' && !displayName) {
      setErrorMsg('Please enter your full name to proceed.');
      setIsLoading(false);
      return;
    }

    try {
      if (emailAuthMode === 'login') {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        if (rememberMe) {
          localStorage.setItem('tasha_remember_email', email);
        } else {
          localStorage.removeItem('tasha_remember_email');
        }
        setUser(userCredential.user);
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, {
          displayName: displayName
        });
        setUser({ ...userCredential.user, displayName });
      }
      // Reset input fields
      setEmail('');
      setPassword('');
      setDisplayName('');
      setErrorMsg('');
      onClose(); // Seamlessly dismiss modal on success
    } catch (error: any) {
      console.error(error);
      let friendlyMessage = error?.message || 'Authentication failed.';
      const isInvalidCred = error?.code === 'auth/invalid-credential' || error?.message?.includes('auth/invalid-credential');
      
      if (
        error?.code === 'auth/wrong-password' || 
        error?.code === 'auth/user-not-found' || 
        isInvalidCred
      ) {
        friendlyMessage = 'Invalid email or password. If this is a new boutique registry, please make sure you register first or enabled Email/Password provider in the Firebase Console.';
        if (isInvalidCred) {
          setShowDiagnostics(true);
        }
      } else if (error?.code === 'auth/invalid-email') {
        friendlyMessage = 'The entered email address structure is invalid.';
      } else if (error?.code === 'auth/weak-password') {
        friendlyMessage = 'Your credential key is too weak. Ensure it is at least 6 characters.';
      } else if (error?.code === 'auth/email-already-in-use') {
        friendlyMessage = 'An account under this email address is already registered.';
      }
      setErrorMsg(friendlyMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error(error);
    }
  };

  const isAdmin = user && user.email === 'arsh522011@gmail.com';

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 w-full h-screen flex items-center justify-center p-5 overflow-y-auto z-[99999]">
          {/* Glassmorphic Background Blur with Smooth Fade */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="fixed inset-0 bg-black/85 backdrop-blur-xl pointer-events-auto"
            onClick={onClose}
          />

          {/* Centered Luxury Modal Dialog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.93 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.93 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-[100%] sm:max-w-[520px] max-h-[92vh] sm:max-h-[90vh] overflow-y-auto rounded-[24px] bg-zinc-950/90 border border-white/10 p-5 sm:p-9 shadow-[0_25px_65px_rgba(0,0,0,0.9)] no-scrollbar m-2.5 sm:m-auto flex flex-col"
          >
            {/* Elegant Close Button inside Portal */}
            <button
              onClick={onClose}
              className="absolute top-5 right-5 text-white/40 hover:text-gold hover:scale-105 transition-all duration-300 p-2 rounded-full border border-white/5 hover:border-gold/25 focus:outline-none"
              aria-label="Close Portal"
            >
              <X size={15} />
            </button>

            {/* Portal Branding */}
            <div className="mb-6 mt-3 text-center">
              <span className="text-gold uppercase tracking-[0.45em] text-[8px] sm:text-[9px] font-bold block mb-1">
                Maison Tasha Boutique
              </span>
              <h2 className="text-xl sm:text-2xl font-display font-light text-white tracking-widest uppercase">
                {user ? 'Consortium profile' : 'Consortium Access'}
              </h2>
            </div>

            {/* Main Interactive Interface Area */}
            <div className="space-y-6">
              {!user ? (
                /* Curated Luxury Login Interface Card */
                <div className="bg-black/40 border border-[#d4af37]/25 p-5 sm:p-7 rounded-xl relative shadow-[inset_0_0_20px_rgba(212,175,55,0.03)] overflow-hidden">
                  
                  {/* Luxury Corner Accents */}
                  <div className="absolute top-0 left-0 w-6 h-6 border-t border-l border-[#d4af37]/30 rounded-tl-lg pointer-events-none" />
                  <div className="absolute top-0 right-0 w-6 h-6 border-t border-r border-[#d4af37]/30 rounded-tr-lg pointer-events-none" />
                  <div className="absolute bottom-0 left-0 w-6 h-6 border-b border-l border-[#d4af37]/30 rounded-bl-lg pointer-events-none" />
                  <div className="absolute bottom-0 right-0 w-6 h-6 border-b border-r border-[#d4af37]/30 rounded-br-lg pointer-events-none" />

                  {/* Interlocking Aesthetic Logo Badge */}
                  <div className="flex flex-col items-center justify-center mb-6 relative">
                    <div className="relative w-11 h-11 border border-[#d4af37]/30 rotate-45 flex items-center justify-center mb-2 hover:border-[#d4af37]/60 transition-colors duration-500">
                      <div className="absolute inset-1 border border-[#d4af37]/40 rotate-[15deg]"></div>
                      <div className="absolute inset-2 border border-[#d4af37]/50 rotate-[-15deg] flex items-center justify-center">
                        <div className="w-1 h-1 bg-[#f5df9e] rounded-full shadow-[0_0_6px_#ffe285]" />
                      </div>
                    </div>
                  </div>

                  {/* Header labels */}
                  <div className="text-center mb-6">
                    <p className="text-white font-serif italic text-lg sm:text-xl leading-none">
                      {emailAuthMode === 'login' ? 'Private Salon' : 'Noble Invitation'}
                    </p>
                    <p className="uppercase tracking-[0.25em] text-[9px] text-[#ffe39c]/60 mt-1 font-sans font-medium">
                      {emailAuthMode === 'login' ? 'Bespoke Credentials' : 'Create Customer Registry'}
                    </p>
                  </div>

                  {/* Form fields */}
                  <form onSubmit={handleEmailAuth} className="space-y-4">
                    {emailAuthMode === 'register' && (
                      <div className="space-y-1">
                        <label className="text-white/40 uppercase tracking-[0.18em] text-[8px] font-bold block ml-1">
                          Full Name
                        </label>
                        <div className="relative">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20">
                            <User size={12} className="text-gold/60" />
                          </span>
                          <input
                            type="text"
                            required
                            placeholder="Your Noble Name"
                            value={displayName}
                            onChange={(e) => setDisplayName(e.target.value)}
                            className="w-full bg-zinc-950/70 border border-white/10 hover:border-gold/30 focus:border-gold/60 focus:bg-zinc-950 rounded-lg pl-10 pr-4 py-2.5 text-xs text-white placeholder-white/15 tracking-wide focus:outline-none transition-all duration-300 font-sans"
                          />
                        </div>
                      </div>
                    )}

                    <div className="space-y-1">
                      <label className="text-white/40 uppercase tracking-[0.18em] text-[8px] font-bold block ml-1">
                        Email Address
                      </label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20">
                          <Mail size={12} className="text-gold/60" />
                        </span>
                        <input
                          type="email"
                          required
                          placeholder="client@maison.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full bg-zinc-950/70 border border-white/10 hover:border-gold/30 focus:border-gold/60 focus:bg-zinc-950 rounded-lg pl-10 pr-4 py-2.5 text-xs text-white placeholder-white/15 tracking-wide focus:outline-none transition-all duration-300 font-sans"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between items-center ml-1">
                        <label className="text-white/40 uppercase tracking-[0.18em] text-[8px] font-bold block">
                          Secret Code / Password
                        </label>
                      </div>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20">
                          <Lock size={12} className="text-gold/60" />
                        </span>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          minLength={6}
                          placeholder="••••••••"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full bg-zinc-950/70 border border-white/10 hover:border-gold/30 focus:border-gold/60 focus:bg-zinc-950 rounded-lg pl-10 pr-10 py-2.5 text-xs text-white placeholder-white/15 tracking-wide focus:outline-none transition-all duration-300 font-sans"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-gold transition-colors p-1"
                        >
                          {showPassword ? <EyeOff size={13} /> : <Eye size={13} />}
                        </button>
                      </div>
                    </div>

                    {/* Premium Checkbox Block */}
                    <div className="flex items-center justify-between pt-1 pb-2">
                      <label className="flex items-center gap-2 cursor-pointer select-none group">
                        <div className="relative flex items-center">
                          <input
                            type="checkbox"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            className="sr-only"
                          />
                          <div className={`w-3.5 h-3.5 rounded border transition-all duration-200 flex items-center justify-center ${
                            rememberMe 
                              ? 'border-gold bg-gold/10' 
                              : 'border-white/20 group-hover:border-gold/45 bg-zinc-950'
                          }`}>
                            {rememberMe && <CheckCheck size={10} className="text-gold stroke-[3]" />}
                          </div>
                        </div>
                        <span className="text-[9px] uppercase tracking-widest text-white/40 group-hover:text-white/60 transition-colors font-medium">REmember me</span>
                      </label>
                      
                      <button
                        type="button"
                        onClick={() => {
                          setErrorMsg('To safely reset your luxury credentials, reach our master curators at support@tashaperfume.com');
                        }}
                        className="text-[9px] uppercase tracking-widest text-[#d4af37]/75 hover:text-gold transition-colors font-semibold"
                      >
                        forgot password?
                      </button>
                    </div>

                    {/* Luxurious Golden Button with Loading State */}
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full relative py-3 bg-gradient-to-r from-[#b58f32] via-[#f5df9e] to-[#b58f32] border border-[#d4af37]/30 hover:brightness-110 active:scale-[0.99] text-black font-extrabold uppercase tracking-[0.3em] text-[10px] rounded-lg mt-3 shadow-[0_8px_30px_rgba(212,175,55,0.18)] transition-all duration-500 overflow-hidden group flex items-center justify-center disabled:opacity-50 cursor-pointer"
                    >
                      {/* Interactive shine reflection when not loading */}
                      {!isLoading && (
                        <span className="absolute inset-y-0 -left-16 w-12 bg-white/25 skew-x-12 group-hover:translate-x-[480px] transition-transform duration-[1500ms] ease-out pointer-events-none" />
                      )}
                      
                      {isLoading ? (
                        <span className="flex items-center gap-2">
                          <Loader2 size={13} className="animate-spin text-black" />
                          <span>Requesting Entrance...</span>
                        </span>
                      ) : (
                        <span>{emailAuthMode === 'login' ? 'Secure Login' : 'Register Access'}</span>
                      )}
                    </button>
                  </form>

                  {/* Elegant Access Switches */}
                  <div className="mt-5 text-center">
                    <p className="text-[10px] text-white/35 font-sans font-medium">
                      {emailAuthMode === 'login' ? "Don't have an exclusive account?" : "Already part of the archives?"}{' '}
                      <button
                        onClick={() => {
                          setEmailAuthMode(emailAuthMode === 'login' ? 'register' : 'login');
                          setErrorMsg('');
                        }}
                        className="text-[#d4af37] hover:text-[#fff2be] underline underline-offset-4 font-bold uppercase tracking-[0.05em] ml-1 transition-colors"
                      >
                        {emailAuthMode === 'login' ? 'Create Account' : 'Sign In Now'}
                      </button>
                    </p>
                  </div>

                  {/* Federated Google option with modern luxury border */}
                  <div className="mt-5 pt-4 border-t border-white/[0.05] space-y-2">
                    <button
                      onClick={handleSignIn}
                      disabled={isLoading}
                      className="w-full py-2.5 bg-[#050505]/60 hover:bg-white/[0.02] border border-white/10 hover:border-[#d4af37]/35 text-white/50 hover:text-white text-[9px] uppercase tracking-[0.2em] rounded-lg transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 font-sans"
                    >
                      <svg className="w-3.5 h-3.5 fill-current text-[#d4af37]" viewBox="0 0 24 24">
                        <path d="M21.35 11.1h-9.17v2.73h6.51c-.33 1.56-1.56 2.95-3.18 3.5v2.88h5.09c2.98-2.74 4.7-6.79 4.7-11.61 0-.54-.05-1.12-.15-1.5z" />
                        <path d="M12.18 21.43c2.75 0 5.06-.91 6.75-2.48l-5.09-2.88c-.79.53-1.8.85-2.91.85-3.14 0-5.79-2.12-6.74-4.96H1.05v2.98c1.69 3.36 5.17 5.49 9.13 5.49z" />
                        <path d="M5.44 12c-.22-.67-.35-1.39-.35-2.14s.13-1.47.35-2.14V4.73H1.05C.38 6.07 0 7.58 0 9.18s.38 3.11 1.05 4.45l4.39-3.63z" />
                        <path d="M12.18 3.51c1.97 0 3.18.84 3.94 1.56l2.95-2.95C17.3 1.1 14.93 0 12.18 0 8.22 0 4.74 2.13 3.05 5.49l4.39 3.63c.95-2.84 3.6-4.96 6.74-4.96z" />
                      </svg>
                      Federated Google Login
                    </button>


                  </div>

                  {errorMsg && (
                    <div className="text-red-400 font-mono text-[10px] sm:text-xs mt-4 uppercase tracking-wider bg-red-950/40 py-3.5 px-4 border border-red-500/20 rounded-xl leading-relaxed text-center flex flex-col items-center gap-2">
                      <span className="font-sans font-semibold tracking-normal text-white flex items-center gap-1.5 mb-1 text-xs">
                        {showDiagnostics ? '⚠️ Firebase Authentication Notice' : '⚠️ Access Refused'}
                      </span>
                      <p className="normal-case text-zinc-300 tracking-normal text-left sm:text-center font-sans">
                        {errorMsg}
                      </p>
                      
                      {showDiagnostics && (
                        <div className="mt-3 text-left normal-case tracking-normal text-[11px] text-zinc-400 space-y-2.5 border-t border-white/5 pt-3 w-full font-sans">
                          <p className="font-semibold text-zinc-300">How to authorize your "Tasha luxury" project:</p>
                          <ul className="list-decimal list-inside space-y-1.5 text-zinc-400">
                            <li>
                              <strong className="text-gold">Enable Email/Password sign-in</strong>: Go to your Firebase Console → <strong className="text-white">Authentication</strong> → <strong className="text-white">Sign-in method</strong> → Click <strong className="text-gold">Add new provider</strong> → Select <strong className="text-white">Email/Password</strong> and tap save.
                            </li>
                            <li>
                              <strong className="text-gold">Register first</strong>: If you do not have an active credentials registry, click the <strong className="text-white">Create Account</strong> link below to sign up.
                            </li>
                            <li>
                              <strong className="text-gold">Verify Google Sign-In propagation</strong>: If logging in with Google on step 4/5, allow up to 5 minutes for GCP systems to register your newly provisioned client credentials.
                            </li>
                          </ul>
                          <div className="bg-zinc-950/70 p-2 border border-white/5 rounded-md text-[10px] font-mono text-zinc-500">
                            Error Ref: auth/invalid-credential
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                /* Authenticated Member Profile Dashboard */
                <div className="bg-zinc-950/40 border border-white/5 p-5 rounded-xl space-y-4">
                  <div className="flex items-center gap-4 border-b border-white/5 pb-4 mb-2">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt="Profile"
                        className="w-11 h-11 rounded-full border border-[#d4af37]/30"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-11 h-11 bg-gold/5 rounded-full flex items-center justify-center border border-gold/25 text-gold">
                        <UserCheck size={16} />
                      </div>
                    )}
                    <div className="min-w-0 flex-1 text-left">
                      <div className="flex items-center gap-2">
                        <h3 className="text-white font-serif italic text-sm truncate leading-none">
                          {user.displayName || 'Boutique Client'}
                        </h3>
                        {isAdmin ? (
                          <span className="bg-gold/15 border border-[#d4af37]/45 text-[7px] uppercase tracking-widest text-[#ffe39c] px-1.5 py-0.5 rounded font-extrabold font-mono">
                            Director
                          </span>
                        ) : (
                          <span className="bg-white/5 border border-white/10 text-[7px] uppercase tracking-widest text-white/40 px-1.5 py-0.5 rounded font-mono">
                            Member
                          </span>
                        )}
                      </div>
                      <p className="text-white/30 text-[10px] font-mono truncate mt-1 leading-none">{user.email}</p>
                    </div>
                  </div>

                  {/* Dynamic Administrative Actions */}
                  {isAdmin ? (
                    <div className="bg-gold/5 border border-[#d4af37]/20 p-4 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Shield className="text-[#ffd042]" size={13} />
                        <span className="text-white uppercase tracking-widest font-bold text-[8px] font-mono">
                          Director Privileges Enabled
                        </span>
                      </div>
                      <p className="text-white/55 text-[10px] font-sans leading-relaxed mb-4">
                        You hold director credentials. Inspect operations logs, design new fragrance batches inside the vault, and update reservation stages.
                      </p>
                      <button
                        onClick={() => {
                          onClose();
                          navigate('/admin');
                        }}
                        className="w-full py-2.5 bg-gradient-to-r from-[#b58f32] to-[#f5df9e] text-black font-extrabold uppercase tracking-wider text-[9px] rounded-sm flex items-center justify-center gap-2 hover:brightness-110 active:scale-95 transition-all"
                      >
                        <Settings size={11} />
                        Access Director Console
                      </button>
                    </div>
                  ) : (
                    <div className="bg-white/[0.01] border border-white/[0.04] p-4 rounded-lg text-left">
                      <div className="flex items-center gap-2 mb-2">
                        <User className="text-white/40" size={12} />
                        <span className="text-white uppercase tracking-widest font-bold text-[8px] font-sans">
                          Exclusive Client Privileges
                        </span>
                      </div>
                      <ul className="text-white/40 text-[9px] leading-relaxed space-y-1.5 list-disc pl-3 font-sans">
                        <li>Examine high-fidelity limited artisanal batch recipes.</li>
                        <li>Reserve bespoke vials in the private catalog.</li>
                        <li>Update shipment details and live priority tracking.</li>
                      </ul>
                    </div>
                  )}

                  {/* Sign out Panel */}
                  <div className="flex justify-end pt-2">
                    <button
                      onClick={handleSignOut}
                      className="text-white/35 hover:text-white text-[9px] uppercase tracking-widest font-bold py-1 px-3 border border-white/5 hover:border-white/10 rounded-md flex items-center gap-1.5 transition-all font-mono"
                    >
                      <LogOut size={9} />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Archive Footnote */}
            <div className="mt-8 pt-5 border-t border-white/5 text-center text-white/10 text-[8px] uppercase tracking-[0.4em] font-mono select-none">
              Maison Tasha © 1924 - 2026 Archive
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
