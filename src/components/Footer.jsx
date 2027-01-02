import { useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function Footer({ onNavigate, onOpenOrders }) {
  const { showToast } = useStore();
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    showToast('Subscribed! Use code ODDA10 for 10% off.');
    setEmail('');
  };

  return (
    <footer className="mt-16 border-t border-[#c7f464]/12 bg-[#04110c]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/10">
          {/* Brand */}
          <div className="md:col-span-4 space-y-3">
            <div className="font-display font-extrabold tracking-[0.2em] text-xl text-white flex items-center gap-2">
              <Sparkles size={18} className="text-[#c7f464]" />
              ODDAWURLD
            </div>
            <p className="text-xs sm:text-sm text-[#9cb3a8] max-w-xs leading-relaxed">
              Next-gen gadgets crafted for speed, sound, and everyday style. Fast shipping, EMI, COD &amp; live tracking across India.
            </p>
          </div>

          {/* Links */}
          <div className="md:col-span-2 space-y-2.5 text-xs">
            <div className="font-bold uppercase tracking-wider text-white mb-3">
              Shop
            </div>
            {['home', 'shop', 'deals', 'new'].map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                className="block text-[#9cb3a8] hover:text-[#c7f464] capitalize cursor-pointer"
              >
                {id === 'new' ? 'New Arrivals' : id}
              </button>
            ))}
          </div>

          <div className="md:col-span-2 space-y-2.5 text-xs">
            <div className="font-bold uppercase tracking-wider text-white mb-3">
              Account
            </div>
            <button
              type="button"
              onClick={onOpenOrders}
              className="block text-[#9cb3a8] hover:text-[#c7f464] cursor-pointer"
            >
              My Orders &amp; Track
            </button>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="block text-[#9cb3a8] hover:text-[#c7f464] cursor-pointer"
            >
              About Us
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="block text-[#9cb3a8] hover:text-[#c7f464] cursor-pointer"
            >
              Help &amp; Contact
            </button>
          </div>

          {/* Newsletter */}
          <div className="md:col-span-4 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-white">
              Unlock Secret Drops
            </div>
            <p className="text-xs text-[#9cb3a8]">
              Get flash sale alerts &amp; instant coupon codes.
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="flex-1 bg-[#092118] border border-white/15 rounded-full px-4 py-2 text-xs text-white outline-none focus:border-[#c7f464]"
              />
              <button
                type="submit"
                className="lime-button px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                Join <ArrowRight size={13} />
              </button>
            </form>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#8ea59a]">
          <span>© 2027 ODDAWURLD Store. Built with React, Vite &amp; Framer Motion.</span>
          <div className="flex items-center gap-2">
            {['UPI', 'VISA', 'Mastercard', 'RuPay', 'COD'].map((p) => (
              <span
                key={p}
                className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-white/75 font-semibold"
              >
                {p}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
