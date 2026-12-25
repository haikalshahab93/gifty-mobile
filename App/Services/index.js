import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import {
  arrayRemove,
  arrayUnion,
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
import { ITEM_EDIT_WINDOW_MS, toMillis } from '../Utils/format';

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
      inviteCode: randomCode(),
      createdAt: serverTimestamp(),
    });
    await logActivity(docRef.id, 'create', 'membuat wishlist ini');
    return { success: true, data: { id: docRef.id } };
  } catch (error) {
    console.error('Failed to create wishlist:', error);
    throw new Error('Failed to create wishlist');
  }
};

export const createItemWishlist = async (productLink, itemName, price, detail, wishlistId, targetPrice, image = '') => {
  const numericPrice = parseFloat(price);
  const numericTarget = targetPrice ? parseFloat(targetPrice) : null;
  try {
    const docRef = await addDoc(collection(db, 'wishlists', wishlistId, 'items'), {
      name: itemName,
      details: detail || '',
      price: numericPrice,
      targetPrice: numericTarget,
      link: productLink || '',
      image: image || '',
      claimedBy: null,
      claimedByName: '',
      createdAt: serverTimestamp(),
    });
    await logActivity(wishlistId, 'item', `menambahkan hadiah "${itemName}"`);
    return { success: true, data: { id: docRef.id } };
  } catch (error) {
    console.error('Failed to create item wishlist:', error);
    throw new Error('Failed to create item wishlist');
  }
};

export const updateItemWishlist = async (wishlistId, itemId, payload = {}) => {
  try {
    const ref = doc(db, 'wishlists', wishlistId, 'items', itemId);
    const snap = await getDoc(ref);
    if (!snap.exists()) throw new Error('ITEM_NOT_FOUND');
    const created = toMillis(snap.data().createdAt);
    if (!created || Date.now() >= created + ITEM_EDIT_WINDOW_MS) {
      throw new Error('ITEM_EDIT_EXPIRED');
    }
    const clean = { updatedAt: serverTimestamp() };
    if (payload.name !== undefined) clean.name = String(payload.name).trim() || 'Hadiah';
    if (payload.details !== undefined) clean.details = payload.details || '';
    if (payload.price !== undefined) clean.price = parseFloat(payload.price) || 0;
    if (payload.targetPrice !== undefined) clean.targetPrice = payload.targetPrice ? parseFloat(payload.targetPrice) : null;
    if (payload.link !== undefined) clean.link = payload.link || '';
    if (payload.image !== undefined) clean.image = payload.image || '';
    await updateDoc(ref, clean);
    await logActivity(wishlistId, 'item', `mengubah hadiah "${clean.name || 'hadiah'}"`);
    return { success: true };
  } catch (error) {
    console.error('Failed to update item:', error);
    if (error && (error.message === 'ITEM_EDIT_EXPIRED' || error.message === 'ITEM_NOT_FOUND')) {
      throw error;
    }
    throw new Error('Failed to update item');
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
    const subcollections = ['items', 'comments', 'polls', 'activity'];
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

/* ------------------------------------------------------------------ *
 * Aktivitas wishlist (timeline)
 * ------------------------------------------------------------------ */

export const getMyProfile = async () => {
  try {
    const uid = await getCurrentUid();
    if (!uid) return null;
    const snap = await getDoc(doc(db, 'users', uid));
    const data = snap.exists() ? snap.data() : {};
    return {
      userId: uid,
      name: data.name || data.username || 'Pengguna',
      username: data.username || '',
    };
  } catch (error) {
    console.error('Failed to load profile:', error);
    return null;
  }
};

export const getUserProfile = async (uid) => {
  if (!uid) return null;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return { userId: uid, name: 'Pengguna' };
    const data = snap.data();
    return {
      userId: uid,
      name: data.name || data.username || 'Pengguna',
      username: data.username || '',
    };
  } catch (error) {
    console.error('Failed to load user:', error);
    return { userId: uid, name: 'Pengguna' };
  }
};

export const logActivity = async (wishlistId, type, message) => {
  if (!wishlistId || !message) return { success: false };
  try {
    const profile = await getMyProfile();
    await addDoc(collection(db, 'wishlists', wishlistId, 'activity'), {
      type: type || 'info',
      message,
      actorId: profile ? profile.userId : null,
      actorName: profile ? profile.name : '',
      createdAt: serverTimestamp(),
    });
    return { success: true };
  } catch (error) {
    console.error('Failed to log activity:', error);
    return { success: false };
  }
};

export const getActivity = async (wishlistId, max = 25) => {
  if (!wishlistId) return { data: [] };
  try {
    const snap = await getDocs(collection(db, 'wishlists', wishlistId, 'activity'));
    const data = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => {
        const at = a.createdAt && a.createdAt.toMillis ? a.createdAt.toMillis() : 0;
        const bt = b.createdAt && b.createdAt.toMillis ? b.createdAt.toMillis() : 0;
        return bt - at;
      })
      .slice(0, max);
    return { data };
  } catch (error) {
    console.error('Failed to load activity:', error);
    return { data: [] };
  }
};

