import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  COUPONS,
  INITIAL_ADDRESSES,
  INITIAL_ORDERS,
  PRODUCTS,
} from '../data/products';
import { auth, isFirebaseConfigured } from '../firebase/config';
import {
  fbSignUp,
  fbLogin,
  fbGoogleLogin,
  fbSavePhoneEmailUser,
  fbSendPhoneOtp,
  fbVerifyPhoneOtp,
  fbLogout,
  fbLoadUserProfile,
  fbSaveUserFields,
  fbSaveOrder,
  fbUpdateOrderStatus,
  fbSaveReview,
} from '../firebase/dbService';

const StoreContext = createContext(null);

const STORAGE_KEY = 'oddawurld_store_v2';

const DEMO_EMAIL = 'shahabuddin@oddawurld.in';

const loadSavedState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export function StoreProvider({ children }) {
  const saved = useMemo(() => loadSavedState(), []);

  const [products, setProducts] = useState(saved?.products || PRODUCTS);
  const [cart, setCart] = useState(saved?.cart || []);
  const [savedForLater, setSavedForLater] = useState(saved?.savedForLater || []);
  const [wishlist, setWishlist] = useState(saved?.wishlist || []);
  const [compareIds, setCompareIds] = useState(saved?.compareIds || []);
  const [couponCode, setCouponCode] = useState(saved?.couponCode || '');

  // Accounts list (only demo account has sample data)
  const [accounts, setAccounts] = useState(
    saved?.accounts || [
      {
        name: 'Shahabuddin Shaikh',
        email: DEMO_EMAIL,
        phone: '+91 98765 43210',
        password: 'password123',
        superCoins: 420,
      },
    ]
  );

  // Logged-in user (starts logged out so any new visitor sees Login / empty state!)
  const [user, setUser] = useState(saved?.user || null);

  // Per-user data store: keyed by lowercase email (addresses, orders, pincode)
  const [userDataByEmail, setUserDataByEmail] = useState(
    saved?.userDataByEmail || {
      [DEMO_EMAIL]: {
        addresses: INITIAL_ADDRESSES,
        orders: INITIAL_ORDERS,
        pincode: '380009',
      },
    }
  );

  const [guestPincode, setGuestPincode] = useState(saved?.guestPincode || '');
  const [guestAddresses, setGuestAddresses] = useState(saved?.guestAddresses || []);
  const [guestOrders, setGuestOrders] = useState(saved?.guestOrders || []);
  const [toasts, setToasts] = useState([]);

  // Sync Firebase Auth state automatically when Firebase is configured
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return undefined;
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        return;
      }
      try {
        const loaded = await fbLoadUserProfile(fbUser);
        if (!loaded) return;
        const userKey =
          loaded.profile.uid ||
          loaded.profile.email?.toLowerCase() ||
          loaded.profile.phone;
        setUser(loaded.profile);
        setWishlist(loaded.wishlist || []);
        setUserDataByEmail((prev) => ({
          ...prev,
          [userKey]: {
            addresses: loaded.addresses || [],
            orders: loaded.orders || [],
            pincode: loaded.pincode || '',
          },
        }));
      } catch {
        // Keep current state if offline
      }
    });
    return () => unsub();
  }, []);

  const activeKey =
    user?.uid || user?.email?.toLowerCase() || user?.phone || null;
  const activeEmail = activeKey;
  const activeUserData = activeEmail
    ? userDataByEmail[activeEmail] || { addresses: [], orders: [], pincode: '' }
    : null;

  const addresses = activeEmail ? activeUserData.addresses : guestAddresses;
  const orders = activeEmail ? activeUserData.orders : guestOrders;
  const pincode = activeEmail ? activeUserData.pincode || '' : guestPincode;

  const updateActiveUserData = (updater) => {
    if (activeEmail) {
      setUserDataByEmail((prev) => {
        const current = prev[activeEmail] || {
          addresses: [],
          orders: [],
          pincode: '',
        };
        return {
          ...prev,
          [activeEmail]: updater(current),
        };
      });
    }
  };

  const setPincode = (pin) => {
    if (activeEmail) {
      updateActiveUserData((curr) => ({ ...curr, pincode: pin }));
      if (isFirebaseConfigured && user?.uid) {
        fbSaveUserFields(user.uid, { pincode: pin }).catch(() => {});
      }
    } else {
      setGuestPincode(pin);
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          products,
          cart,
          savedForLater,
          wishlist,
          compareIds,
          couponCode,
          accounts,
          user,
          userDataByEmail,
          guestPincode,
          guestAddresses,
          guestOrders,
        })
      );
    } catch {
      // Ignore quota errors
    }
  }, [
    products,
    cart,
    savedForLater,
    wishlist,
    compareIds,
    couponCode,
    accounts,
    user,
    userDataByEmail,
    guestPincode,
    guestAddresses,
    guestOrders,
  ]);

  const showToast = (message, type = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const addToCart = (product, options = {}) => {
    const color = options.color || product.colors?.[0]?.name || 'Standard';
    const variant = options.variant || product.variants?.[0]?.label || 'Standard';
    const delta =
      product.variants?.find((v) => v.label === variant)?.delta || 0;
    const unitPrice = product.price + delta;
    const unitMrp = product.mrp + delta;
    const key = `${product.id}__${color}__${variant}`;
    const qtyToAdd = options.qty || 1;

    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, qty: Math.min(10, item.qty + qtyToAdd) }
            : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          shortName: product.shortName,
          image: product.images[0],
          color,
          variant,
          price: unitPrice,
          mrp: unitMrp,
          qty: qtyToAdd,
          superCoins: product.superCoins,
        },
      ];
    });
    if (!options.silent) {
      showToast(`${product.shortName} added to cart`);
    }
  };

  const updateCartQty = (key, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, qty: Math.min(10, Math.max(0, item.qty + delta)) }
            : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const removeFromCart = (key) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
    showToast('Removed from cart', 'info');
  };

  const moveToSavedForLater = (key) => {
    const target = cart.find((item) => item.key === key);
    if (!target) return;
    setCart((prev) => prev.filter((item) => item.key !== key));
    setSavedForLater((prev) =>
      prev.some((i) => i.key === key) ? prev : [...prev, target]
    );
    showToast('Saved for later');
  };

  const moveSavedToCart = (key) => {
    const target = savedForLater.find((item) => item.key === key);
    if (!target) return;
    setSavedForLater((prev) => prev.filter((item) => item.key !== key));
    setCart((prev) =>
      prev.some((i) => i.key === key) ? prev : [...prev, target]
    );
    showToast('Moved back to cart');
  };

  const removeSaved = (key) => {
    setSavedForLater((prev) => prev.filter((item) => item.key !== key));
  };

  const toggleWishlist = (productId) => {
    const product = products.find((p) => p.id === productId);
    setWishlist((prev) => {
      const next = prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      if (prev.includes(productId)) {
        showToast(`Removed ${product?.shortName || 'item'} from wishlist`, 'info');
      } else {
        showToast(`Saved ${product?.shortName || 'item'} to wishlist`);
      }
      if (isFirebaseConfigured && user?.uid) {
        fbSaveUserFields(user.uid, { wishlist: next }).catch(() => {});
      }
      return next;
    });
  };

  const toggleCompare = (productId) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      }
      if (prev.length >= 3) {
        showToast('Compare up to 3 products at a time', 'info');
        return prev;
      }
      showToast('Added to compare list');
      return [...prev, productId];
    });
  };

  const clearCompare = () => setCompareIds([]);

  const applyCoupon = (rawCode) => {
    const code = rawCode.trim().toUpperCase();
    const coupon = COUPONS[code];
    if (!coupon) {
      return { ok: false, message: 'Invalid coupon code. Try ODDA10 or FIRSTBUY' };
    }
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    if (subtotal < coupon.minOrder) {
      return {
        ok: false,
        message: `Add items worth ₹${(coupon.minOrder - subtotal).toLocaleString('en-IN')} more to use ${code}`,
      };
    }
    setCouponCode(code);
    showToast(`Coupon ${code} applied!`);
    return { ok: true, message: `${code} applied: ${coupon.label}` };
  };

  const removeCoupon = () => {
    setCouponCode('');
    showToast('Coupon removed', 'info');
  };

  const cartSummary = useMemo(() => {
    const totalItems = cart.reduce((sum, i) => sum + i.qty, 0);
    const totalMrp = cart.reduce((sum, i) => sum + i.mrp * i.qty, 0);
    const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
    const productDiscount = Math.max(0, totalMrp - subtotal);
    const activeCoupon = couponCode ? COUPONS[couponCode] : null;
    let couponDiscount = 0;
    if (activeCoupon && subtotal >= activeCoupon.minOrder) {
      couponDiscount =
        activeCoupon.type === 'percent'
          ? Math.min(
              activeCoupon.maxDiscount,
              Math.round((subtotal * activeCoupon.value) / 100)
            )
          : activeCoupon.value;
    }
    const deliveryFee = subtotal === 0 || subtotal >= 999 ? 0 : 79;
    const total = Math.max(0, subtotal - couponDiscount + deliveryFee);
    const superCoinsEarned = cart.reduce(
      (sum, i) => sum + (i.superCoins || 50) * i.qty,
      0
    );
    return {
      totalItems,
      totalMrp,
      subtotal,
      productDiscount,
      couponDiscount,
      activeCoupon: couponDiscount > 0 ? activeCoupon : null,
      deliveryFee,
      total,
      totalSavings: productDiscount + couponDiscount + (subtotal >= 999 ? 79 : 0),
      superCoinsEarned,
    };
  }, [cart, couponCode]);

  const addAddress = (addr) => {
    const newAddr = {
      ...addr,
      id: `addr-${Date.now()}`,
      isDefault: addresses.length === 0,
    };
    if (activeEmail) {
      const nextList = [newAddr, ...addresses];
      updateActiveUserData((curr) => ({
        ...curr,
        addresses: [newAddr, ...curr.addresses],
      }));
      if (isFirebaseConfigured && user?.uid) {
        fbSaveUserFields(user.uid, { addresses: nextList }).catch(() => {});
      }
    } else {
      setGuestAddresses((prev) => [newAddr, ...prev]);
    }
    showToast('Delivery address saved');
    return newAddr;
  };

  const deleteAddress = (addrId) => {
    if (activeEmail) {
      const nextList = addresses.filter((a) => a.id !== addrId);
      updateActiveUserData((curr) => ({
        ...curr,
        addresses: curr.addresses.filter((a) => a.id !== addrId),
      }));
      if (isFirebaseConfigured && user?.uid) {
        fbSaveUserFields(user.uid, { addresses: nextList }).catch(() => {});
      }
    } else {
      setGuestAddresses((prev) => prev.filter((a) => a.id !== addrId));
    }
    showToast('Address removed', 'info');
  };

  const setDefaultAddress = (addrId) => {
    if (activeEmail) {
      const nextList = addresses.map((a) => ({
        ...a,
        isDefault: a.id === addrId,
      }));
      updateActiveUserData((curr) => ({
        ...curr,
        addresses: curr.addresses.map((a) => ({
          ...a,
          isDefault: a.id === addrId,
        })),
      }));
      if (isFirebaseConfigured && user?.uid) {
        fbSaveUserFields(user.uid, { addresses: nextList }).catch(() => {});
      }
    } else {
      setGuestAddresses((prev) =>
        prev.map((a) => ({ ...a, isDefault: a.id === addrId }))
      );
    }
    showToast('Default address updated');
  };

  const placeOrder = ({ address, paymentMethod, directItem = null }) => {
    const items = directItem ? [directItem] : cart;
    if (!items.length) return null;

    const total = directItem
      ? directItem.price * directItem.qty
      : cartSummary.total;
    const savings = directItem
      ? (directItem.mrp - directItem.price) * directItem.qty
      : cartSummary.totalSavings;
    const coins = directItem
      ? (directItem.superCoins || 80) * directItem.qty
      : cartSummary.superCoinsEarned;

    const deliveryDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
    const order = {
      id: `ODDA-2027-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      status: 'Order Placed',
      stepIndex: 0,
      paymentMethod,
      estimatedDelivery: deliveryDate.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      address,
      items: items.map((i) => ({
        productId: i.productId,
        name: i.name,
        image: i.image,
        color: i.color,
        variant: i.variant,
        qty: i.qty,
        price: i.price,
      })),
      total,
      savings,
      coupon: directItem ? null : couponCode || null,
    };

    if (activeEmail) {
      updateActiveUserData((curr) => ({
        ...curr,
        orders: [order, ...curr.orders],
      }));
      if (isFirebaseConfigured && user?.uid) {
        fbSaveOrder(user.uid, order).catch(() => {});
        fbSaveUserFields(user.uid, {
          superCoins: (user.superCoins || 0) + coins,
        }).catch(() => {});
      }
    } else {
      setGuestOrders((prev) => [order, ...prev]);
    }
    setUser((prev) =>
      prev ? { ...prev, superCoins: (prev.superCoins || 0) + coins } : prev
    );
    if (!directItem) {
      setCart([]);
      setCouponCode('');
    }
    showToast(`Order ${order.id} placed! +${coins} SuperCoins`);
    return order;
  };

  const cancelOrder = (orderId) => {
    const updater = (list) =>
      list.map((o) =>
        o.id === orderId ? { ...o, status: 'Cancelled', stepIndex: -1 } : o
      );
    if (activeEmail) {
      updateActiveUserData((curr) => ({
        ...curr,
        orders: updater(curr.orders),
      }));
      if (isFirebaseConfigured && user?.uid) {
        fbUpdateOrderStatus(orderId, 'Cancelled', -1).catch(() => {});
      }
    } else {
      setGuestOrders(updater);
    }
    showToast(`Order ${orderId} cancelled`, 'info');
  };

  const advanceOrderStatus = (orderId) => {
    const stages = [
      'Order Placed',
      'Packed',
      'Shipped',
      'Out for Delivery',
      'Delivered',
    ];
    let nextStage = null;
    let nextStep = null;
    const updater = (list) =>
      list.map((o) => {
        if (o.id !== orderId || o.stepIndex < 0 || o.stepIndex >= 4) return o;
        nextStep = o.stepIndex + 1;
        nextStage = stages[nextStep];
        return { ...o, stepIndex: nextStep, status: nextStage };
      });
    if (activeEmail) {
      updateActiveUserData((curr) => ({
        ...curr,
        orders: updater(curr.orders),
      }));
      if (isFirebaseConfigured && user?.uid && nextStage) {
        fbUpdateOrderStatus(orderId, nextStage, nextStep).catch(() => {});
      }
    } else {
      setGuestOrders(updater);
    }
    showToast('Tracking status updated!');
  };

  const loginUser = async (email, password) => {
    const cleanEmail = email.trim().toLowerCase();

    if (isFirebaseConfigured) {
      try {
        const loaded = await fbLogin(cleanEmail, password);
        if (loaded) {
          setUser(loaded.profile);
          setWishlist(loaded.wishlist || []);
          setUserDataByEmail((prev) => ({
            ...prev,
            [cleanEmail]: {
              addresses: loaded.addresses || [],
              orders: loaded.orders || [],
              pincode: loaded.pincode || '',
            },
          }));
          showToast(`Welcome back, ${loaded.profile.name.split(' ')[0]}!`);
          return { ok: true };
        }
      } catch (err) {
        return {
          ok: false,
          message:
            err?.code === 'auth/invalid-credential'
              ? 'Invalid email or password.'
              : err?.message || 'Login failed. Please try again.',
        };
      }
    }

    const match = accounts.find(
      (a) => a.email.toLowerCase() === cleanEmail && a.password === password
    );
    if (!match) {
      return {
        ok: false,
        message: 'Invalid email or password. Use "Auto-fill Demo Login" or Sign Up.',
      };
    }
    setUser({
      name: match.name,
      email: match.email,
      phone: match.phone,
      isSignedIn: true,
      superCoins: match.superCoins ?? 100,
    });
    showToast(`Welcome back, ${match.name.split(' ')[0]}!`);
    return { ok: true };
  };

  const registerUser = async ({ name, email, phone, password }) => {
    const cleanEmail = email.trim().toLowerCase();

    if (isFirebaseConfigured) {
      try {
        const profile = await fbSignUp({
          name,
          email: cleanEmail,
          phone,
          password,
        });
        setUser({ ...profile, isSignedIn: true });
        setUserDataByEmail((prev) => ({
          ...prev,
          [cleanEmail]: { addresses: [], orders: [], pincode: '' },
        }));
        showToast('Account created in Firebase! +100 Bonus SuperCoins 🎉');
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          message:
            err?.code === 'auth/email-already-in-use'
              ? 'Email already registered. Please login.'
              : err?.message || 'Sign up failed.',
        };
      }
    }

    if (accounts.some((a) => a.email.toLowerCase() === cleanEmail)) {
      return {
        ok: false,
        message: 'An account with this email already exists. Please login.',
      };
    }
    const newAccount = {
      name: name.trim(),
      email: cleanEmail,
      phone: phone.trim(),
      password,
      superCoins: 100,
    };
    setAccounts((prev) => [...prev, newAccount]);
    setUserDataByEmail((prev) => ({
      ...prev,
      [cleanEmail]: { addresses: [], orders: [], pincode: '' },
    }));
    setUser({
      name: newAccount.name,
      email: newAccount.email,
      phone: newAccount.phone,
      isSignedIn: true,
      superCoins: 100,
    });
    showToast('Account created! +100 Bonus SuperCoins 🎉');
    return { ok: true };
  };

  const loginWithGoogle = async () => {
    if (!isFirebaseConfigured) {
      return {
        ok: false,
        message: 'Google Sign-In requires Firebase configuration.',
      };
    }
    try {
      const loaded = await fbGoogleLogin();
      if (loaded) {
        const userKey =
          loaded.profile.uid ||
          loaded.profile.email?.toLowerCase() ||
          loaded.profile.phone;
        setUser(loaded.profile);
        setWishlist(loaded.wishlist || []);
        setUserDataByEmail((prev) => ({
          ...prev,
          [userKey]: {
            addresses: loaded.addresses || [],
            orders: loaded.orders || [],
            pincode: loaded.pincode || '',
          },
        }));
        showToast(`Welcome, ${loaded.profile.name.split(' ')[0]}! 🎉`);
        return { ok: true };
      }
      return { ok: false, message: 'Google sign-in failed.' };
    } catch (err) {
      if (err?.code === 'auth/popup-closed-by-user') {
        return { ok: false, message: 'Google sign-in popup was closed.' };
      }
      if (err?.code === 'auth/operation-not-allowed') {
        return {
          ok: false,
          message:
            'Google Sign-In is OFF in Firebase. Enable Google in Authentication → Sign-in method.',
        };
      }
      return {
        ok: false,
        message: err?.message || 'Google sign-in failed. Please try again.',
      };
    }
  };

  const sendPhoneOtp = async (fullPhoneNumber, containerId) => {
    if (!isFirebaseConfigured) {
      return {
        ok: false,
        message: 'Firebase Phone OTP requires Firebase configuration.',
      };
    }
    try {
      const confirmation = await fbSendPhoneOtp(fullPhoneNumber, containerId);
      showToast(`OTP sent to ${fullPhoneNumber}`);
      return { ok: true, confirmation };
    } catch (err) {
      let msg = err?.message || 'Could not send OTP.';
      if (err?.code === 'auth/operation-not-allowed') {
        msg =
          'Phone login is OFF in Firebase. Enable Phone in Authentication → Sign-in method (or click "Use Email-ID").';
      } else if (err?.code === 'auth/invalid-phone-number') {
        msg = 'Please enter a valid phone number (e.g. 10-digit mobile number).';
      } else if (err?.code === 'auth/too-many-requests') {
        msg = 'Too many OTP requests. Try again later or use Email-ID.';
      }
      return { ok: false, message: msg };
    }
  };

  const verifyPhoneOtp = async (confirmation, otpCode) => {
    try {
      const loaded = await fbVerifyPhoneOtp(confirmation, otpCode);
      if (loaded) {
        const userKey =
          loaded.profile.uid ||
          loaded.profile.email?.toLowerCase() ||
          loaded.profile.phone;
        setUser(loaded.profile);
        setWishlist(loaded.wishlist || []);
        setUserDataByEmail((prev) => ({
          ...prev,
          [userKey]: {
            addresses: loaded.addresses || [],
            orders: loaded.orders || [],
            pincode: loaded.pincode || '',
          },
        }));
        showToast(`Logged in with ${loaded.profile.phone}!`);
        return { ok: true };
      }
      return { ok: false, message: 'Verification failed.' };
    } catch (err) {
      return {
        ok: false,
        message:
          err?.code === 'auth/invalid-verification-code'
            ? 'Invalid OTP code. Please check and try again.'
            : err?.message || 'OTP verification failed.',
      };
    }
  };

  const loginWithPhoneEmail = async ({ phone, name, countryCode = '+91' }) => {
    const cleanPhone = (phone || '').trim();
    if (!cleanPhone) {
      return { ok: false, message: 'Verified phone number missing.' };
    }

    // Try saving to Firebase Firestore via Anonymous Auth session first
    if (isFirebaseConfigured) {
      try {
        const loaded = await fbSavePhoneEmailUser({
          phone: cleanPhone,
          name,
          countryCode,
        });
        if (loaded) {
          const userKey = loaded.profile.uid || cleanPhone;
          setUser({ ...loaded.profile, provider: 'phone.email' });
          setWishlist(loaded.wishlist || []);
          setUserDataByEmail((prev) => ({
            ...prev,
            [userKey]: {
              addresses: loaded.addresses || [],
              orders: loaded.orders || [],
              pincode: loaded.pincode || '',
            },
          }));
          showToast(`Verified & saved to Firebase: ${cleanPhone} 🎉`);
          return { ok: true };
        }
      } catch (err) {
        if (err?.code === 'auth/admin-restricted-operation' || err?.code === 'auth/operation-not-allowed') {
          showToast('Enable "Anonymous" in Firebase Auth to sync phone users to Firestore', 'info');
        }
      }
    }

    // Graceful localStorage fallback
    const existing = accounts.find((a) => a.phone === cleanPhone);
    const displayName =
      existing?.name || name || `User ${cleanPhone.slice(-4)}`;
    const coins = existing?.superCoins ?? 100;

    if (!existing) {
      setAccounts((prev) => [
        ...prev,
        {
          name: displayName,
          email: '',
          phone: cleanPhone,
          password: '',
          superCoins: 100,
        },
      ]);
      setUserDataByEmail((prev) => ({
        ...prev,
        [cleanPhone]: prev[cleanPhone] || {
          addresses: [],
          orders: [],
          pincode: '',
        },
      }));
    }

    setUser({
      name: displayName,
      email: existing?.email || '',
      phone: cleanPhone,
      superCoins: coins,
      isSignedIn: true,
      provider: 'phone.email',
    });
    showToast(`Phone verified! Logged in as ${cleanPhone} 🎉`);
    return { ok: true };
  };

  const logoutUser = () => {
    if (isFirebaseConfigured) {
      fbLogout().catch(() => {});
    }
    setUser(null);
    showToast('You have been logged out', 'info');
  };

  const addReview = (productId, review) => {
    if (isFirebaseConfigured) {
      fbSaveReview(productId, review).catch(() => {});
    }
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const newReview = {
          id: `rev-${Date.now()}`,
          date: new Date().toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          }),
          verified: true,
          ...review,
        };
        const updatedReviews = [newReview, ...(p.reviews || [])];
        const avg =
          (p.rating * p.reviewCount + Number(review.rating)) /
          (p.reviewCount + 1);
        return {
          ...p,
          reviews: updatedReviews,
          reviewCount: p.reviewCount + 1,
          rating: Math.round(avg * 10) / 10,
        };
      })
    );
    showToast('Thanks! Your review is live.');
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        cart,
        savedForLater,
        wishlist,
        compareIds,
        addresses,
        orders,
        couponCode,
        accounts,
        user,
        setUser,
        loginUser,
        loginWithGoogle,
        loginWithPhoneEmail,
        sendPhoneOtp,
        verifyPhoneOtp,
        registerUser,
        logoutUser,
        pincode,
        setPincode,
        toasts,
        showToast,
        addToCart,
        updateCartQty,
        removeFromCart,
        moveToSavedForLater,
        moveSavedToCart,
        removeSaved,
        toggleWishlist,
        toggleCompare,
        clearCompare,
        applyCoupon,
        removeCoupon,
        cartSummary,
        addAddress,
        deleteAddress,
        setDefaultAddress,
        placeOrder,
        cancelOrder,
        advanceOrderStatus,
        addReview,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
};
