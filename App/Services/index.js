import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  query,
  where,
  limit,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db, getFirebaseAuth } from '../Config/firebase';

const getCurrentUid = async () => {
  const auth = getFirebaseAuth();
  const current = auth && auth.currentUser;
  if (current && current.uid) return current.uid;
  return await AsyncStorage.getItem('userToken');
};

const toUserObject = (uid, data) => ({ userId: uid, id: uid, ...data });

export const fetchData = async (userId) => {
  try {
    const uid = userId || (await getCurrentUid());
    if (!uid) return null;
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? toUserObject(uid, snap.data()) : null;
  } catch (error) {
    console.error('Error fetching user data:', error);
    return null;
  }
};

export const registerUser = async (name, email, password, setloading) => {
  setloading(true);
  try {
    const auth = getFirebaseAuth();
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    const uid = credential.user.uid;
    const userData = {
      name,
      email,
      username: '',
      hasSetUsername: false,
      hasSetPayment: false,
      createdAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'users', uid), userData);
    await AsyncStorage.setItem('users', JSON.stringify({ userId: uid, ...userData }));
    setloading(false);
    return { success: true, data: { userId: uid, ...userData } };
  } catch (error) {
    console.error('Failed to register user:', error);
    setloading(false);
    return { success: false, message: error.message || 'Failed to register user' };
  }
};

export const loginUser = async (email, password, setloading, setUser) => {
  setloading(true);
  try {
    const auth = getFirebaseAuth();
    const credential = await signInWithEmailAndPassword(auth, email, password);
    const uid = credential.user.uid;
    const snap = await getDoc(doc(db, 'users', uid));
    let userData;
    if (snap.exists()) {
      userData = toUserObject(uid, snap.data());
    } else {
      userData = {
        userId: uid,
        id: uid,
        name: credential.user.displayName || '',
        email,
        username: '',
        hasSetUsername: false,
        hasSetPayment: false,
      };
      await setDoc(doc(db, 'users', uid), {
        name: userData.name,
        email,
        username: '',
        hasSetUsername: false,
        hasSetPayment: false,
        createdAt: serverTimestamp(),
      });
    }
    await AsyncStorage.setItem('userToken', uid);
    await AsyncStorage.setItem('userData', JSON.stringify(userData));
    setUser(userData);
    setloading(false);
    return { success: true, message: 'Login successfully' };
  } catch (error) {
    console.error('Failed to login user:', error);
    setloading(false);
    return { success: false, message: error.message || 'Failed to login user' };
  }
};

export const updateUsernameInDatabase = async (username, setloading, setUser) => {
  setloading(true);
  try {
    const uid = await getCurrentUid();
    if (!uid) throw new Error('Not authenticated');
    const cleanUsername = username.trim().toLowerCase();
    const existing = await getDocs(
      query(collection(db, 'users'), where('username', '==', cleanUsername), limit(1))
    );
    if (!existing.empty && existing.docs[0].id !== uid) {
      throw new Error('Username already taken');
    }
    await updateDoc(doc(db, 'users', uid), {
      username: cleanUsername,
      hasSetUsername: true,
    });
    setUser(prevUser => {
      const updated = { ...prevUser, hasSetUsername: true, username: cleanUsername };
      AsyncStorage.setItem('userData', JSON.stringify(updated));
      return updated;
    });
    setloading(false);
    return { success: true, message: 'Username updated successfully' };
  } catch (error) {
    console.error('Error updating username in database:', error);
    setloading(false);
    return { success: false, message: error.message || 'Failed to update username in database' };
  }
};

export const updatePaymentInDatabase = async (paymentMethod, accountHolder, accountNumber, setloading, setUser) => {
  setloading(true);
  try {
    const uid = await getCurrentUid();
    if (!uid) throw new Error('Not authenticated');
    await updateDoc(doc(db, 'users', uid), {
      paymentMethod,
      accountHolder,
      accountNumber,
      hasSetPayment: true,
    });
    setUser(prevUser => {
      const updated = {
        ...prevUser,
        hasSetPayment: true,
        paymentMethod,
        accountHolder,
        accountNumber,
      };
      AsyncStorage.setItem('userData', JSON.stringify(updated));
      return updated;
    });
    setloading(false);
    return { success: true, message: 'Payment updated successfully' };
  } catch (error) {
    console.error('Error updating payment in database:', error);
    setloading(false);
    return { success: false, message: error.message || 'Failed to update payment in database' };
  }
};

export const logoutUser = async (setIsLoggedIn, setloading, setUser) => {
  try {
    await signOut(getFirebaseAuth());
  } catch (error) {
    console.error('Failed to sign out from Firebase:', error);
  }
  try {
    await AsyncStorage.removeItem('userToken');
    await AsyncStorage.removeItem('userData');
    setUser({});
    setIsLoggedIn(false);
    setloading(false);
    return { success: true, message: 'Logout berhasil' };
  } catch (error) {
    console.error('Gagal logout:', error);
    return { success: false, message: 'Gagal logout' };
  }
};