/* ------------------------------------------------------------------ *
 * Kode undangan & gabung wishlist
 * ------------------------------------------------------------------ */

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const randomCode = (length = 6) => {
  let code = '';
  for (let i = 0; i < length; i += 1) {
    code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
  }
  return code;
};

export const ensureInviteCode = async (wishlistId) => {
  try {
    const ref = doc(db, 'wishlists', wishlistId);
    const snap = await getDoc(ref);
    if (!snap.exists()) throw new Error('Wishlist tidak ditemukan');
    const current = snap.data().inviteCode;
    if (current) return { success: true, code: current };
    const code = randomCode();
    await updateDoc(ref, { inviteCode: code, inviteCodeAt: serverTimestamp() });
    return { success: true, code };
  } catch (error) {
    console.error('Failed to ensure invite code:', error);
    return { success: false, code: '', message: error.message };
  }
};

export const getWishlistById = async (wishlistId) => {
  try {
    const snap = await getDoc(doc(db, 'wishlists', wishlistId));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  } catch (error) {
    console.error('Failed to load wishlist:', error);
    return null;
  }
};

export const joinWishlistByCode = async (rawCode) => {
  const code = String(rawCode || '').trim().toUpperCase();
  if (code.length < 4) {
    return { success: false, message: 'Kode undangan terlalu pendek' };
  }
  try {
    const uid = await getCurrentUid();
    if (!uid) return { success: false, message: 'Kamu belum masuk' };
    const snap = await getDocs(
      query(collection(db, 'wishlists'), where('inviteCode', '==', code), limit(1))
    );
    if (snap.empty) {
      return { success: false, message: 'Kode tidak ditemukan. Periksa kembali.' };
    }
    const target = snap.docs[0];
    const data = target.data();
    if (data.ownerId === uid) {
      return { success: true, alreadyMember: true, wishlist: { id: target.id, ...data }, message: 'Ini wishlist milikmu sendiri' };
    }
    if (Array.isArray(data.collaborators) && data.collaborators.includes(uid)) {
      return { success: true, alreadyMember: true, wishlist: { id: target.id, ...data }, message: 'Kamu sudah jadi kolaborator' };
    }
    await updateDoc(target.ref, { collaborators: arrayUnion(uid) });
    await logActivity(target.id, 'join', 'bergabung sebagai kolaborator');
    return {
      success: true,
      alreadyMember: false,
      wishlist: { id: target.id, ...data, collaborators: [...(data.collaborators || []), uid] },
      message: `Berhasil bergabung ke "${data.title || 'wishlist'}"`,
    };
  } catch (error) {
    console.error('Failed to join wishlist:', error);
    return { success: false, message: error.message || 'Gagal bergabung' };
  }
};

/* ------------------------------------------------------------------ *
 * Ringkasan & pencarian lintas wishlist
 * ------------------------------------------------------------------ */

