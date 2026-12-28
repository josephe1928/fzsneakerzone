// ============================================================================
// fzsneakerzone — Firebase Firestore Configuration & Live Sync Service
// ============================================================================
//
// HOW TO CONNECT YOUR FREE FIREBASE PROJECT (Spark Plan — $0/month):
// ----------------------------------------------------------------------------
// 1. Go to https://console.firebase.google.com/ and click "Add project".
// 2. Give it a name (e.g., "fzsneakerzone") and create the project.
// 3. Inside Project Overview, click the Web icon (</>) to register a web app.
// 4. Copy the `firebaseConfig` object shown on screen and paste the values
//    into the `firebaseConfig` object below (replacing the "YOUR_..." strings).
// 5. In the left sidebar, go to Build -> Firestore Database -> Create database.
//    Start in "Test mode" while setting up, then apply proper security rules.
// 6. Save this file & redeploy. The app automatically detects your live keys,
//    seeds the initial products/settings if empty, and syncs ALL changes live
//    to every customer on every device!
//
// Until real keys are pasted below, the app runs seamlessly in Local Mode
// using localStorage with 6 sample streetwear/sneaker products.
// ============================================================================

import { initializeApp, getApps } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  onSnapshot,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  orderBy,
} from 'firebase/firestore';
import { DEFAULT_SETTINGS, SAMPLE_PRODUCTS } from '../data/defaultData';

export const firebaseConfig = {
  apiKey: 'YOUR_FIREBASE_API_KEY',
  authDomain: 'YOUR_PROJECT_ID.firebaseapp.com',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_PROJECT_ID.firebasestorage.app',
  messagingSenderId: 'YOUR_MESSAGING_SENDER_ID',
  appId: 'YOUR_APP_ID',
};

// localStorage keys used when Firebase is not yet configured
const LS_PRODUCTS_KEY = 'fzsneakerzone_products_v1';
const LS_SETTINGS_KEY = 'fzsneakerzone_settings_v2';
const LS_SYNC_CHANNEL = 'fzsneakerzone_local_sync';

// Firestore paths
const PRODUCTS_COLLECTION = 'products';
const SETTINGS_DOC_PATH = ['settings', 'store'];

// Determine whether the developer has replaced placeholder keys
export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    !firebaseConfig.apiKey.startsWith('YOUR_') &&
    !firebaseConfig.projectId.startsWith('YOUR_')
);

let db = null;
if (isFirebaseConfigured) {
  try {
    const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    db = getFirestore(app);
  } catch (err) {
    console.warn('[fzsneakerzone] Firebase initialization failed, falling back to localStorage:', err);
    db = null;
  }
}

export const isLiveCloudActive = Boolean(db);

// BroadcastChannel keeps multiple browser tabs in sync even in local fallback mode
const broadcast =
  typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(LS_SYNC_CHANNEL) : null;

const localListeners = {
  products: new Set(),
  settings: new Set(),
};

function emitLocal(type, payload) {
  localListeners[type].forEach((cb) => cb(payload));
  if (broadcast) {
    broadcast.postMessage({ type, payload });
  }
}

if (broadcast) {
  broadcast.addEventListener('message', (event) => {
    const { type, payload } = event.data || {};
    if (type && localListeners[type]) {
      localListeners[type].forEach((cb) => cb(payload));
    }
  });
}

function readLocalProducts() {
  try {
    const raw = localStorage.getItem(LS_PRODUCTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  localStorage.setItem(LS_PRODUCTS_KEY, JSON.stringify(SAMPLE_PRODUCTS));
  return SAMPLE_PRODUCTS;
}

function writeLocalProducts(list) {
  try {
    localStorage.setItem(LS_PRODUCTS_KEY, JSON.stringify(list));
  } catch (err) {
    console.error('[fzsneakerzone] Failed to save products to localStorage:', err);
    throw new Error('Local storage quota exceeded. Try a smaller image or use an Image URL.');
  }
  emitLocal('products', list);
}

function readLocalSettings() {
  try {
    const raw = localStorage.getItem(LS_SETTINGS_KEY);
    if (raw) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    }
  } catch {
    // Ignore storage read errors
  }
  localStorage.setItem(LS_SETTINGS_KEY, JSON.stringify(DEFAULT_SETTINGS));
  return { ...DEFAULT_SETTINGS };
}

function writeLocalSettings(settings) {
  const merged = { ...DEFAULT_SETTINGS, ...settings };
  localStorage.setItem(LS_SETTINGS_KEY, JSON.stringify(merged));
  emitLocal('settings', merged);
  return merged;
}

/**
 * Subscribe to products in real time.
 * Uses Firestore onSnapshot when configured, otherwise localStorage + BroadcastChannel.
 */
export function subscribeProducts(onChange, onError) {
  if (db) {
    // Seed sample products once if the Firestore collection is completely empty
    ensureFirestoreSeeded().catch((err) => {
      console.warn('[fzsneakerzone] Firestore seed skipped:', err);
    });

    const q = query(collection(db, PRODUCTS_COLLECTION), orderBy('createdAt', 'desc'));
    return onSnapshot(
      q,
      (snapshot) => {
        const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        onChange(items);
      },
      (err) => {
        console.error('[fzsneakerzone] Firestore products listener error:', err);
        if (onError) onError(err);
        onChange(readLocalProducts());
      }
    );
  }

  // Local fallback
  onChange(readLocalProducts());
  localListeners.products.add(onChange);

  const onStorage = (e) => {
    if (e.key === LS_PRODUCTS_KEY) {
      onChange(readLocalProducts());
    }
  };
  window.addEventListener('storage', onStorage);

  return () => {
    localListeners.products.delete(onChange);
    window.removeEventListener('storage', onStorage);
  };
}

/**
 * Subscribe to store settings in real time.
 */
export function subscribeSettings(onChange, onError) {
  if (db) {
    const ref = doc(db, SETTINGS_DOC_PATH[0], SETTINGS_DOC_PATH[1]);
    return onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          onChange({ ...DEFAULT_SETTINGS, ...snap.data() });
        } else {
          onChange({ ...DEFAULT_SETTINGS });
        }
      },
      (err) => {
        console.error('[fzsneakerzone] Firestore settings listener error:', err);
        if (onError) onError(err);
        onChange(readLocalSettings());
      }
    );
  }

  onChange(readLocalSettings());
  localListeners.settings.add(onChange);

  const onStorage = (e) => {
    if (e.key === LS_SETTINGS_KEY) {
      onChange(readLocalSettings());
    }
  };
  window.addEventListener('storage', onStorage);

  return () => {
    localListeners.settings.delete(onChange);
    window.removeEventListener('storage', onStorage);
  };
}

