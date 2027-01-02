import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  signInWithPopup,
  signInAnonymously,
  GoogleAuthProvider,
  RecaptchaVerifier,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from './config';

/**
 * Create a new user in Firebase Auth + Firestore `users/{uid}` document
 */
export async function fbSignUp({ name, email, phone, password }) {
  if (!isFirebaseConfigured) throw new Error('Firebase is not configured');

  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await updateProfile(cred.user, { displayName: name.trim() });

  const profile = {
    uid: cred.user.uid,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    phone: phone.trim(),
    superCoins: 100,
    addresses: [],
    wishlist: [],
    pincode: '',
    createdAt: serverTimestamp(),
  };

  await setDoc(doc(db, 'users', cred.user.uid), profile, { merge: true });
  return profile;
}

/**
 * Sign in existing user via Firebase Auth (Email + Password)
 */
export async function fbLogin(email, password) {
  if (!isFirebaseConfigured) throw new Error('Firebase is not configured');
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  return fbLoadUserProfile(cred.user);
}

/**
 * Sign in / Sign up using Google Account popup ("Choose an account")
 */
export async function fbGoogleLogin() {
  if (!isFirebaseConfigured) throw new Error('Firebase is not configured');

  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  const cred = await signInWithPopup(auth, provider);
  const fbUser = cred.user;
  const userRef = doc(db, 'users', fbUser.uid);
  const snap = await getDoc(userRef);

  if (!snap.exists()) {
    await setDoc(
      userRef,
      {
        uid: fbUser.uid,
        name: fbUser.displayName || fbUser.email?.split('@')[0] || 'User',
        email: fbUser.email || '',
        phone: fbUser.phoneNumber || '',
        photoURL: fbUser.photoURL || '',
        superCoins: 100,
        addresses: [],
        wishlist: [],
        pincode: '',
        createdAt: serverTimestamp(),
      },
      { merge: true }
    );
  }

  return fbLoadUserProfile(fbUser);
}

/**
 * Save a Phone.Email-verified user into Firebase Auth (Anonymous session) + Firestore `users/{uid}`
 * Works seamlessly with strict Firestore Security Rules (`request.auth.uid == userId`).
 */
export async function fbSavePhoneEmailUser({ phone, name, countryCode = '+91' }) {
  if (!isFirebaseConfigured) throw new Error('Firebase is not configured');

  let fbUser = auth.currentUser;
  if (!fbUser) {
    const cred = await signInAnonymously(auth);
    fbUser = cred.user;
  }

  const userRef = doc(db, 'users', fbUser.uid);
  const snap = await getDoc(userRef);

  if (!snap.exists()) {
    await setDoc(
      userRef,
      {
        uid: fbUser.uid,
        name: name || `User ${phone.slice(-4)}`,
        email: '',
        phone,
        countryCode,
        provider: 'phone.email',
        superCoins: 100,
        addresses: [],
        wishlist: [],
        pincode: '',
        createdAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
      },
      { merge: true }
    );
  } else {
    await setDoc(
      userRef,
      {
        phone,
        countryCode,
        provider: 'phone.email',
        lastLoginAt: serverTimestamp(),
      },
      { merge: true }
    );
  }

  return fbLoadUserProfile(fbUser);
}

/**
 * Send real OTP SMS via Firebase Phone Auth (invisible reCAPTCHA)
 */
export async function fbSendPhoneOtp(fullPhoneNumber, containerId = 'recaptcha-container') {
  if (!isFirebaseConfigured) throw new Error('Firebase is not configured');

  if (window.recaptchaVerifier) {
    try {
      window.recaptchaVerifier.clear();
    } catch {
      // Ignore cleanup errors
    }
    window.recaptchaVerifier = null;
  }

  window.recaptchaVerifier = new RecaptchaVerifier(auth, containerId, {
    size: 'invisible',
  });

  const confirmationResult = await signInWithPhoneNumber(
    auth,
    fullPhoneNumber,
    window.recaptchaVerifier
  );
  return confirmationResult;
}

/**
 * Verify 6-digit OTP code and load/create user profile in Firestore
 */