export const getStatsOverview = async () => {
  try {
    const listResult = await fetchWishlist();
    const lists = listResult && listResult.data ? listResult.data : [];
    const rows = [];
    const categories = {};
    let totalItems = 0;
    let claimedItems = 0;
    let totalValue = 0;
    let claimedValue = 0;
    let savingValue = 0;

    for (const list of lists) {
      let items = [];
      try {
        const result = await getAllItemWishlist(list.id);
        items = result && result.data ? result.data : [];
      } catch (e) {
        items = [];
      }
      let value = 0;
      let claimed = 0;
      items.forEach((item) => {
        const price = Number(item.price) || 0;
        value += price;
        if (item.claimedBy) {
          claimed += 1;
          claimedValue += price;
        }
        const target = Number(item.targetPrice) || 0;
        if (target > 0 && price > 0 && price <= target) savingValue += target - price;
      });
      const category = list.category && String(list.category).trim() ? String(list.category).trim() : 'Tanpa kategori';
      categories[category] = (categories[category] || 0) + 1;
      totalItems += items.length;
      claimedItems += claimed;
      totalValue += value;
      rows.push({
        id: list.id,
        title: list.title || 'Tanpa judul',
        category,
        eventDate: list.eventDate || '',
        completed: Boolean(list.completed),
        totalItems: items.length,
        claimedItems: claimed,
        value,
      });
    }

    rows.sort((a, b) => b.value - a.value);

    return {
      totals: {
        wishlists: lists.length,
        totalItems,
        claimedItems,
        totalValue,
        claimedValue,
        savingValue,
        completion: totalItems ? claimedItems / totalItems : 0,
      },
      rows,
      categories,
    };
  } catch (error) {
    console.error('Failed to build stats:', error);
    return {
      totals: { wishlists: 0, totalItems: 0, claimedItems: 0, totalValue: 0, claimedValue: 0, savingValue: 0, completion: 0 },
      rows: [],
      categories: {},
    };
  }
};

export const searchEverything = async (rawTerm) => {
  const term = String(rawTerm || '').trim().toLowerCase();
  if (!term) return { wishlists: [], items: [] };
  try {
    const listResult = await fetchWishlist();
    const lists = listResult && listResult.data ? listResult.data : [];
    const wishlists = lists.filter((list) =>
      [list.title, list.category, list.description]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(term))
    );
    const hits = [];
    for (const list of lists) {
      let items = [];
      try {
        const result = await getAllItemWishlist(list.id);
        items = result && result.data ? result.data : [];
      } catch (e) {
        items = [];
      }
      items.forEach((item) => {
        const haystack = `${item.name || ''} ${item.details || ''}`.toLowerCase();
        if (haystack.includes(term)) {
          hits.push({ ...item, wishlistId: list.id, wishlistTitle: list.title });
        }
      });
    }
    return { wishlists, items: hits };
  } catch (error) {
    console.error('Failed to search:', error);
    return { wishlists: [], items: [] };
  }
};

/* ------------------------------------------------------------------ *
 * Kolaborator wishlist
 * ------------------------------------------------------------------ */

export const getCollaborators = async (wishlistId) => {
  try {
    const wishlist = await getWishlistById(wishlistId);
    if (!wishlist) return { data: [], owner: null };
    const owner = await getUserProfile(wishlist.ownerId);
    const uids = Array.isArray(wishlist.collaborators) ? wishlist.collaborators : [];
    const profiles = await Promise.all(uids.map((uid) => getUserProfile(uid)));
    const data = profiles.filter(Boolean).map((profile) => ({ ...profile, isOwner: false }));
    return { data, owner };
  } catch (error) {
    console.error('Failed to load collaborators:', error);
    return { data: [], owner: null };
  }
};

export const addCollaboratorByUsername = async (wishlistId, rawUsername) => {
  const username = String(rawUsername || '').trim().toLowerCase().replace(/^@/, '');
  if (!username) return { success: false, message: 'Username masih kosong' };
  try {
    const uid = await getCurrentUid();
    if (!uid) return { success: false, message: 'Kamu belum masuk' };
    const snap = await getDocs(
      query(collection(db, 'users'), where('username', '==', username), limit(1))
    );
    if (snap.empty) return { success: false, message: `Username @${username} tidak ditemukan` };
    const target = snap.docs[0];
    if (target.id === uid) return { success: false, message: 'Itu akunmu sendiri' };
    const wishlist = await getWishlistById(wishlistId);
    if (!wishlist) return { success: false, message: 'Wishlist tidak ditemukan' };
    if (wishlist.ownerId === target.id) {
      return { success: false, message: 'Pemilik sudah punya akses' };
    }
    if (Array.isArray(wishlist.collaborators) && wishlist.collaborators.includes(target.id)) {
      return { success: false, message: `@${username} sudah jadi kolaborator` };
    }
    await updateDoc(doc(db, 'wishlists', wishlistId), {
      collaborators: arrayUnion(target.id),
    });
    await logActivity(wishlistId, 'join', `mengundang @${username} sebagai kolaborator`);
    const data = target.data();
    return {
      success: true,
      message: `@${username} ditambahkan sebagai kolaborator`,
      user: {
        userId: target.id,
        name: data.name || username,
        username: data.username || username,
        isOwner: false,
      },
    };
  } catch (error) {
    console.error('Failed to add collaborator:', error);
    return { success: false, message: 'Gagal menambah kolaborator. Coba lagi.' };
  }
};