export const getAllUser = async (text) => {
  try {
    const usersRef = collection(db, 'users');
    const t = (text || '').trim().toLowerCase();
    let snap;
    if (!t) {
      snap = await getDocs(query(usersRef, limit(20)));
    } else {
      snap = await getDocs(
        query(
          usersRef,
          where('username', '>=', t),
          where('username', '<=', t + '\uf8ff'),
          limit(20)
        )
      );
    }
    const data = snap.docs.map(d => ({ id: d.id, userId: d.id, ...d.data() }));
    return { data };
  } catch (error) {
    console.error('Failed to fetch users:', error);
    throw new Error('Failed to fetch users');
  }
};

export const checkLoginStatus = async () => {
  try {
    const auth = getFirebaseAuth();
    if (auth && auth.currentUser) return true;
    const userToken = await AsyncStorage.getItem('userToken');
    return userToken !== null;
  } catch (error) {
    console.error('Error checking login status:', error);
    return false;
  }
};

export const fetchWishlist = async () => {
  try {
    const uid = await getCurrentUid();
    if (!uid) return { data: [] };
    const wishlistsRef = collection(db, 'wishlists');
    const ownSnap = await getDocs(query(wishlistsRef, where('ownerId', '==', uid)));
    const collabSnap = await getDocs(
      query(wishlistsRef, where('collaborators', 'array-contains', uid))
    );
    const byId = new Map();
    [...ownSnap.docs, ...collabSnap.docs].forEach(d => {
      byId.set(d.id, { id: d.id, ...d.data() });
    });
    return { data: Array.from(byId.values()) };
  } catch (error) {
    console.error('Failed to fetch wishlist:', error);
    throw new Error('Failed to fetch wishlist');
  }
};

export const createWishlist = async (title, date, description, type, addCollaborators, category, privacy) => {
  try {
    const uid = await getCurrentUid();
    if (!uid) throw new Error('Not authenticated');
    const docRef = await addDoc(collection(db, 'wishlists'), {
      ownerId: uid,
      title,
      eventDate: date,
      description: description || '',
      type: type || 'PERSONAL',
      collaborators: addCollaborators || [],
      category: category || '',
      privacy: privacy || 'private',
      createdAt: serverTimestamp(),
    });
    return { success: true, data: { id: docRef.id } };
  } catch (error) {
    console.error('Failed to create wishlist:', error);
    throw new Error('Failed to create wishlist');
  }
};

export const createItemWishlist = async (productLink, itemName, price, detail, wishlistId, targetPrice) => {
  const numericPrice = parseFloat(price);
  const numericTarget = targetPrice ? parseFloat(targetPrice) : null;
  try {
    const docRef = await addDoc(collection(db, 'wishlists', wishlistId, 'items'), {
      name: itemName,
      details: detail || '',
      price: numericPrice,
      targetPrice: numericTarget,
      link: productLink || '',
      claimedBy: null,
      createdAt: serverTimestamp(),
    });
    return { success: true, data: { id: docRef.id } };
  } catch (error) {
    console.error('Failed to create item wishlist:', error);
    throw new Error('Failed to create item wishlist');
  }
};

export const getAllItemWishlist = async (wishlistId) => {
  try {
    const snap = await getDocs(collection(db, 'wishlists', wishlistId, 'items'));
    const items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    items.sort((a, b) => {
      const at = a.createdAt?.toMillis ? a.createdAt.toMillis() : new Date(a.createdAt || 0).getTime();
      const bt = b.createdAt?.toMillis ? b.createdAt.toMillis() : new Date(b.createdAt || 0).getTime();
      return bt - at;
    });
    return { data: items };
  } catch (error) {
    console.error('Failed to get all items from wishlist:', error);
    throw new Error('Failed to get all items from wishlist');
  }
};

export const deleteWishlist = async (wishlistId) => {
  try {
    const batch = writeBatch(db);
    const subcollections = ['items', 'comments', 'polls'];
    for (const name of subcollections) {
      const snap = await getDocs(collection(db, 'wishlists', wishlistId, name));
      snap.docs.forEach(d => batch.delete(d.ref));
    }
    batch.delete(doc(db, 'wishlists', wishlistId));
    await batch.commit();
    return { success: true };
  } catch (error) {
    console.error('Failed to delete wishlist:', error);
    throw new Error('Failed to delete wishlist');
  }
};

