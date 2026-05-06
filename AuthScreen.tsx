import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  auth, 
  signInWithGoogle, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  updateProfile,
  RecaptchaVerifier,
  signInWithPhoneNumber
} from '../lib/firebase';
import { ConfirmationResult, getRedirectResult } from 'firebase/auth';
import { 
  LogIn, 
  UserPlus, 
  Mail, 
  Lock, 
  Phone, 
  ShieldCheck, 
  ArrowRight, 
  Sparkles, 
  ChevronLeft,
  AlertCircle
} from 'lucide-react';

export function AuthScreen() {
  const [mode, setMode] = useState<'login' | 'signup' | 'phone'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'request' | 'verify'>('request');

  useEffect(() => {
    setError(null);
  }, [mode]);

  useEffect(() => {
    async function checkRedirectResult() {
      try {
        const result = await getRedirectResult(auth);
        if (result) {
          console.log('Firebase redirect sign-in result:', result);
        }
      } catch (err: any) {
        console.error('Firebase redirect error:', err);
        setError(err.message || 'Google redirect sign-in failed');
      }
    }

    checkRedirectResult();
  }, []);

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (mode === 'signup') {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName: name });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication');
    } finally {
      setLoading(false);
    }
  };

  const setupRecaptcha = () => {
    if ((window as any).recaptchaVerifier) {
      (window as any).recaptchaVerifier.clear();
    }
    (window as any).recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
      size: 'invisible',
      callback: () => {
        // reCAPTCHA solved, allow signInWithPhoneNumber.
      }
    });
  };

  const handlePhoneRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      setupRecaptcha();
      const appVerifier = (window as any).recaptchaVerifier;
      const formattedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+${phoneNumber}`;
      const result = await signInWithPhoneNumber(auth, formattedPhone, appVerifier);
      setConfirmationResult(result);
      setStep('verify');
    } catch (err: any) {
      setError(err.message || 'Failed to send verification code');
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (confirmationResult) {
        await confirmationResult.confirm(verificationCode);
      }
    } catch (err: any) {
      setError('Invalid verification code');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithGoogle();
    } catch (err: any) {
      console.error('Google sign-in error:', err);
      const message = err?.message ? `${err.message} (${err.code || 'unknown'})` : 'Google sign-in failed';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-black p-8 flex flex-col items-center justify-center">
      <div id="recaptcha-container"></div>
      
      <motion.div 
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-24 h-24 bg-deep-navy rounded-[2.5rem] flex items-center justify-center shadow-2xl shadow-black/30 mb-8 relative overflow-hidden group"
      >
        <div className="absolute inset-0 bg-brand-gold opacity-10 group-hover:scale-110 transition-transform duration-500" />
        <div className="relative flex flex-col items-center">
          <span className="text-4xl font-black text-brand-gold italic tracking-tighter drop-shadow-sm">F</span>
          <div className="flex gap-0.5 mt-[-2px]">
            <div className="w-1 h-2 bg-brand-gold/40 rounded-full" />
            <div className="w-1 h-3 bg-brand-gold/70 rounded-full" />
            <div className="w-1 h-4 bg-brand-gold rounded-full" />
          </div>
        </div>
      </motion.div>

      <div className="w-full max-w-sm space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-black tracking-tighter mb-2 dark:text-white flex items-center justify-center gap-2 text-brand-gold">
            FINOVA
          </h1>
          <p className="text-gray-500 font-medium text-sm">
            TRACK • MANAGE • GROW
          </p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-rose-50 dark:bg-rose-500/10 rounded-2xl flex items-center gap-3 text-rose-600 dark:text-rose-400 text-sm font-medium border border-rose-100 dark:border-rose-500/20"
          >
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p>{error}</p>
          </motion.div>
        )}

        <div className="flex p-1 bg-gray-100 dark:bg-gray-900 rounded-2xl mb-8">
          <button 
            onClick={() => setMode('login')}
            className={`flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${mode === 'login' ? 'bg-white dark:bg-gray-800 shadow-sm text-brand-gold dark:text-brand-gold' : 'text-gray-400'}`}
          >
            Login
          </button>
          <button 
            onClick={() => setMode('signup')}
            className={`flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${mode === 'signup' ? 'bg-white dark:bg-gray-800 shadow-sm text-brand-gold dark:text-brand-gold' : 'text-gray-400'}`}
          >
            Signup
          </button>
          <button 
            onClick={() => setMode('phone')}
            className={`flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${mode === 'phone' ? 'bg-white dark:bg-gray-800 shadow-sm text-brand-gold dark:text-brand-gold' : 'text-gray-400'}`}
          >
            Phone
          </button>
        </div>

        <AnimatePresence mode="wait">
          {mode !== 'phone' ? (
            <motion.form 
              key="email-form"
              initial={{ opacity: 0, x: mode === 'login' ? -10 : 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: mode === 'login' ? 10 : -10 }}
              onSubmit={handleEmailAuth} 
              className="space-y-4"
            >
              {mode === 'signup' && (
                <div className="relative">
                  <UserPlus className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input 
                    type="text" 
                    placeholder="Full Name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-900 border-none rounded-2xl text-sm focus:ring-2 focus:ring-brand-gold/20 outline-none transition-all dark:text-white"
                  />
                </div>
              )}
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input 
                  type="email" 
                  placeholder="Email Address"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-900 border-none rounded-2xl text-sm focus:ring-2 focus:ring-brand-gold/20 outline-none transition-all dark:text-white"
                />
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input 
                  type="password" 
                  placeholder="Password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-900 border-none rounded-2xl text-sm focus:ring-2 focus:ring-brand-gold/20 outline-none transition-all dark:text-white"
                />
              </div>
              <button 
                disabled={loading}
                className="w-full py-5 bg-brand-gold text-deep-navy font-bold rounded-2xl shadow-xl shadow-brand-gold/20 flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50 transition-all"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-deep-navy/30 border-t-deep-navy rounded-full animate-spin" />
                ) : (
                  <>
                    {mode === 'login' ? <LogIn className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
                    {mode === 'login' ? 'Sign In' : 'Create Account'}
                  </>
                )}
              </button>
            </motion.form>
          ) : (
            <motion.form 
              key="phone-form"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              onSubmit={step === 'request' ? handlePhoneRequest : handlePhoneVerify} 
              className="space-y-4"
            >
              <AnimatePresence mode="wait">
                {step === 'request' ? (
                  <motion.div 
                    key="step-request"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="space-y-4"
                  >
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input 
                        type="tel" 
                        placeholder="+91 XXXX XXX XXX"
                        required
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-900 border-none rounded-2xl text-sm focus:ring-2 focus:ring-brand-gold/20 outline-none transition-all dark:text-white"
                      />
                    </div>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="step-verify"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="space-y-4"
                  >
                    <button 
                      type="button"
                      onClick={() => setStep('request')}
                      className="flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-brand-gold transition-colors mb-2"
                    >
                      <ChevronLeft className="w-4 h-4" /> Change Number
                    </button>
                    <div className="relative">
                      <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input 
                        type="text" 
                        placeholder="Enter 6-digit Code"
                        required
                        maxLength={6}
                        value={verificationCode}
                        onChange={(e) => setVerificationCode(e.target.value)}
                        className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-900 border-none rounded-2xl text-sm focus:ring-2 focus:ring-brand-gold/20 outline-none transition-all dark:text-white tracking-[0.5em] font-mono text-lg"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <button 
                disabled={loading}
                className="w-full py-5 bg-black dark:bg-white dark:text-black text-white font-bold rounded-2xl shadow-xl flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50 transition-all"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-current/30 border-t-current rounded-full animate-spin" />
                ) : (
                  <>
                    {step === 'request' ? 'Send Code' : 'Verify & Continue'}
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        <div className="relative py-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-100 dark:border-white/5"></div>
          </div>
          <div className="relative flex justify-center text-xs font-black uppercase tracking-widest text-gray-400">
            <span className="bg-white dark:bg-black px-4">OR CONTINUE WITH</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full flex items-center justify-center gap-3 px-8 py-5 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm font-bold rounded-2xl border border-gray-100 dark:border-white/5 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all shadow-sm disabled:opacity-50"
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="Google" />
          Sign in with Google
        </button>

        <p className="text-center text-[10px] text-gray-400 font-medium px-8 italic">
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
}