export const removeCollaborator = async (wishlistId, memberUid) => {
  if (!wishlistId || !memberUid) return { success: false, message: 'Data tidak lengkap' };
  try {
    await updateDoc(doc(db, 'wishlists', wishlistId), {
      collaborators: arrayRemove(memberUid),
    });
    await logActivity(wishlistId, 'info', 'menghapus satu kolaborator');
    return { success: true };
  } catch (error) {
    console.error('Failed to remove collaborator:', error);
    return { success: false, message: 'Gagal menghapus kolaborator' };
  }
};

/* ------------------------------------------------------------------ *
 * Duplikat wishlist & salin item lintas wishlist
 * ------------------------------------------------------------------ */

const itemDocFrom = (item) => ({
  name: item.name || 'Hadiah',
  details: item.details || '',
  price: Number(item.price) || 0,
  targetPrice: item.targetPrice !== undefined && item.targetPrice !== null
    ? Number(item.targetPrice)
    : null,
  link: item.link || '',
  image: item.image || '',
  claimedBy: null,
  claimedByName: '',
  createdAt: serverTimestamp(),
});

export const copyItemsBetweenWishlists = async (fromWishlistId, toWishlistId) => {
  try {
    const result = await getAllItemWishlist(fromWishlistId);
    const list = result && result.data ? result.data : [];
    for (const item of list) {
      await addDoc(
        collection(db, 'wishlists', toWishlistId, 'items'),
        itemDocFrom(item)
      );
    }
    if (list.length > 0) {
      await logActivity(toWishlistId, 'item', `menyalin ${list.length} hadiah dari wishlist lain`);
    }
    return { success: true, copied: list.length };
  } catch (error) {
    console.error('Failed to copy items:', error);
    throw new Error('Failed to copy items');
  }
};

export const duplicateWishlist = async (sourceId, options = {}) => {
  try {
    const uid = await getCurrentUid();
    if (!uid) throw new Error('Kamu belum masuk');
    const source = await getWishlistById(sourceId);
    if (!source) throw new Error('Wishlist tidak ditemukan');
    const title = options.title || `${source.title || 'Wishlist'} (salinan)`;
    const docRef = await addDoc(collection(db, 'wishlists'), {
      ownerId: uid,
      title,
      eventDate: source.eventDate || '',
      description: source.description || '',
      type: options.keepType === false ? 'PERSONAL' : (source.type || 'PERSONAL'),
      collaborators: options.keepCollaborators ? (source.collaborators || []) : [],
      category: source.category || '',
      privacy: source.privacy || 'private',
      inviteCode: randomCode(),
      createdAt: serverTimestamp(),
    });
    let copied = 0;
    if (options.copyItems !== false) {
      const result = await copyItemsBetweenWishlists(sourceId, docRef.id);
      copied = result.copied;
    }
    await logActivity(
      docRef.id,
      'create',
      `menyalin wishlist dari "${source.title || 'Wishlist'}"`
    );
    return { success: true, data: { id: docRef.id, copied, title } };
  } catch (error) {
    console.error('Failed to duplicate wishlist:', error);
    return { success: false, message: error.message || 'Gagal menyalin wishlist' };
  }
};

/* ------------------------------------------------------------------ *
 * Komentar per item hadiah
 * ------------------------------------------------------------------ */

export const addItemComment = async (wishlistId, itemId, text) => {
  try {
    const uid = await getCurrentUid();
    const profile = await getMyProfile();
    const payload = {
      text,
      userId: uid,
      authorName: profile ? profile.name : '',
      createdAt: serverTimestamp(),
    };
    const docRef = await addDoc(
      collection(db, 'wishlists', wishlistId, 'items', itemId, 'comments'),
      payload
    );
    await logActivity(wishlistId, 'comment', 'mengomentari sebuah hadiah');
    return { success: true, data: { id: docRef.id, ...payload, createdAt: new Date() } };
  } catch (error) {
    console.error('Failed to add item comment:', error);
    throw new Error('Failed to add item comment');
  }
};