export const updateWishlist = async (wishlistId, payload = {}) => {
  try {
    const clean = { updatedAt: serverTimestamp() };
    ['title', 'eventDate', 'description', 'category', 'privacy', 'type'].forEach((key) => {
      if (payload[key] !== undefined) clean[key] = payload[key];
    });
    await updateDoc(doc(db, 'wishlists', wishlistId), clean);
    return { success: true };
  } catch (error) {
    console.error('Failed to update wishlist:', error);
    throw new Error('Failed to update wishlist');
  }
};

export const setWishlistCompleted = async (wishlistId, completed) => {
  try {
    await updateDoc(doc(db, 'wishlists', wishlistId), {
      completed: !!completed,
      completedAt: completed ? serverTimestamp() : null,
    });
    return { success: true };
  } catch (error) {
    console.error('Failed to update wishlist status:', error);
    throw new Error('Failed to update wishlist status');
  }
};

export const deleteItemWishlist = async (wishlistId, itemId) => {
  try {
    await deleteDoc(doc(db, 'wishlists', wishlistId, 'items', itemId));
    return { success: true };
  } catch (error) {
    console.error('Failed to delete item:', error);
    throw new Error('Failed to delete item');
  }
};

const normalizePollOptions = (options) =>
  (Array.isArray(options) ? options : []).map((option) => {
    if (typeof option === 'string') return { text: option, votes: 0 };
    return {
      text: String(option && option.text ? option.text : ''),
      votes: Number(option && option.votes) || 0,
    };
  });

export const createPoll = async (wishlistId, title, options) => {
  try {
    const uid = await getCurrentUid();
    const cleanOptions = normalizePollOptions(options)
      .map((option) => ({ text: option.text.trim(), votes: 0 }))
      .filter((option) => option.text !== '');
    if (!title || !title.trim()) throw new Error('Judul polling kosong');
    if (cleanOptions.length < 2) throw new Error('Isi minimal dua opsi');
    const docRef = await addDoc(collection(db, 'wishlists', wishlistId, 'polls'), {
      title: title.trim(),
      options: cleanOptions,
      createdBy: uid,
      createdAt: serverTimestamp(),
    });
    return { success: true, data: { id: docRef.id } };
  } catch (error) {
    console.error('Failed to create poll:', error);
    throw new Error('Failed to create poll: ' + error.message);
  }
};

export const getPolls = async (wishlistId) => {
  try {
    const snap = await getDocs(collection(db, 'wishlists', wishlistId, 'polls'));
    const polls = snap.docs
      .map((d) => ({ id: d.id, ...d.data(), options: normalizePollOptions(d.data().options) }))
      .sort((a, b) => {
        const at = a.createdAt && a.createdAt.toMillis ? a.createdAt.toMillis() : 0;
        const bt = b.createdAt && b.createdAt.toMillis ? b.createdAt.toMillis() : 0;
        return bt - at;
      });
    return { data: polls };
  } catch (error) {
    console.error('Failed to get polls:', error);
    return { data: [] };
  }
};

export const votePoll = async (wishlistId, pollId, optionIndex) => {
  try {
    const ref = doc(db, 'wishlists', wishlistId, 'polls', pollId);
    const snap = await getDoc(ref);
    if (!snap.exists()) throw new Error('Polling tidak ditemukan');
    const options = normalizePollOptions(snap.data().options);
    if (!options[optionIndex]) throw new Error('Opsi tidak valid');
    options[optionIndex] = {
      ...options[optionIndex],
      votes: (options[optionIndex].votes || 0) + 1,
    };
    await updateDoc(ref, { options });
    return { success: true, options };
  } catch (error) {
    console.error('Failed to vote poll:', error);
    throw new Error('Failed to vote poll');
  }
};

export const claimItem = async (wishlistId, itemId, claimedBy) => {
  try {
    const uid = claimedBy || (await getCurrentUid());
    await updateDoc(doc(db, 'wishlists', wishlistId, 'items', itemId), {
      claimedBy: uid || null,
    });
    return { success: true };
  } catch (error) {
    console.error('Failed to claim item:', error);
    throw new Error('Failed to claim item');
  }
};

export const addComment = async (wishlistId, text) => {
  try {
    const uid = await getCurrentUid();
    const docRef = await addDoc(collection(db, 'wishlists', wishlistId, 'comments'), {
      text,
      userId: uid,
      createdAt: serverTimestamp(),
    });
    return { success: true, data: { id: docRef.id } };
  } catch (error) {
    console.error('Failed to add comment:', error);
    throw new Error('Failed to add comment');
  }
};

export const getComments = async (wishlistId) => {
  try {
    const snap = await getDocs(collection(db, 'wishlists', wishlistId, 'comments'));
    return { data: snap.docs.map(d => ({ id: d.id, ...d.data() })) };
  } catch (error) {
    console.error('Failed to get comments:', error);
    return { data: [] };
  }
};