async function ensureFirestoreSeeded() {
  if (!db) return;

  const settingsRef = doc(db, SETTINGS_DOC_PATH[0], SETTINGS_DOC_PATH[1]);
  const settingsSnap = await getDoc(settingsRef);
  if (!settingsSnap.exists()) {
    await setDoc(settingsRef, DEFAULT_SETTINGS);
  }

  const productsSnap = await getDocs(collection(db, PRODUCTS_COLLECTION));
  if (productsSnap.empty) {
    await Promise.all(
      SAMPLE_PRODUCTS.map(({ id, ...rest }) =>
        setDoc(doc(db, PRODUCTS_COLLECTION, id), rest)
      )
    );
  }
}

/**
 * Add a new product to Firestore or localStorage.
 */
export async function addProduct(productData) {
  const payload = {
    name: productData.name.trim(),
    category: productData.category,
    price: Number(productData.price) || 0,
    sizes: productData.sizes,
    colors: productData.colors,
    description: productData.description.trim(),
    inStock: Boolean(productData.inStock),
    imageUrl: productData.imageUrl.trim(),
    createdAt: Date.now(),
  };

  if (db) {
    const docRef = await addDoc(collection(db, PRODUCTS_COLLECTION), payload);
    return { id: docRef.id, ...payload };
  }

  const current = readLocalProducts();
  const created = { id: `prod-${Date.now()}`, ...payload };
  writeLocalProducts([created, ...current]);
  return created;
}

/**
 * Update an existing product by ID.
 */
export async function updateProduct(id, productData) {
  const payload = {
    name: productData.name.trim(),
    category: productData.category,
    price: Number(productData.price) || 0,
    sizes: productData.sizes,
    colors: productData.colors,
    description: productData.description.trim(),
    inStock: Boolean(productData.inStock),
    imageUrl: productData.imageUrl.trim(),
    updatedAt: Date.now(),
  };

  if (db) {
    await updateDoc(doc(db, PRODUCTS_COLLECTION, id), payload);
    return { id, ...payload };
  }

  const current = readLocalProducts();
  const next = current.map((item) => (item.id === id ? { ...item, ...payload } : item));
  writeLocalProducts(next);
  return next.find((item) => item.id === id);
}

/**
 * Delete a product by ID.
 */
export async function deleteProduct(id) {
  if (db) {
    await deleteDoc(doc(db, PRODUCTS_COLLECTION, id));
    return;
  }

  const current = readLocalProducts();
  writeLocalProducts(current.filter((item) => item.id !== id));
}

/**
 * Save Store Settings to Firestore or localStorage.
 */
export async function saveSettings(nextSettings) {
  const sanitized = {
    shopName: (nextSettings.shopName || 'fzsneakerzone').trim(),
    currency: (nextSettings.currency || 'DA').trim(),
    whatsappNumber: String(nextSettings.whatsappNumber || '').replace(/[^\d]/g, ''),
    instagramUrl: (nextSettings.instagramUrl || '').trim(),
    tiktokUrl: (nextSettings.tiktokUrl || '').trim(),
    facebookUrl: (nextSettings.facebookUrl || '').trim(),
    announcementText: (nextSettings.announcementText || '').trim(),
    adminPassword: (nextSettings.adminPassword || DEFAULT_SETTINGS.adminPassword).trim(),
    updatedAt: Date.now(),
  };

  if (db) {
    const ref = doc(db, SETTINGS_DOC_PATH[0], SETTINGS_DOC_PATH[1]);
    await setDoc(ref, sanitized, { merge: true });
    return sanitized;
  }

  return writeLocalSettings(sanitized);
}

/**
 * Reset localStorage back to the 6 sample streetwear products (local mode helper).
 */
export async function resetLocalDemoData() {
  if (db) return;
  writeLocalProducts(SAMPLE_PRODUCTS);
  writeLocalSettings(DEFAULT_SETTINGS);
}
