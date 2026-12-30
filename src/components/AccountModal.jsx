import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Package,
  Heart,
  User,
  Coins,
  Truck,
  CheckCircle2,
  XCircle,
  ShoppingBag,
  Trash2,
  RefreshCw,
  LogOut,
  LogIn,
  MapPin,
  Plus,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/products';

const TRACK_STEPS = [
  'Order Placed',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

export default function AccountModal({
  isOpen,
  initialTab = 'orders',
  onClose,
  onOpenAuth,
  onSelectProduct,
}) {
  const {
    products,
    orders,
    wishlist,
    addresses,
    addAddress,
    deleteAddress,
    setDefaultAddress,
    user,
    setUser,
    logoutUser,
    cancelOrder,
    advanceOrderStatus,
    toggleWishlist,
    addToCart,
    showToast,
  } = useStore();

  const [tab, setTab] = useState(initialTab);
  const [showAddAddr, setShowAddAddr] = useState(false);
  const [addrForm, setAddrForm] = useState({
    name: '',
    phone: '',
    pincode: '',
    line1: '',
    city: '',
    state: '',
    type: 'Home',
  });
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });

  if (!isOpen) return null;

  if (!user) {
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
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl emerald-glass-strong border border-[#c7f464]/25 p-7 text-center space-y-4"
          >
            <h3 className="font-display font-bold text-xl text-white">
              Please Login First
            </h3>
            <p className="text-xs text-[#9cb3a8]">
              Login or create a free account to view your orders, wishlist &amp; SuperCoins.
            </p>
            <div className="flex gap-2 justify-center">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAuth('login');
                }}
                className="lime-button px-5 py-2.5 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <LogIn size={14} /> Login / Sign Up
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-full border border-white/15 text-xs text-white cursor-pointer"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    );
  }

  const wishlistProducts = products.filter((p) => wishlist.includes(p.id));

  const saveProfile = (e) => {
    e.preventDefault();
    setUser((prev) => ({ ...prev, ...profileForm }));
    showToast('Profile updated!');
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl emerald-glass-strong border border-[#c7f464]/25 shadow-2xl p-5 sm:p-7"
        >
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#c7f464] text-[#061812] font-display font-extrabold text-xl flex items-center justify-center">
                {user.name?.[0] || 'U'}
              </div>
              <div>
                <h2 className="font-display font-bold text-lg sm:text-xl text-white">
                  {user.name}
                </h2>
                <div className="text-xs text-[#9cb3a8] flex items-center gap-2">
                  <span>{user.email}</span>
                  <span>•</span>
                  <span className="text-amber-300 font-semibold flex items-center gap-1">
                    <Coins size={12} /> {user.superCoins} SuperCoins
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  logoutUser();
                  onClose();
                }}
                className="px-3.5 py-2 rounded-full bg-rose-500/15 border border-rose-400/35 text-rose-200 hover:bg-rose-500/25 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <LogOut size={13} /> Logout
              </button>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-full hover:bg-white/10 text-white cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 my-5 overflow-x-auto no-scrollbar">
            {[
              { id: 'orders', label: `My Orders (${orders.length})`, icon: Package },
              {
                id: 'addresses',
                label: `Addresses (${addresses.length})`,
                icon: MapPin,
              },
              {
                id: 'wishlist',
                label: `Wishlist (${wishlistProducts.length})`,
                icon: Heart,
              },
              { id: 'profile', label: 'Profile', icon: User },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
                  tab === id
                    ? 'bg-[#c7f464] text-[#061812]'
                    : 'bg-white/5 border border-white/12 text-white/85 hover:border-[#c7f464]/45'
                }`}
              >
                <Icon size={14} />
                {label}
              </button>
            ))}
          </div>

          {/* ORDERS & LIVE TRACKING */}
          {tab === 'orders' && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <div className="text-center py-12 text-[#9cb3a8] text-sm">
                  You haven&rsquo;t placed any orders yet.
                </div>
              ) : (
                orders.map((order) => (
                  <div
                    key={order.id}
                    className="p-4 sm:p-5 rounded-2xl bg-[#071f17]/85 border border-white/12 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10 text-xs">
                      <div className="space-y-0.5">
                        <div className="font-display font-bold text-white text-sm">
                          Order #{order.id}
                        </div>
                        <div className="text-[#9cb3a8]">
                          Placed {order.date} · {order.paymentMethod}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-3 py-1 rounded-full font-bold text-[11px] ${
                            order.status === 'Cancelled'
                              ? 'bg-rose-500/20 text-rose-300 border border-rose-400/35'
                              : order.status === 'Delivered'
                              ? 'bg-[#c7f464] text-[#061812]'
                              : 'bg-[#c7f464]/18 text-[#c7f464] border border-[#c7f464]/35'
                          }`}
                        >
                          {order.status}
                        </span>
                        <span className="font-display font-bold text-white text-sm">
                          {formatINR(order.total)}
                        </span>
                      </div>
                    </div>

                    {/* Items */}
                    <div className="space-y-2">
                      {order.items.map((item, idx) => (
                        <div
                          key={`${order.id}-${idx}`}
                          className="flex items-center gap-3 text-xs"
                        >
                          <img
                            src={item.image}
                            alt=""
                            className="w-12 h-12 rounded-lg object-cover bg-[#0b241c]"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="font-semibold text-white truncate">
                              {item.name}
                            </div>
                            <div className="text-[#9cb3a8]">
                              {item.color} · {item.variant} · Qty {item.qty}
                            </div>
                          </div>
                          <span className="font-semibold text-[#c7f464]">
                            {formatINR(item.price * item.qty)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Live Order Tracking Stepper */}
                    {order.stepIndex >= 0 ? (
                      <div className="pt-2">
                        <div className="grid grid-cols-5 gap-1">
                          {TRACK_STEPS.map((label, i) => {
                            const done = i <= order.stepIndex;
                            return (
                              <div key={label} className="text-center">
                                <div className="flex items-center justify-center mb-1.5">
                                  <div
                                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-all ${
                                      done
                                        ? 'bg-[#c7f464] text-[#061812]'
                                        : 'bg-white/10 text-white/40'
                                    }`}
                                  >
                                    {done ? (
                                      <CheckCircle2 size={13} />
                                    ) : (
                                      i + 1
                                    )}
                                  </div>
                                </div>
                                <div
                                  className={`text-[10px] leading-tight ${
                                    done
                                      ? 'text-white font-semibold'
                                      : 'text-[#8ea59a]'
                                  }`}
                                >
                                  {label}
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="text-[#9cb3a8] flex items-center gap-1.5">
                            <Truck size={13} className="text-[#c7f464]" />
                            {order.status === 'Delivered'
                              ? 'Delivered successfully'
                              : `Expected by ${order.estimatedDelivery}`}
                          </span>
                          <div className="flex gap-2">
                            {order.stepIndex < 4 && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => advanceOrderStatus(order.id)}
                                  className="px-3 py-1 rounded-lg bg-[#c7f464]/15 border border-[#c7f464]/40 text-[#c7f464] font-semibold flex items-center gap-1 cursor-pointer hover:bg-[#c7f464]/25"
                                >
                                  <RefreshCw size={11} /> Next Status
                                </button>
                                <button
                                  type="button"
                                  onClick={() => cancelOrder(order.id)}
                                  className="px-3 py-1 rounded-lg border border-rose-400/35 text-rose-300 font-semibold flex items-center gap-1 cursor-pointer hover:bg-rose-500/10"
                                >
                                  <XCircle size={11} /> Cancel
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-xs text-rose-300">
                        This order was cancelled. Any prepaid amount is refunded within 3–5 business days.
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* SAVED ADDRESSES (per user!) */}
          {tab === 'addresses' && (
            <div className="space-y-4">
              {addresses.length === 0 ? (
                <div className="p-8 rounded-2xl bg-white/[0.03] border border-white/10 text-center text-sm text-[#9cb3a8]">
                  No saved addresses yet. Add your own delivery address below!
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className={`p-4 rounded-2xl border space-y-1.5 text-xs ${
                        addr.isDefault
                          ? 'bg-[#c7f464]/10 border-[#c7f464]/45'
                          : 'bg-white/[0.04] border-white/12'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white text-sm">
                          {addr.name}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-white/10 text-[10px] font-semibold uppercase text-[#c7f464]">
                          {addr.type}
                        </span>
                      </div>
                      <p className="text-[#c7dbd2]">
                        {addr.line1}, {addr.city}
                        {addr.state ? `, ${addr.state}` : ''} —{' '}
                        <strong>{addr.pincode}</strong>
                      </p>
                      <p className="text-[#9cb3a8]">{addr.phone}</p>
                      <div className="pt-2 flex items-center gap-3">
                        {!addr.isDefault && (
                          <button
                            type="button"
                            onClick={() => setDefaultAddress(addr.id)}
                            className="text-[#c7f464] font-semibold hover:underline cursor-pointer"
                          >
                            Set Default
                          </button>
                        )}
                        {addr.isDefault && (
                          <span className="text-[#c7f464] font-semibold">
                            ✓ Default
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => deleteAddress(addr.id)}
                          className="text-rose-300 hover:underline cursor-pointer ml-auto"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {!showAddAddr ? (
                <button
                  type="button"
                  onClick={() => setShowAddAddr(true)}
                  className="lime-button px-5 py-2.5 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus size={14} /> Add New Address
                </button>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    addAddress(addrForm);
                    setAddrForm({
                      name: '',
                      phone: '',
                      pincode: '',
                      line1: '',
                      city: '',
                      state: '',
                      type: 'Home',
                    });
                    setShowAddAddr(false);
                  }}
                  className="p-4 rounded-2xl bg-[#071f17] border border-[#c7f464]/25 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      required
                      placeholder="Full Name"
                      value={addrForm.name}
                      onChange={(e) =>
                        setAddrForm((a) => ({ ...a, name: e.target.value }))
                      }
                      className="bg-[#0b241c] border border-white/15 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-[#c7f464]"
                    />
                    <input
                      required
                      placeholder="Mobile Number"
                      value={addrForm.phone}
                      onChange={(e) =>
                        setAddrForm((a) => ({ ...a, phone: e.target.value }))
                      }
                      className="bg-[#0b241c] border border-white/15 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-[#c7f464]"
                    />
                    <input
                      required
                      maxLength={6}
                      placeholder="Pincode"
                      value={addrForm.pincode}
                      onChange={(e) =>
                        setAddrForm((a) => ({ ...a, pincode: e.target.value }))
                      }
                      className="bg-[#0b241c] border border-white/15 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-[#c7f464]"
                    />
                    <input
                      required
                      placeholder="City"
                      value={addrForm.city}
                      onChange={(e) =>
                        setAddrForm((a) => ({ ...a, city: e.target.value }))
                      }
                      className="bg-[#0b241c] border border-white/15 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-[#c7f464]"
                    />
                  </div>
                  <input
                    required
                    placeholder="House No., Building, Street / Area"
                    value={addrForm.line1}
                    onChange={(e) =>
                      setAddrForm((a) => ({ ...a, line1: e.target.value }))
                    }
                    className="w-full bg-[#0b241c] border border-white/15 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-[#c7f464]"
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="lime-button px-5 py-2 rounded-lg text-xs font-bold cursor-pointer"
                    >
                      Save Address
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddAddr(false)}
                      className="px-4 py-2 rounded-lg border border-white/15 text-xs text-white/80 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* WISHLIST */}
          {tab === 'wishlist' && (
            <div>
              {wishlistProducts.length === 0 ? (
                <div className="text-center py-12 text-[#9cb3a8] text-sm">
                  Your wishlist is empty. Tap the heart icon on any gadget to save it here!
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {wishlistProducts.map((p) => (
                    <div
                      key={p.id}
                      className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/12 flex gap-3.5"
                    >
                      <img
                        src={p.images[0]}
                        alt={p.name}
                        onClick={() => {
                          onClose();
                          onSelectProduct(p);
                        }}
                        className="w-20 h-20 rounded-xl object-cover cursor-pointer"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-sm text-white truncate">
                          {p.name}
                        </div>
                        <div className="text-xs text-[#c7f464] font-bold mt-1">
                          {formatINR(p.price)}{' '}
                          <span className="text-[#8ea59a] line-through font-normal">
                            {formatINR(p.mrp)}
                          </span>
                        </div>
                        <div className="mt-3 flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              addToCart(p);
                              toggleWishlist(p.id);
                            }}
                            className="lime-button px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <ShoppingBag size={12} /> Move to Cart
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleWishlist(p.id)}
                            className="p-1.5 rounded-lg border border-white/15 text-rose-300 cursor-pointer"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PROFILE */}
          {tab === 'profile' && (
            <form onSubmit={saveProfile} className="space-y-4 max-w-lg">
              <div>
                <label className="text-xs font-semibold text-[#9cb3a8] block mb-1">
                  Full Name
                </label>
                <input
                  required
                  type="text"
                  value={profileForm.name}
                  onChange={(e) =>
                    setProfileForm((f) => ({ ...f, name: e.target.value }))
                  }
                  className="w-full bg-[#071f17] border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-[#c7f464]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#9cb3a8] block mb-1">
                  Email Address
                </label>
                <input
                  required
                  type="email"
                  value={profileForm.email}
                  onChange={(e) =>
                    setProfileForm((f) => ({ ...f, email: e.target.value }))
                  }
                  className="w-full bg-[#071f17] border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-[#c7f464]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#9cb3a8] block mb-1">
                  Phone Number
                </label>
                <input
                  required
                  type="text"
                  value={profileForm.phone}
                  onChange={(e) =>
                    setProfileForm((f) => ({ ...f, phone: e.target.value }))
                  }
                  className="w-full bg-[#071f17] border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-[#c7f464]"
                />
              </div>
              <button
                type="submit"
                className="lime-button px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Save Changes
              </button>
            </form>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
