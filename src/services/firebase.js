import { initializeApp } from "firebase/app";
import { getFirestore, doc, onSnapshot, setDoc, getDoc } from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCm_7bX4FVP0pnt-Hs6EAOF854eYZMkV8o",
  authDomain: "prabhukulhing.firebaseapp.com",
  databaseURL: "https://prabhukulhing-default-rtdb.firebaseio.com",
  projectId: "prabhukulhing",
  storageBucket: "prabhukulhing.firebasestorage.app",
  messagingSenderId: "625264423854",
  appId: "1:625264423854:web:08d910c9383112658e8e3f",
  measurementId: "G-J3QEVVZYVW"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Helper to upload files to Firebase Storage
export async function uploadFileToFirebase(file, pathFolder = "uploads") {
  const fileName = `${pathFolder}/${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.]/g, '')}`;
  const storageRef = ref(storage, fileName);
  await uploadBytes(storageRef, file);
  return await getDownloadURL(storageRef);
}

// Global sync state to prevent loop writes
let isSyncingFromServer = false;

// Initialize realtime listeners
export function initFirebaseSync() {
  if (typeof window === 'undefined') return;

  const syncDoc = (collectionPath, docId, localKey, dataWrapperKey) => {
    onSnapshot(doc(db, collectionPath, docId), (docSnap) => {
      if (docSnap.exists()) {
        isSyncingFromServer = true;
        const data = docSnap.data();
        const payload = dataWrapperKey ? data[dataWrapperKey] : data;
        localStorage.setItem(localKey, JSON.stringify(payload));
        window.dispatchEvent(new Event('pk_data_updated'));
        
        // Let the current execution stack finish before releasing the lock
        setTimeout(() => {
          isSyncingFromServer = false;
        }, 100);
      }
    });
  };

  syncDoc("prabhukul", "products", "pk_products_v2", "items");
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
  }
}
