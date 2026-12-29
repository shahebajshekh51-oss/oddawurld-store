import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Truck,
  ShieldCheck,
  Headphones,
  Mail,
  Phone,
  MapPin,
  Send,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function AboutSection() {
  const stats = [
    { label: 'Happy Customers', value: '2.5L+' },
    { label: 'Verified Gadgets', value: '1,200+' },
    { label: 'Cities Delivered', value: '18,000+' },
    { label: 'Average Rating', value: '4.8 ★' },
  ];

  return (
    <section className="py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl emerald-glass border border-[#c7f464]/20 p-8 sm:p-12 text-center relative overflow-hidden"
        >
          <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[500px] h-[280px] rounded-full bg-[#c7f464]/12 blur-[100px]" />
          <div className="relative z-10 max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#c7f464]/15 border border-[#c7f464]/35 text-[#c7f464] text-[11px] font-bold uppercase tracking-wider mb-4">
              <Sparkles size={13} /> Our Story
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-white">
              Crafted for the{' '}
              <span className="font-script font-normal text-[#c7f464] text-[1.2em]">
                Next Gen
              </span>
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#b7cbc2] leading-relaxed">
              ODDAWURLD blends luxury industrial gadget aesthetics with everyday Flipkart-grade convenience: transparent pricing, instant EMI, verified buyer ratings, live order tracking, and hassle-free 7-day replacements across India.
            </p>
          </div>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="p-6 rounded-2xl emerald-glass border border-[#c7f464]/15 text-center"
            >
              <div className="font-display font-extrabold text-2xl sm:text-3xl text-[#c7f464]">
                {s.value}
              </div>
              <div className="text-xs text-[#b7cbc2] mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              icon: Truck,
              title: 'Lightning Dispatch',
              desc: 'Express 2–4 day pan-India shipping with real-time step-by-step order tracking.',
            },
            {
              icon: ShieldCheck,
              title: '100% Authentic Tech',
              desc: 'Every product carries official brand warranty, sealed packaging, and 7-day replacement.',
            },
            {
              icon: Headphones,
              title: '24/7 Priority Support',
              desc: 'Real gadget specialists ready over chat, phone, and email whenever you need help.',
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="p-6 rounded-2xl emerald-glass border border-white/10"
            >
              <div className="w-11 h-11 rounded-xl bg-[#c7f464]/15 text-[#c7f464] flex items-center justify-center mb-4">
                <Icon size={20} />
              </div>
              <h3 className="font-display font-bold text-lg text-white">
                {title}
              </h3>
              <p className="text-xs sm:text-sm text-[#9cb3a8] mt-1.5 leading-relaxed">
                {desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ContactSection() {
  const { showToast } = useStore();
  const [form, setForm] = useState({ name: '', email: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    showToast('Message sent! Our team will reply within 2 hours.');
    setForm({ name: '', email: '', message: '' });
  };

  return (
    <section className="py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-5">
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white">
            Let&rsquo;s Talk{' '}
            <span className="font-script font-normal text-[#c7f464] text-[1.22em]">
              Gadgets.
            </span>
          </h2>
          <p className="text-sm text-[#b7cbc2] leading-relaxed">
            Questions about bulk orders, warranty claims, or delivery pincode? Drop us a message and our support desk will get right back to you.
          </p>

          <div className="space-y-3 pt-2">
            {[
              { icon: Mail, label: 'support@oddawurld.in' },
              { icon: Phone, label: '+91 1800-120-ODDA (Toll Free)' },
              { icon: MapPin, label: 'CG Road, Ahmedabad, Gujarat 380009' },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-3 p-3.5 rounded-xl emerald-glass text-sm text-white/90"
              >
                <Icon size={17} className="text-[#c7f464] shrink-0" />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 p-6 sm:p-8 rounded-3xl emerald-glass border border-[#c7f464]/20 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-[#9cb3a8] block mb-1.5">
                Your Name
              </label>
              <input
                required
                type="text"
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="Shahabuddin Shaikh"
                className="w-full bg-[#071f17] border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-[#c7f464]"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#9cb3a8] block mb-1.5">
                Email Address
              </label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm((f) => ({ ...f, email: e.target.value }))
                }
                placeholder="you@example.com"
                className="w-full bg-[#071f17] border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-[#c7f464]"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#9cb3a8] block mb-1.5">
              How can we help?
            </label>
            <textarea
              required
              rows={4}
              value={form.message}
              onChange={(e) =>
                setForm((f) => ({ ...f, message: e.target.value }))
              }
              placeholder="Write your order ID or question here..."
              className="w-full bg-[#071f17] border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-[#c7f464]"
            />
          </div>
          <button
            type="submit"
            className="lime-button px-7 py-3 rounded-full font-display font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer"
          >
            <Send size={14} /> Send Message
          </button>
        </form>
      </div>
    </section>
  );
}
