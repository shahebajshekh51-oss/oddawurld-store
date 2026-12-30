import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  MapPin,
  CreditCard,
  Smartphone,
  Landmark,
  Banknote,
  CheckCircle2,
  Plus,
  Minus,
  ShieldCheck,
  PackageCheck,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/products';

const PAYMENT_METHODS = [
  {
    id: 'UPI',
    label: 'UPI (GPay / PhonePe / Paytm)',
    desc: 'Instant verification · Zero extra fee',
    icon: Smartphone,
  },
  {
    id: 'Card',
    label: 'Credit / Debit / ATM Card',
    desc: 'Visa, Mastercard, RuPay · EMI eligible',
    icon: CreditCard,
  },
  {
    id: 'NetBanking',
    label: 'Net Banking',
    desc: 'HDFC, ICICI, SBI, Axis & 40+ banks',
    icon: Landmark,
  },
  {
    id: 'COD',
    label: 'Cash on Delivery',
    desc: 'Pay in cash or UPI when order arrives',
    icon: Banknote,
  },
];

export default function CheckoutModal({
  isOpen,
  directItem,
  onClose,
  onViewOrders,
}) {
  const { cart, cartSummary, addresses, addAddress, placeOrder, updateCartQty } =
    useStore();
  const [step, setStep] = useState(1); // 1: Address, 2: Summary, 3: Payment, 4: Confirmed
  const [selectedAddrId, setSelectedAddrId] = useState(addresses[0]?.id || '');
  const [showNewAddr, setShowNewAddr] = useState(addresses.length === 0);
  const [directQty, setDirectQty] = useState(directItem?.qty || 1);
  const [newAddr, setNewAddr] = useState({
    name: '',
    phone: '',
    pincode: '',
    line1: '',
    city: '',
    state: '',
    type: 'Home',
  });
  const [payMethod, setPayMethod] = useState('UPI');
  const [upiId, setUpiId] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setDirectQty(directItem?.qty || 1);
      setSelectedAddrId(addresses[0]?.id || '');
      setShowNewAddr(addresses.length === 0);
    }
  }, [isOpen, directItem?.productId, directItem?.qty, addresses.length]);

  if (!isOpen) return null;

  const activeDirectItem = directItem
    ? { ...directItem, qty: directQty }
    : null;
  const items = activeDirectItem ? [activeDirectItem] : cart;
  const totalAmount = activeDirectItem
    ? activeDirectItem.price * activeDirectItem.qty
    : cartSummary.total;
  const totalSavings = activeDirectItem
    ? (activeDirectItem.mrp - activeDirectItem.price) * activeDirectItem.qty
    : cartSummary.totalSavings;

  const selectedAddress =
    addresses.find((a) => a.id === selectedAddrId) || addresses[0];

  const handleSaveAddress = (e) => {
    e.preventDefault();
    if (!newAddr.name || !newAddr.phone || !newAddr.pincode || !newAddr.line1) {
      return;
    }
    const created = addAddress(newAddr);
    setSelectedAddrId(created.id);
    setShowNewAddr(false);
    setNewAddr({
      name: '',
      phone: '',
      pincode: '',
      line1: '',
      city: '',
      state: 'Gujarat',
      type: 'Home',
    });
  };

  const handleConfirmOrder = () => {
    if (!selectedAddress) return;
    const paymentLabel =
      payMethod === 'UPI'
        ? `UPI (${upiId || 'verified@upi'})`
        : payMethod === 'COD'
        ? 'Cash on Delivery'
        : payMethod === 'Card'
        ? 'Credit/Debit Card •••• 4242'
        : 'Net Banking';

    const created = placeOrder({
      address: selectedAddress,
      paymentMethod: paymentLabel,
      directItem: activeDirectItem,
    });
    if (created) {
      setConfirmedOrder(created);
      setStep(4);
    }
  };

  const handleCloseReset = () => {
    setStep(1);
    setConfirmedOrder(null);
    onClose();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={handleCloseReset}
        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl emerald-glass-strong border border-[#c7f464]/25 shadow-2xl p-5 sm:p-7"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-white">
                {step === 4 ? 'Order Confirmed!' : 'Secure Checkout'}
              </h2>
              {step < 4 && (
                <p className="text-xs text-[#9cb3a8] mt-0.5">
                  Step {step} of 3 · Encrypted ODDAWURLD Pay
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={handleCloseReset}
              className="p-2 rounded-full hover:bg-white/10 text-white cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          {/* Stepper Bar */}
          {step < 4 && (
            <div className="grid grid-cols-3 gap-2 mb-6">
              {['1. Address', '2. Summary', '3. Payment'].map((label, i) => {
                const s = i + 1;
                const active = step === s;
                const done = step > s;
                return (
                  <div
                    key={label}
                    className={`py-2 px-3 rounded-xl text-center text-xs font-bold border transition-all ${
                      active
                        ? 'bg-[#c7f464] text-[#061812] border-[#c7f464]'
                        : done
                        ? 'bg-[#c7f464]/18 text-[#c7f464] border-[#c7f464]/35'
                        : 'bg-white/5 text-[#8ea59a] border-white/10'
                    }`}
                  >
                    {label}
                  </div>
                );
              })}
            </div>
          )}

          {/* STEP 1: ADDRESS */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="space-y-3">
                {addresses.map((addr) => {
                  const selected = addr.id === (selectedAddress?.id || '');
                  return (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => setSelectedAddrId(addr.id)}
                      className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                        selected
                          ? 'border-[#c7f464] bg-[#c7f464]/10'
                          : 'border-white/12 bg-white/[0.03] hover:border-white/30'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-sm text-white flex items-center gap-2">
                          <MapPin size={14} className="text-[#c7f464]" />
                          {addr.name}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-white/10 text-[10px] font-semibold uppercase text-[#c7f464]">
                          {addr.type}
                        </span>
                      </div>
                      <p className="text-xs text-[#c7dbd2]">
                        {addr.line1}, {addr.city}, {addr.state} —{' '}
                        <strong>{addr.pincode}</strong>
                      </p>
                      <p className="text-xs text-[#9cb3a8] mt-1">{addr.phone}</p>
                    </button>
                  );
                })}
              </div>

              {!showNewAddr ? (
                <button
                  type="button"
                  onClick={() => setShowNewAddr(true)}
                  className="w-full py-2.5 rounded-xl border border-dashed border-[#c7f464]/45 text-[#c7f464] text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-[#c7f464]/10 cursor-pointer"
                >
                  <Plus size={14} /> Add New Delivery Address
                </button>
              ) : (
                <form
                  onSubmit={handleSaveAddress}
                  className="p-4 rounded-2xl bg-[#071f17] border border-[#c7f464]/25 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      required
                      placeholder="Full Name"
                      value={newAddr.name}
                      onChange={(e) =>
                        setNewAddr((a) => ({ ...a, name: e.target.value }))
                      }
                      className="bg-[#0b241c] border border-white/15 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-[#c7f464]"
                    />
                    <input
                      required
                      placeholder="Mobile Number"
                      value={newAddr.phone}
                      onChange={(e) =>
                        setNewAddr((a) => ({ ...a, phone: e.target.value }))
                      }
                      className="bg-[#0b241c] border border-white/15 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-[#c7f464]"
                    />
                    <input
                      required
                      maxLength={6}
                      placeholder="Pincode"
                      value={newAddr.pincode}
                      onChange={(e) =>
                        setNewAddr((a) => ({ ...a, pincode: e.target.value }))
                      }
                      className="bg-[#0b241c] border border-white/15 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-[#c7f464]"
                    />
                    <input
                      required
                      placeholder="City"
                      value={newAddr.city}
                      onChange={(e) =>
                        setNewAddr((a) => ({ ...a, city: e.target.value }))
                      }
                      className="bg-[#0b241c] border border-white/15 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-[#c7f464]"
                    />
                  </div>
                  <input
                    required
                    placeholder="Flat / House No., Building, Street"
                    value={newAddr.line1}
                    onChange={(e) =>
                      setNewAddr((a) => ({ ...a, line1: e.target.value }))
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
                      onClick={() => setShowNewAddr(false)}
                      className="px-4 py-2 rounded-lg border border-white/15 text-xs text-white/80 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <button
                type="button"
                disabled={!selectedAddress}
                onClick={() => setStep(2)}
                className="w-full lime-button py-3.5 rounded-xl font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
              >
                <span>Deliver Here</span>
                <ArrowRight size={16} />
              </button>
            </div>
          )}

          {/* STEP 2: ORDER SUMMARY */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div
                    key={item.key || item.productId}
                    className="p-3 rounded-xl bg-white/[0.04] border border-white/10 flex items-center gap-3"
                  >
                    <img
                      src={item.image}
                      alt=""
                      className="w-16 h-16 rounded-lg object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-bold text-white truncate">
                        {item.name}
                      </div>
                      <div className="text-xs text-[#9cb3a8]">
                        {item.color} · {item.variant}
                      </div>
                      {/* Live Quantity Adjuster inside Order Summary! */}
                      <div className="mt-2 inline-flex items-center rounded-lg bg-[#0b241c] border border-white/15">
                        <button
                          type="button"
                          onClick={() => {
                            if (activeDirectItem) {
                              setDirectQty((q) => Math.max(1, q - 1));
                            } else {
                              updateCartQty(item.key, -1);
                            }
                          }}
                          aria-label="Decrease quantity"
                          className="p-1.5 text-white hover:text-[#c7f464] cursor-pointer"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="px-2.5 text-xs font-bold text-white">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (activeDirectItem) {
                              setDirectQty((q) => Math.min(10, q + 1));
                            } else {
                              updateCartQty(item.key, 1);
                            }
                          }}
                          aria-label="Increase quantity"
                          className="p-1.5 text-white hover:text-[#c7f464] cursor-pointer"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>
                    <div className="font-display font-bold text-sm text-[#c7f464] shrink-0">
                      {formatINR(item.price * item.qty)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-2xl bg-[#071f17] border border-white/10 flex items-center justify-between text-sm">
                <div>
                  <div className="text-[#9cb3a8] text-xs">Total Payable</div>
                  <div className="font-display font-extrabold text-xl text-white">
                    {formatINR(totalAmount)}
                  </div>
                  <div className="text-[11px] text-[#c7f464]">
                    Total savings: {formatINR(totalSavings)}
                  </div>
                </div>
                <div className="text-right text-xs text-[#c7dbd2]">
                  Delivering to
                  <div className="font-bold text-white">
                    {selectedAddress?.city} ({selectedAddress?.pincode})
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-5 py-3.5 rounded-xl border border-white/15 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft size={14} /> Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="flex-1 lime-button py-3.5 rounded-xl font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Continue to Payment</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: PAYMENT */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="space-y-2.5">
                {PAYMENT_METHODS.map(({ id, label, desc, icon: Icon }) => {
                  const active = payMethod === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setPayMethod(id)}
                      className={`w-full text-left p-4 rounded-2xl border flex items-center gap-3.5 transition-all cursor-pointer ${
                        active
                          ? 'border-[#c7f464] bg-[#c7f464]/10'
                          : 'border-white/12 bg-white/[0.03] hover:border-white/30'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                          active
                            ? 'bg-[#c7f464] text-[#061812]'
                            : 'bg-white/10 text-white'
                        }`}
                      >
                        <Icon size={18} />
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-bold text-white">
                          {label}
                        </div>
                        <div className="text-xs text-[#9cb3a8]">{desc}</div>
                      </div>
                      <div
                        className={`w-4 h-4 rounded-full border-2 ${
                          active
                            ? 'border-[#c7f464] bg-[#c7f464]'
                            : 'border-white/30'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {payMethod === 'UPI' && (
                <div className="p-3.5 rounded-xl bg-[#071f17] border border-white/10">
                  <label className="text-[11px] font-semibold text-[#9cb3a8] block mb-1.5">
                    Enter UPI ID (Demo — no real charge)
                  </label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="yourname@okaxis"
                    className="w-full bg-[#0b241c] border border-white/15 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-[#c7f464]"
                  />
                </div>
              )}

              <div className="flex items-center gap-2 text-[11px] text-[#9cb3a8]">
                <ShieldCheck size={14} className="text-[#c7f464]" />
                Demo checkout: No real payment will be deducted. Order saves to My Orders.
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-5 py-3.5 rounded-xl border border-white/15 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft size={14} /> Back
                </button>
                <button
                  type="button"
                  onClick={handleConfirmOrder}
                  className="flex-1 lime-button py-3.5 rounded-xl font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 size={17} />
                  <span>Confirm Order · {formatINR(totalAmount)}</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: ORDER CONFIRMED */}
          {step === 4 && confirmedOrder && (
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-4 space-y-4"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                className="w-20 h-20 mx-auto rounded-full bg-[#c7f464] text-[#061812] flex items-center justify-center shadow-[0_0_50px_rgba(199,244,100,0.5)]"
              >
                <PackageCheck size={38} />
              </motion.div>

              <div>
                <h3 className="font-display font-extrabold text-2xl text-white">
                  Thank you! Order Placed
                </h3>
                <p className="text-xs text-[#9cb3a8] mt-1">
                  Order ID:{' '}
                  <strong className="text-[#c7f464]">
                    {confirmedOrder.id}
                  </strong>{' '}
                  · {confirmedOrder.paymentMethod}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#071f17] border border-[#c7f464]/20 text-left text-xs space-y-1.5 max-w-md mx-auto">
                <div className="flex justify-between">
                  <span className="text-[#9cb3a8]">Estimated Delivery</span>
                  <span className="font-bold text-[#c7f464]">
                    {confirmedOrder.estimatedDelivery}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9cb3a8]">Deliver To</span>
                  <span className="text-white font-medium">
                    {confirmedOrder.address.city} ({confirmedOrder.address.pincode})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9cb3a8]">Total Paid</span>
                  <span className="font-bold text-white">
                    {formatINR(confirmedOrder.total)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    handleCloseReset();
                    onViewOrders();
                  }}
                  className="lime-button px-6 py-3 rounded-full font-display font-bold text-xs uppercase tracking-wider cursor-pointer"
                >
                  Track My Order
                </button>
                <button
                  type="button"
                  onClick={handleCloseReset}
                  className="px-6 py-3 rounded-full border border-white/20 text-white text-xs font-semibold hover:bg-white/10 cursor-pointer"
                >
                  Continue Shopping
                </button>
              </div>
            </motion.div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