export async function fbVerifyPhoneOtp(confirmationResult, otpCode) {
  if (!confirmationResult) throw new Error('Please request OTP first.');
  const cred = await confirmationResult.confirm(otpCode.trim());
  const userRef = doc(db, 'users', cred.user.uid);
  const snap = await getDoc(userRef);

  if (!snap.exists()) {
    await setDoc(
      userRef,
      {
        uid: cred.user.uid,
        name: `User ${cred.user.phoneNumber?.slice(-4) || ''}`.trim(),
        email: '',
        phone: cred.user.phoneNumber || '',
        superCoins: 100,
        addresses: [],
        wishlist: [],
        pincode: '',
        createdAt: serverTimestamp(),
      },
      { merge: true }
    );
  }

  return fbLoadUserProfile(cred.user);
}

/**
 * Sign out from Firebase Auth
 */
export async function fbLogout() {
  if (!isFirebaseConfigured) return;
  await signOut(auth);
}

/**
 * Fetch user profile, addresses, wishlist & orders from Firestore
 */
export async function fbLoadUserProfile(fbUser) {
  if (!isFirebaseConfigured || !fbUser) return null;

  const userRef = doc(db, 'users', fbUser.uid);
  const snap = await getDoc(userRef);

  let data;
  if (snap.exists()) {
    data = snap.data();
  } else {
    data = {
      uid: fbUser.uid,
      name:
        fbUser.displayName ||
        fbUser.email?.split('@')[0] ||
        (fbUser.phoneNumber ? `User ${fbUser.phoneNumber.slice(-4)}` : 'User'),
      email: fbUser.email || '',
      phone: fbUser.phoneNumber || '',
      superCoins: 100,
      addresses: [],
      wishlist: [],
      pincode: '',
      createdAt: serverTimestamp(),
    };
    await setDoc(userRef, data, { merge: true });
  }

  // Load user's orders from top-level `orders` collection
  let orders = [];
  try {
    const q = query(
      collection(db, 'orders'),
      where('userId', '==', fbUser.uid),
      orderBy('createdAt', 'desc')
    );
    const orderSnap = await getDocs(q);
    orders = orderSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch {
    // Fallback without orderBy if composite index isn't created yet
    const q = query(collection(db, 'orders'), where('userId', '==', fbUser.uid));
    const orderSnap = await getDocs(q);
    orders = orderSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }

  return {
    profile: {
      uid: fbUser.uid,
      name: data.name || fbUser.displayName || 'User',
      email: data.email || fbUser.email || '',
      phone: data.phone || fbUser.phoneNumber || '',
      photoURL: data.photoURL || fbUser.photoURL || '',
      superCoins: data.superCoins ?? 100,
      isSignedIn: true,
    },
    addresses: data.addresses || [],
    wishlist: data.wishlist || [],
    pincode: data.pincode || '',
    orders,
  };
}

/**
 * Sync user fields (addresses, wishlist, pincode, superCoins, name, phone)
 */
export async function fbSaveUserFields(uid, fields) {
  if (!isFirebaseConfigured || !uid) return;
  await setDoc(doc(db, 'users', uid), fields, { merge: true });
}

/**
 * Save a new order into Firestore `orders/{orderId}`
 */
export async function fbSaveOrder(uid, order) {
  if (!isFirebaseConfigured || !uid) return;
  await setDoc(doc(db, 'orders', order.id), {
    ...order,
    userId: uid,
    createdAt: serverTimestamp(),
  });
}

/**
 * Update order status (cancel / tracking step) in Firestore
 */
export async function fbUpdateOrderStatus(orderId, status, stepIndex) {
  if (!isFirebaseConfigured || !orderId) return;
  await updateDoc(doc(db, 'orders', orderId), { status, stepIndex });
}

/**
 * Save a product review in Firestore `reviews` collection
 */
export async function fbSaveReview(productId, review) {
  if (!isFirebaseConfigured) return;
  await addDoc(collection(db, 'reviews'), {
    productId,
    ...review,
    createdAt: serverTimestamp(),
  });
}