export const getItemComments = async (wishlistId, itemId) => {
  if (!wishlistId || !itemId) return { data: [] };
  try {
    const snap = await getDocs(
      collection(db, 'wishlists', wishlistId, 'items', itemId, 'comments')
    );
    const data = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => {
        const at = a.createdAt && a.createdAt.toMillis ? a.createdAt.toMillis() : 0;
        const bt = b.createdAt && b.createdAt.toMillis ? b.createdAt.toMillis() : 0;
        return at - bt;
      });
    return { data };
  } catch (error) {
    console.error('Failed to get item comments:', error);
    return { data: [] };
  }
};

export const deleteItemComment = async (wishlistId, itemId, commentId) => {
  try {
    await deleteDoc(
      doc(db, 'wishlists', wishlistId, 'items', itemId, 'comments', commentId)
    );
    return { success: true };
  } catch (error) {
    console.error('Failed to delete item comment:', error);
    throw new Error('Failed to delete item comment');
  }
};

export const deleteWishlistComment = async (wishlistId, commentId) => {
  try {
    await deleteDoc(doc(db, 'wishlists', wishlistId, 'comments', commentId));
    return { success: true };
  } catch (error) {
    console.error('Failed to delete comment:', error);
    throw new Error('Failed to delete comment');
  }
};

/* ------------------------------------------------------------------ *
 * Wishlist publik (jelajahi)
 * ------------------------------------------------------------------ */

export const getPublicWishlists = async () => {
  try {
    const uid = await getCurrentUid();
    const snap = await getDocs(
      query(collection(db, 'wishlists'), where('privacy', '==', 'public'), limit(50))
    );
    const lists = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .filter((list) => list.ownerId !== uid);
    const profiles = {};
    const rows = [];
    for (const list of lists) {
      if (!profiles[list.ownerId]) {
        profiles[list.ownerId] = await getUserProfile(list.ownerId);
      }
      const owner = profiles[list.ownerId];
      rows.push({
        ...list,
        ownerName: owner && owner.name ? owner.name : 'Pengguna',
        ownerUsername: owner && owner.username ? owner.username : '',
      });
    }
    return { data: rows };
  } catch (error) {
    console.error('Failed to load public wishlists:', error);
    return { data: [] };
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
    const existing = await getDocs(collection(db, 'wishlists', wishlistId, 'polls'));
    if (!existing.empty) throw new Error('POLL_EXISTS');
    const docRef = await addDoc(collection(db, 'wishlists', wishlistId, 'polls'), {
      title: title.trim(),
      options: cleanOptions,
      createdBy: uid,
      status: 'open',
      createdAt: serverTimestamp(),
    });
    await logActivity(wishlistId, 'poll', `membuat polling "${title.trim()}"`);
    return { success: true, data: { id: docRef.id } };
  } catch (error) {
    console.error('Failed to create poll:', error);
    if (error && error.message === 'POLL_EXISTS') {
      throw new Error('Setiap wishlist hanya punya satu polling.');
    }
    throw new Error('Failed to create poll: ' + error.message);
  }
};

export const getPolls = async (wishlistId) => {
  try {
    const snap = await getDocs(collection(db, 'wishlists', wishlistId, 'polls'));
    const polls = snap.docs
      .map((d) => ({
        id: d.id,
        ...d.data(),
        status: d.data().status || 'open',
        options: normalizePollOptions(d.data().options),
      }))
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
    if (snap.data().status && snap.data().status !== 'open') {
      throw new Error('Voting sudah ditutup');
    }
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
    throw new Error(error.message || 'Failed to vote poll');
  }
};

export const closePoll = async (wishlistId, pollId) => {
  try {
    const ref = doc(db, 'wishlists', wishlistId, 'polls', pollId);
    const snap = await getDoc(ref);
    if (!snap.exists()) throw new Error('Polling tidak ditemukan');
    if (snap.data().status && snap.data().status !== 'open') {
      return { success: true, status: snap.data().status };
    }
    await updateDoc(ref, { status: 'closed', closedAt: serverTimestamp() });
    await logActivity(wishlistId, 'poll', 'menutup voting polling');
    return { success: true, status: 'closed' };
  } catch (error) {
    console.error('Failed to close poll:', error);
    throw new Error('Failed to close poll: ' + error.message);
  }
};

