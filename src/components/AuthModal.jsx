import { useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Mail,
  Lock,
  User,
  Phone,
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
  Sparkles,
  ShieldCheck,
  Coins,
  CheckCircle2,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import PhoneEmailButton from './PhoneEmailButton';

/**
 * Premium ODDAWURLD Auth Modal with 3 clean, working login options:
 * 1) Continue with Google (Firebase Auth popup)
 * 2) Sign in With Phone (Phone.Email real SMS OTP -> synced to Firestore)
 * 3) Email-ID + Password (Firebase Auth)
 *
 * All React hooks are strictly declared above any conditional return.
 */
export default function AuthModal({ isOpen, initialMode = 'login', onClose }) {
  const { loginUser, loginWithGoogle, loginWithPhoneEmail, registerUser } =
    useStore();

  const [mode, setMode] = useState(initialMode); // 'login' | 'signup'
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  });

  const handlePhoneEmailVerified = useCallback(
    async (verifiedData) => {
      setError('');
      setSubmitting(true);
      try {
        const res = await loginWithPhoneEmail(verifiedData);
        if (res.ok) {
          onClose();
        } else {
          setError(res.message || 'Phone verification failed.');
        }
      } finally {
        setSubmitting(false);
      }
    },
    [loginWithPhoneEmail, onClose]
  );

  const handlePhoneEmailError = useCallback((msg) => {
    setError(msg || 'Phone verification failed. Please try again.');
  }, []);

  if (!isOpen) return null;

  const switchMode = (next) => {
    setMode(next);
    setError('');
  };

  const fillDemo = () => {
    setMode('login');
    setForm({
      name: '',
      email: 'shahabuddin@oddawurld.in',
      phone: '',
      password: 'password123',
    });
    setError('');
  };

  const handleGoogleLogin = async () => {
    setError('');
    setSubmitting(true);
    try {
      const res = await loginWithGoogle();
      if (!res.ok) {
        setError(res.message);
        return;
      }
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (mode === 'login') {
        const res = await loginUser(form.email, form.password);
        if (!res.ok) {
          setError(res.message);
          return;
        }
        onClose();
      } else {
        if (form.password.length < 6) {
          setError('Password must be at least 6 characters.');
          return;
        }
        const res = await registerUser(form);
        if (!res.ok) {
          setError(res.message);
          return;
        }
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 12 }}
          transition={{ type: 'spring', damping: 28, stiffness: 320 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-[440px] max-h-[92vh] overflow-y-auto rounded-[28px] border border-[#c7f464]/30 shadow-[0_30px_90px_rgba(0,0,0,0.75)] bg-gradient-to-b from-[#0f2f23] via-[#092018] to-[#05150f]"
        >
          {/* Ambient Top Spotlight Glow */}
          <div className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-80 h-44 rounded-full bg-[#c7f464]/20 blur-[85px]" />

          {/* Header */}
          <div className="relative px-6 pt-6 pb-5 border-b border-white/[0.08]">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close login modal"
              className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white/[0.07] hover:bg-[#c7f464] text-white hover:text-[#061812] flex items-center justify-center transition-all cursor-pointer"
            >
              <X size={16} />
            </button>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#c7f464]/15 border border-[#c7f464]/35 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#c7f464] mb-3">
              <Sparkles size={11} />
              <span>ODDAWURLD Access</span>
            </div>

            <h2 className="font-display font-extrabold text-2xl sm:text-[1.7rem] leading-tight text-white">
              {mode === 'login' ? (
                <>
                  Welcome{' '}
                  <span className="font-script font-normal text-[#c7f464] text-[1.18em]">
                    Back.
                  </span>
                </>
              ) : (
                <>
                  Join{' '}
                  <span className="font-script font-normal text-[#c7f464] text-[1.18em]">
                    ODDAWURLD
                  </span>
                </>
              )}
            </h2>
            <p className="text-xs text-[#a8bfb4] mt-1">
              {mode === 'login'
                ? 'Fast login with Google, Real SMS OTP, or Email.'
                : 'Create your free account & get +100 Bonus SuperCoins.'}
            </p>

            {/* Animated Segmented Pill Switcher */}
            <div className="mt-5 grid grid-cols-2 p-1 rounded-2xl bg-[#04120d]/90 border border-white/10">
              {[
                { id: 'login', label: 'Login', icon: LogIn },
                { id: 'signup', label: 'Sign Up', icon: UserPlus },
              ].map(({ id, label, icon: Icon }) => {
                const active = mode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => switchMode(id)}
                    className={`relative py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      active ? 'text-[#061812]' : 'text-[#a8bfb4] hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="auth-mode-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#c7f464] to-[#aee944] shadow-[0_6px_20px_rgba(199,244,100,0.35)]"
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-1.5">
                      <Icon size={13} />
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Body */}
          <div className="relative px-6 py-5 space-y-4">
            {/* Option 1: Continue with Google */}
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.99 }}
              disabled={submitting}
              onClick={handleGoogleLogin}
              className="w-full py-3 px-4 rounded-2xl bg-white hover:bg-[#f4f7f5] text-[#1a1f1d] font-display font-bold text-sm flex items-center justify-center gap-3 shadow-[0_10px_28px_rgba(0,0,0,0.35)] transition-all cursor-pointer disabled:opacity-60"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              <span>Continue with Google</span>
            </motion.button>

            {/* Option 2: Styled Phone.Email REAL SMS OTP Card (Login Mode) */}
            {mode === 'login' && (
              <div className="p-3.5 rounded-2xl bg-[#0b2a1f]/90 border border-emerald-400/25 shadow-inner space-y-2">
                <div className="flex items-center justify-between px-1">
                  <span className="text-[11px] font-bold text-white flex items-center gap-1.5">
                    <Zap size={12} className="text-[#c7f464] fill-current" />
                    Phone Number OTP Login
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/35 text-[9px] font-bold uppercase tracking-wider text-emerald-300">
                    Real SMS
                  </span>
                </div>
                <PhoneEmailButton
                  onVerified={handlePhoneEmailVerified}
                  onError={handlePhoneEmailError}
                />
              </div>
            )}

            {/* Divider */}
            <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#8ea59a]">
              <span className="flex-1 h-[1px] bg-gradient-to-r from-transparent to-white/15" />
              <span>
                {mode === 'login' ? 'Or with Email' : 'Or sign up manually'}
              </span>
              <span className="flex-1 h-[1px] bg-gradient-to-l from-transparent to-white/15" />
            </div>

            {/* Option 3: Email-ID + Password Form */}
            <form onSubmit={handleSubmit} className="space-y-3">
              {mode === 'signup' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-[#b7cbc2] block mb-1">
                      Full Name
                    </label>
                    <div className="relative">
                      <User
                        size={14}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8ea59a]"
                      />
                      <input
                        required
                        type="text"
                        value={form.name}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, name: e.target.value }))
                        }
                        placeholder="Your name"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#04140e] border border-white/15 text-xs text-white outline-none focus:border-[#c7f464] transition-colors"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#b7cbc2] block mb-1">
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone
                        size={14}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8ea59a]"
                      />
                      <input
                        required
                        type="tel"
                        value={form.phone}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, phone: e.target.value }))
                        }
                        placeholder="+91 98765 43210"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#04140e] border border-white/15 text-xs text-white outline-none focus:border-[#c7f464] transition-colors"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="text-[11px] font-semibold text-[#b7cbc2] block mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8ea59a]"
                  />
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, email: e.target.value }))
                    }
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#04140e] border border-white/15 text-sm text-white outline-none focus:border-[#c7f464] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#b7cbc2] block mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8ea59a]"
                  />
                  <input
                    required
                    type={showPass ? 'text' : 'password'}
                    value={form.password}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, password: e.target.value }))
                    }
                    placeholder="Enter password"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#04140e] border border-white/15 text-sm text-white outline-none focus:border-[#c7f464] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8ea59a] hover:text-white cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-400/35 text-xs text-rose-200 leading-relaxed">
                  {error}
                </div>
              )}

              <motion.button
                type="submit"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.99 }}
                disabled={submitting}
                className="w-full lime-button py-3 rounded-xl font-display font-extrabold text-sm uppercase tracking-wider cursor-pointer disabled:opacity-60"
              >
                {submitting
                  ? 'Please wait...'
                  : mode === 'login'
                  ? 'Login with Email'
                  : 'Create Free Account'}
              </motion.button>
            </form>

            {/* Footer Helper Row */}
            <div className="pt-2 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#9cb3a8]">
              {mode === 'login' ? (
                <>
                  <span className="flex items-center gap-1">
                    <ShieldCheck size={12} className="text-[#c7f464]" />
                    Firebase Secured
                  </span>
                  <button
                    type="button"
                    onClick={fillDemo}
                    className="text-[#c7f464] font-semibold hover:underline cursor-pointer"
                  >
                    Demo Login Fill
                  </button>
                </>
              ) : (
                <span className="flex items-center gap-1.5 text-[#c7f464] mx-auto">
                  <CheckCircle2 size={13} />
                  <span>Instant Cloud Save</span>
                  <span className="text-white/25">•</span>
                  <Coins size={12} className="text-amber-300" />
                  <span className="text-amber-300">+100 SuperCoins</span>
                </span>
              )}
            </div>

            <p className="text-center text-[10px] text-[#789186] leading-relaxed">
              By continuing, you agree to ODDAWURLD&rsquo;s{' '}
              <span className="text-[#c7f464]">Terms</span> &amp;{' '}
              <span className="text-[#c7f464]">Privacy Policy</span>.
            </p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
