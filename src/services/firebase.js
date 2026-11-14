import { initializeApp } from "firebase/app";
import { getFirestore, doc, onSnapshot, setDoc, getDoc } from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCm_7bX4FVP0pnt-Hs6EAOF854eYZMkV8o",
  authDomain: "prabhukulhing.firebaseapp.com",
  databaseURL: "https://prabhukulhing-default-rtdb.firebaseio.com",
  projectId: "prabhukulhing",
  storageBucket: "prabhukulhing.appspot.com",
  messagingSenderId: "625264423854",
  appId: "1:625264423854:web:08d910c9383112658e8e3f",
  measurementId: "G-J3QEVVZYVW"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Save media asset to dedicated Firestore collection 'media_store' to avoid 1MB document limit on homepage doc
export async function saveMediaAssetToFirestore(base64DataUrl, name = "uploaded_media") {
  try {
    const id = "media_" + Date.now() + "_" + Math.random().toString(36).substring(2, 8);
    await setDoc(doc(db, "media_store", id), {
      dataUrl: base64DataUrl,
      name,
      createdAt: Date.now()
    });
    return `fbd://${id}`;
  } catch (err) {
    console.warn("Failed saving media to media_store:", err);
    return null;
  }
}

// Fetch media asset from dedicated Firestore collection 'media_store'
export async function getMediaAssetFromFirestore(id) {
  try {
    const snap = await getDoc(doc(db, "media_store", id));
    if (snap.exists()) {
      return snap.data().dataUrl;
    }
  } catch (err) {
    console.warn("Failed fetching media from media_store:", err);
  }
  return null;
}

// Helper to upload files to Firebase Storage
export async function uploadFileToFirebase(file, pathFolder = "uploads") {
  const fileName = `${pathFolder}/${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.]/g, '')}`;
  const storageRef = ref(storage, fileName);
  await uploadBytes(storageRef, file);
  return await getDownloadURL(storageRef);
}

// Global sync state to prevent loop writes
let isSyncingFromServer = false;

// Initialize realtime listeners (only needed for Admin content updates)
export function initFirebaseSync() {
  if (typeof window === 'undefined') return;

  // Only open long-polling Firestore web channels on Admin pages or authenticated admin sessions.
  // Standard shoppers and Lighthouse bots use lightning-fast local cache and pre-rendered pages.
  const isAdminRoute = window.location.pathname.startsWith('/admin');
  const isAdminAuth = sessionStorage.getItem('pk_auth');
  if (!isAdminRoute && !isAdminAuth) {
    return;
  }

  const syncDoc = (collectionPath, docId, localKey, dataWrapperKey) => {
    try {
      onSnapshot(
        doc(db, collectionPath, docId),
        (docSnap) => {
          const localDataRaw = localStorage.getItem(localKey);
          
          const doSeed = () => {
            if (localDataRaw && localDataRaw.length > 20) {
              try {
                const parsed = JSON.parse(localDataRaw);
                if (Array.isArray(parsed) && parsed.length === 0) return;
                if (Object.keys(parsed).length === 0 && parsed.constructor === Object) return;
                pushToFirebase(collectionPath, docId, dataWrapperKey, parsed).catch(() => {});
              } catch {}
            }
          };

          if (docSnap.exists()) {
            const data = docSnap.data();
            const payload = dataWrapperKey ? data[dataWrapperKey] : data;
            
            let isCloudEmpty = false;
            if (!payload) isCloudEmpty = true;
            else if (Array.isArray(payload) && payload.length <= 1) isCloudEmpty = true;
            else if (Object.keys(payload).length === 0) isCloudEmpty = true;
            
            if (isCloudEmpty && localDataRaw && localDataRaw.length > 500) {
              doSeed();
              return;
            }

            isSyncingFromServer = true;
            localStorage.setItem(localKey, JSON.stringify(payload));
            window.dispatchEvent(new Event('pk_data_updated'));
            
            setTimeout(() => {
              isSyncingFromServer = false;
            }, 100);
          } else {
            doSeed();
          }
        },
        () => {
          // Quietly handle network drops / firewall timeouts without spamming browser console
        }
      );
    } catch {
      // Ignore background listener errors
    }
  };

  // Note: Products are now managed authoritatively by PostgreSQL / Neon DB with backend persistence.
  // We do NOT sync products from Firestore to prevent stale snapshots from overwriting Postgres updates.
  // syncDoc("prabhukul", "products", "pk_products_v2", "items");
  syncDoc("prabhukul", "homepage", "pk_homepage", "data");
  syncDoc("prabhukul", "media", "pk_media_v2", "items");
}

// Push to Firebase (called by db.js)
export async function pushToFirebase(collectionPath, docId, dataWrapperKey, payload) {
  if (isSyncingFromServer) return; // Prevent echo loops
  
  try {
    const data = dataWrapperKey ? { [dataWrapperKey]: payload } : payload;
    await setDoc(doc(db, collectionPath, docId), data, { merge: true });
  } catch (error) {
    console.error("Firebase sync failed:", error);
    throw error; // Throw it so the UI can alert the user
  }
}