export const finishPollPurchase = async (wishlistId, pollId, itemId) => {
  try {
    const uid = await getCurrentUid();
    if (!uid) throw new Error('Kamu belum masuk');
    if (!itemId) throw new Error('Hadiah belum dipilih');
    const profile = await getMyProfile();
    const pollRef = doc(db, 'wishlists', wishlistId, 'polls', pollId);
    const itemRef = doc(db, 'wishlists', wishlistId, 'items', itemId);
    const [pollSnap, itemSnap] = await Promise.all([getDoc(pollRef), getDoc(itemRef)]);
    if (!pollSnap.exists()) throw new Error('Polling tidak ditemukan');
    if (!itemSnap.exists()) throw new Error('Hadiah tidak ditemukan');
    const itemData = itemSnap.data();
    if (pollSnap.data().status === 'done') {
      return { success: true, item: { id: itemId, ...itemData } };
    }
    const buyerName = profile && profile.name ? profile.name : 'Pembeli';
    await updateDoc(itemRef, {
      claimedBy: uid,
      claimedByName: buyerName,
      claimedAt: serverTimestamp(),
    });
    await updateDoc(pollRef, {
      status: 'done',
      boughtItemId: itemId,
      boughtItemName: itemData.name || '',
      boughtBy: uid,
      boughtByName: buyerName,
      completedAt: serverTimestamp(),
    });
    await logActivity(
      wishlistId,
      'poll',
      `menyelesaikan polling dan menandai "${itemData.name || 'hadiah'}" sudah dibeli`
    );
    return {
      success: true,
      item: { id: itemId, ...itemData, claimedBy: uid, claimedByName: buyerName },
      boughtByName: buyerName,
    };
  } catch (error) {
    console.error('Failed to finish poll purchase:', error);
    throw new Error('Failed to finish poll: ' + error.message);
  }
};

export const claimItem = async (wishlistId, itemId, claimedBy) => {
  try {
    const uid = claimedBy || (await getCurrentUid());
    const profile = await getMyProfile();
    await updateDoc(doc(db, 'wishlists', wishlistId, 'items', itemId), {
      claimedBy: uid || null,
      claimedByName: uid ? (profile ? profile.name : '') : '',
      claimedAt: uid ? serverTimestamp() : null,
    });
    if (uid) await logActivity(wishlistId, 'claim', 'mengklaim satu hadiah');
    return { success: true, claimedByName: uid ? (profile ? profile.name : '') : '' };
  } catch (error) {
    console.error('Failed to claim item:', error);
    throw new Error('Failed to claim item');
  }
};

export const unclaimItem = async (wishlistId, itemId) => {
  try {
    await updateDoc(doc(db, 'wishlists', wishlistId, 'items', itemId), {
      claimedBy: null,
      claimedByName: '',
      claimedAt: null,
    });
    await logActivity(wishlistId, 'unclaim', 'membatalkan klaim hadiah');
    return { success: true };
  } catch (error) {
    console.error('Failed to unclaim item:', error);
    throw new Error('Failed to unclaim item');
  }
};

export const addComment = async (wishlistId, text) => {
  try {
    const uid = await getCurrentUid();
    const profile = await getMyProfile();
    const payload = {
      text,
      userId: uid,
      authorName: profile ? profile.name : '',
      createdAt: serverTimestamp(),
    };
    const docRef = await addDoc(collection(db, 'wishlists', wishlistId, 'comments'), payload);
    await logActivity(wishlistId, 'comment', 'menulis komentar');
    return { success: true, data: { id: docRef.id, ...payload, createdAt: new Date() } };
  } catch (error) {
    console.error('Failed to add comment:', error);
    throw new Error('Failed to add comment');
  }
};

export const getComments = async (wishlistId) => {
  try {
    const snap = await getDocs(collection(db, 'wishlists', wishlistId, 'comments'));
    const data = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => {
        const at = a.createdAt && a.createdAt.toMillis ? a.createdAt.toMillis() : 0;
        const bt = b.createdAt && b.createdAt.toMillis ? b.createdAt.toMillis() : 0;
        return at - bt;
      });
    return { data };
  } catch (error) {
    console.error('Failed to get comments:', error);
    return { data: [] };
  }
};
