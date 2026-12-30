import { useState } from 'react';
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
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function AuthModal({ isOpen, initialMode = 'login', onClose }) {
  const { loginUser, registerUser } = useStore();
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

  if (!isOpen) return null;

  const switchMode = (next) => {
    setMode(next);
    setError('');
  };

  const fillDemo = () => {
    setForm({
      name: '',
      email: 'shahabuddin@oddawurld.in',
      phone: '',
      password: 'password123',
    });
    setError('');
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
          {/* Top Emerald Banner */}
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
              {mode === 'login' ? 'Welcome Back' : 'Create Account'}
            </h2>
            <p className="text-xs text-[#a8bfb4] mt-1">
              {mode === 'login'
                ? 'Login to track orders, wishlist & SuperCoins.'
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

          {/* Form Body */}
          <form onSubmit={handleSubmit} className="p-6 space-y-3.5">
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
                <span>Saved safely in your browser (localStorage)</span>
              </div>
            )}
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
