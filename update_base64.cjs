const { initializeApp } = require("firebase/app");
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
const db = getFirestore(app);

function getBase64(file) {
  const bitmap = fs.readFileSync(file);
  return 'data:image/jpeg;base64,' + Buffer.from(bitmap).toString('base64');
}

async function run() {
  try {
    const hingB64 = getBase64('public/assets/categories/cat-hing-small.jpg');
    const digestiveB64 = getBase64('public/assets/categories/cat-digestive-small.jpg');
    const teaB64 = getBase64('public/assets/categories/cat-tea-small.jpg');
    const hingDanaB64 = getBase64('public/assets/categories/cat-hing-dana-small.jpg');

    const docRef = doc(db, "prabhukul", "homepage");
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      let data = snap.data();
      if (data.data && data.data.categories) {
        const categories = data.data.categories.filter(c => c.name.toLowerCase() !== 'all products');
        categories.forEach(c => {
          if (c.name.toLowerCase() === 'hing') c.image = hingB64;
          if (c.name.toLowerCase() === 'digestive') c.image = digestiveB64;
          if (c.name.toLowerCase() === 'tea') c.image = teaB64;
          if (c.name.toLowerCase() === 'hing dana') c.image = hingDanaB64;
        });
        data.data.categories = categories;
        await setDoc(docRef, data);
        console.log("Successfully updated categories in Firestore with Base64");
      }
    }
  } catch (err) {
    console.error("Error:", err);
  }
  process.exit(0);
}

run();
