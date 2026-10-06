const { initializeApp } = require("firebase/app");
const { getStorage, ref, uploadBytes, getDownloadURL } = require("firebase/storage");
const { getFirestore, doc, getDoc, setDoc } = require("firebase/firestore");
const fs = require('fs');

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
const storage = getStorage(app);
const db = getFirestore(app);

async function uploadFile(filePath, name) {
  const buffer = fs.readFileSync(filePath);
  const blob = new Blob([buffer], { type: 'image/jpeg' });
  const storageRef = ref(storage, 'categories/' + name);
  await uploadBytes(storageRef, blob);
  const url = await getDownloadURL(storageRef);
  return url;
}

async function run() {
  try {
    console.log("Uploading images to Firebase Storage...");
    const urlHing = await uploadFile('public/assets/categories/cat-hing.jpg', 'cat-hing.jpg');
    console.log("Uploaded hing: ", urlHing);
    const urlDigestive = await uploadFile('public/assets/categories/cat-digestive.jpg', 'cat-digestive.jpg');
    console.log("Uploaded digestive: ", urlDigestive);
    const urlTea = await uploadFile('public/assets/categories/cat-tea.jpg', 'cat-tea.jpg');
    console.log("Uploaded tea: ", urlTea);
    const urlHingDana = await uploadFile('public/assets/categories/cat-hing-dana.jpg', 'cat-hing-dana.jpg');
    console.log("Uploaded hing dana: ", urlHingDana);

    console.log("Updating Firestore...");
    const docRef = doc(db, "prabhukul", "homepage");
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      let data = snap.data();
      if (data.data && data.data.categories) {
        const categories = data.data.categories.filter(c => c.name.toLowerCase() !== 'all products');
        categories.forEach(c => {
          if (c.name.toLowerCase() === 'hing') c.image = urlHing;
          if (c.name.toLowerCase() === 'digestive') c.image = urlDigestive;
          if (c.name.toLowerCase() === 'tea') c.image = urlTea;
          if (c.name.toLowerCase() === 'hing dana') c.image = urlHingDana;
        });
        data.data.categories = categories;
        await setDoc(docRef, data);
        console.log("Successfully updated categories in Firestore");
      }
    }
  } catch (err) {
    console.error("Error:", err);
  }
  process.exit(0);
}

run();
