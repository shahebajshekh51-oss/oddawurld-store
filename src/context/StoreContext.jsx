import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  COUPONS,
  INITIAL_ADDRESSES,
  INITIAL_ORDERS,
  PRODUCTS,
} from '../data/products';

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

  const activeEmail = user?.email?.toLowerCase() || null;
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
      if (prev.includes(productId)) {
        showToast(`Removed ${product?.shortName || 'item'} from wishlist`, 'info');
        return prev.filter((id) => id !== productId);
      }
      showToast(`Saved ${product?.shortName || 'item'} to wishlist`);
      return [...prev, productId];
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
      updateActiveUserData((curr) => ({
        ...curr,
        addresses: [newAddr, ...curr.addresses],
      }));
    } else {
      setGuestAddresses((prev) => [newAddr, ...prev]);
    }
    showToast('Delivery address saved');
    return newAddr;
  };

  const deleteAddress = (addrId) => {
    if (activeEmail) {
      updateActiveUserData((curr) => ({
        ...curr,
        addresses: curr.addresses.filter((a) => a.id !== addrId),
      }));
    } else {
      setGuestAddresses((prev) => prev.filter((a) => a.id !== addrId));
    }
    showToast('Address removed', 'info');
  };

  const setDefaultAddress = (addrId) => {
    if (activeEmail) {
      updateActiveUserData((curr) => ({
        ...curr,
        addresses: curr.addresses.map((a) => ({
          ...a,
          isDefault: a.id === addrId,
        })),
      }));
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
      id: `ODDA-2026-${Math.floor(1000 + Math.random() * 9000)}`,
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
    const updater = (list) =>
      list.map((o) => {
        if (o.id !== orderId || o.stepIndex < 0 || o.stepIndex >= 4) return o;
        const nextIdx = o.stepIndex + 1;
        return { ...o, stepIndex: nextIdx, status: stages[nextIdx] };
      });
    if (activeEmail) {
      updateActiveUserData((curr) => ({
        ...curr,
        orders: updater(curr.orders),
      }));
    } else {
      setGuestOrders(updater);
    }
    showToast('Tracking status updated!');
  };

  const loginUser = (email, password) => {
    const cleanEmail = email.trim().toLowerCase();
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

  const registerUser = ({ name, email, phone, password }) => {
    const cleanEmail = email.trim().toLowerCase();
    if (accounts.some((a) => a.email.toLowerCase() === cleanEmail)) {
      return { ok: false, message: 'An account with this email already exists. Please login.' };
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
    showToast(`Account created! +100 Bonus SuperCoins 🎉`);
    return { ok: true };
  };

  const logoutUser = () => {
    setUser(null);
    showToast('You have been logged out', 'info');
  };

  const addReview = (productId, review) => {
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
