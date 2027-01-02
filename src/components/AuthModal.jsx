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
  CheckCircle2,
  ShieldCheck,
  ArrowLeft,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import PhoneEmailButton from './PhoneEmailButton';

const COUNTRY_CODES = [
  { code: '+91', label: '🇮🇳 +91' },
  { code: '+1', label: '🇺🇸 +1' },
  { code: '+44', label: '🇬🇧 +44' },
  { code: '+971', label: '🇦🇪 +971' },
];

export default function AuthModal({ isOpen, initialMode = 'login', onClose }) {
  const {
    loginUser,
    loginWithGoogle,
    loginWithPhoneEmail,
    sendPhoneOtp,
    verifyPhoneOtp,
    registerUser,
  } = useStore();
  const [mode, setMode] = useState(initialMode); // 'login' | 'signup'
  const [loginMethod, setLoginMethod] = useState('phone'); // 'phone' | 'email'
  const [countryCode, setCountryCode] = useState('+91');
  const [phoneInput, setPhoneInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [confirmation, setConfirmation] = useState(null);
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
          setError(res.message);
        }
      } finally {
        setSubmitting(false);
      }
    },
    [loginWithPhoneEmail, onClose]
  );

  const handlePhoneEmailError = useCallback((msg) => {
    setError(msg || 'Phone verification failed.');
  }, []);

  if (!isOpen) return null;

  const switchMode = (next) => {
    setMode(next);
    setError('');
    setConfirmation(null);
    setOtpInput('');
  };

  const toggleLoginMethod = (method) => {
    setLoginMethod(method);
    setError('');
    setConfirmation(null);
    setOtpInput('');
  };

  const fillDemo = () => {
    setLoginMethod('email');
    setForm({
      name: '',
      email: 'shahabuddin@oddawurld.in',
      phone: '',
      password: 'password123',
    });
    setError('');
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    const digits = phoneInput.replace(/\D/g, '');
    if (digits.length < 7) {
      setError('Please enter a valid phone number.');
      return;
    }
    setSubmitting(true);
    try {
      const fullPhone = `${countryCode}${digits}`;
      const res = await sendPhoneOtp(fullPhone, 'recaptcha-container');
      if (!res.ok) {
        setError(res.message);
        return;
      }
      setConfirmation(res.confirmation);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    if (otpInput.trim().length < 6) {
      setError('Enter the 6-digit OTP sent to your phone.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await verifyPhoneOtp(confirmation, otpInput);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      onClose();
    } finally {
      setSubmitting(false);
    }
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

  const handleSubmitEmailOrSignup = async (e) => {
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
        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94 }}
          transition={{ type: 'spring', damping: 28, stiffness: 320 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-md rounded-3xl emerald-glass-strong border border-[#c7f464]/30 shadow-2xl overflow-hidden"
        >
          {/* Top Emerald Header */}
          <div className="relative px-6 pt-6 pb-5 bg-gradient-to-br from-[#123c2c] to-[#071d15] border-b border-white/10">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close login modal"
              className="absolute top-4 right-4 p-2 rounded-full bg-white/5 hover:bg-white/15 text-white cursor-pointer"
            >
              <X size={16} />
            </button>

            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#c7f464] mb-2">
              <Sparkles size={13} />
              ODDAWURLD Account
            </div>
            <h2 className="font-display font-extrabold text-2xl text-white">
              {mode === 'login'
                ? 'Log in for the best experience'
                : 'Create Account'}
            </h2>
            <p className="text-xs text-[#a8bfb4] mt-1">
              {mode === 'login'
                ? loginMethod === 'phone'
                  ? 'Enter your phone number to continue with OTP'
                  : 'Enter your Email-ID and password to continue'
                : 'Join now and get 100 Bonus SuperCoins + FIRSTBUY offer!'}
            </p>

            {/* Login / Sign Up Switcher */}
            <div className="mt-4 grid grid-cols-2 p-1 rounded-xl bg-[#061812] border border-white/10">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  mode === 'login'
                    ? 'bg-[#c7f464] text-[#061812]'
                    : 'text-[#a8bfb4] hover:text-white'
                }`}
              >
                <LogIn size={13} /> Login
              </button>
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-[#c7f464] text-[#061812]'
                    : 'text-[#a8bfb4] hover:text-white'
                }`}
              >
                <UserPlus size={13} /> Sign Up
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="p-6 space-y-4">
            {/* Official 1-Click Continue with Google Button */}
            <button
              type="button"
              disabled={submitting}
              onClick={handleGoogleLogin}
              className="w-full py-3 px-4 rounded-xl bg-white hover:bg-slate-100 text-[#1f1f1f] font-semibold text-sm flex items-center justify-center gap-3 shadow-lg transition-all cursor-pointer disabled:opacity-60"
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
            </button>

            {/* Official Phone.Email REAL SMS OTP Button */}
            {mode === 'login' && (
              <div className="space-y-1.5">
                <PhoneEmailButton
                  onVerified={handlePhoneEmailVerified}
                  onError={handlePhoneEmailError}
                />
                <div className="text-center text-[10px] text-[#9cb3a8]">
                  ⚡ Instant Real SMS OTP · Free via Phone.Email
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-widest text-[#8ea59a]">
              <span className="flex-1 h-[1px] bg-white/10" />
              <span>OR</span>
              <span className="flex-1 h-[1px] bg-white/10" />
            </div>

            {/* LOGIN — PHONE NUMBER + OTP (Flipkart Style!) */}
            {mode === 'login' && loginMethod === 'phone' && (
              <>
                {!confirmation ? (
                  <form onSubmit={handleSendOtp} className="space-y-3.5">
                    <div>
                      <label className="text-[11px] font-semibold text-[#c7f464] block mb-1.5">
                        Phone Number
                      </label>
                      <div className="flex items-center rounded-xl bg-[#061812] border-2 border-[#c7f464]/55 focus-within:border-[#c7f464] overflow-hidden transition-colors">
                        <select
                          value={countryCode}
                          onChange={(e) => setCountryCode(e.target.value)}
                          aria-label="Country code"
                          className="bg-[#0b241c] text-white text-xs font-bold px-3 py-3 outline-none border-r border-white/10 cursor-pointer"
                        >
                          {COUNTRY_CODES.map((c) => (
                            <option key={c.code} value={c.code} className="bg-[#061812]">
                              {c.label}
                            </option>
                          ))}
                        </select>
                        <input
                          required
                          type="tel"
                          maxLength={12}
                          value={phoneInput}
                          onChange={(e) =>
                            setPhoneInput(e.target.value.replace(/[^\d]/g, ''))
                          }
                          placeholder="Enter 10-digit mobile number"
                          className="flex-1 bg-transparent px-3.5 py-3 text-sm font-medium text-white outline-none placeholder:text-[#7c9489]"
                        />
                      </div>
                    </div>

                    {/* Right-aligned toggle like Flipkart: "Use Email-ID" */}
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => toggleLoginMethod('email')}
                        className="text-xs font-bold text-[#c7f464] hover:underline cursor-pointer"
                      >
                        Use Email-ID
                      </button>
                    </div>

                    {error && (
                      <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-400/35 text-xs text-rose-200 leading-relaxed">
                        {error}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full lime-button py-3 rounded-xl font-display font-bold text-sm uppercase tracking-wider cursor-pointer disabled:opacity-60"
                    >
                      {submitting ? 'Sending OTP...' : 'Send OTP'}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOtp} className="space-y-3.5">
                    <div className="p-3 rounded-xl bg-[#c7f464]/12 border border-[#c7f464]/35 text-xs text-[#d6f5a3] flex items-center gap-2">
                      <ShieldCheck size={15} className="text-[#c7f464] shrink-0" />
                      <span>
                        OTP sent to <strong>{countryCode} {phoneInput}</strong>
                      </span>
                    </div>

                    <div>
                      <label className="text-[11px] font-semibold text-[#c7f464] block mb-1.5">
                        Enter 6-digit OTP
                      </label>
                      <input
                        required
                        autoFocus
                        type="text"
                        maxLength={6}
                        value={otpInput}
                        onChange={(e) =>
                          setOtpInput(e.target.value.replace(/\D/g, ''))
                        }
                        placeholder="• • • • • •"
                        className="w-full text-center tracking-[0.5em] font-mono font-bold text-lg py-3 rounded-xl bg-[#061812] border-2 border-[#c7f464]/55 text-white outline-none focus:border-[#c7f464]"
                      />
                    </div>

                    {error && (
                      <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-400/35 text-xs text-rose-200">
                        {error}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full lime-button py-3 rounded-xl font-display font-bold text-sm uppercase tracking-wider cursor-pointer disabled:opacity-60"
                    >
                      {submitting ? 'Verifying...' : 'Verify & Login'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setConfirmation(null);
                        setOtpInput('');
                        setError('');
                      }}
                      className="w-full text-xs text-[#9cb3a8] hover:text-white flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <ArrowLeft size={13} /> Change Phone Number
                    </button>
                  </form>
                )}

                <p className="text-[11px] text-[#8ea59a] leading-relaxed pt-1">
                  By continuing, you agree to ODDAWURLD&rsquo;s{' '}
                  <span className="text-[#c7f464]">Terms of Use</span> and{' '}
                  <span className="text-[#c7f464]">Privacy Policy</span>. Protected by Google reCAPTCHA.
                </p>
              </>
            )}

            {/* LOGIN (EMAIL-ID) OR SIGN UP */}
            {(mode === 'signup' || (mode === 'login' && loginMethod === 'email')) && (
              <form onSubmit={handleSubmitEmailOrSignup} className="space-y-3.5">
                {mode === 'signup' && (
                  <>
                    <div>
                      <label className="text-[11px] font-semibold text-[#9cb3a8] block mb-1">
                        Full Name
                      </label>
                      <div className="relative">
                        <User
                          size={15}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9cb3a8]"
                        />
                        <input
                          required
                          type="text"
                          value={form.name}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, name: e.target.value }))
                          }
                          placeholder="e.g. Rahul Patel"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#061812] border border-white/15 text-sm text-white outline-none focus:border-[#c7f464]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-semibold text-[#9cb3a8] block mb-1">
                        Phone Number
                      </label>
                      <div className="relative">
                        <Phone
                          size={15}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9cb3a8]"
                        />
                        <input
                          required
                          type="tel"
                          value={form.phone}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, phone: e.target.value }))
                          }
                          placeholder="+91 98765 43210"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#061812] border border-white/15 text-sm text-white outline-none focus:border-[#c7f464]"
                        />
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label className="text-[11px] font-semibold text-[#9cb3a8] block mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9cb3a8]"
                    />
                    <input
                      required
                      type="email"
                      value={form.email}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, email: e.target.value }))
                      }
                      placeholder="you@example.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#061812] border border-white/15 text-sm text-white outline-none focus:border-[#c7f464]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-[#9cb3a8] block mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <Lock
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9cb3a8]"
                    />
                    <input
                      required
                      type={showPass ? 'text' : 'password'}
                      value={form.password}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, password: e.target.value }))
                      }
                      placeholder="Enter password"
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#061812] border border-white/15 text-sm text-white outline-none focus:border-[#c7f464]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9cb3a8] hover:text-white cursor-pointer"
                      aria-label="Toggle password visibility"
                    >
                      {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                {/* Right-aligned toggle back to Phone Number */}
                {mode === 'login' && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => toggleLoginMethod('phone')}
                      className="text-xs font-bold text-[#c7f464] hover:underline cursor-pointer"
                    >
                      Use Phone Number
                    </button>
                  </div>
                )}

                {error && (
                  <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-400/35 text-xs text-rose-200">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full lime-button py-3 rounded-xl font-display font-bold text-sm uppercase tracking-wider cursor-pointer mt-1 disabled:opacity-60"
                >
                  {submitting
                    ? 'Please wait...'
                    : mode === 'login'
                    ? 'Login Securely'
                    : 'Create Free Account'}
                </button>

                {mode === 'login' && (
                  <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-[#9cb3a8]">
                    <span>Try demo account:</span>
                    <button
                      type="button"
                      onClick={fillDemo}
                      className="text-[#c7f464] font-semibold hover:underline cursor-pointer"
                    >
                      Auto-fill Demo Login
                    </button>
                  </div>
                )}

                {mode === 'signup' && (
                  <div className="flex items-center gap-2 text-[11px] text-[#c7f464] pt-1">
                    <CheckCircle2 size={13} />
                    <span>Saved securely in Firebase Cloud Database</span>
                  </div>
                )}
              </form>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
