const { initializeApp } = require("firebase/app");
const { getFirestore, doc, getDoc, setDoc } = require("firebase/firestore");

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

async function update() {
  const docRef = doc(db, "prabhukul", "homepage");
  const snap = await getDoc(docRef);
  if (snap.exists()) {
    let data = snap.data();
    if (data.data && data.data.categories) {
      const categories = data.data.categories;
      // Filter out All Products
      const filteredCategories = categories.filter(c => c.name.toLowerCase() !== 'all products');
      
      // Update the 4 categories
      filteredCategories.forEach(c => {
        if (c.name.toLowerCase() === 'hing') c.image = '/assets/categories/cat-hing.jpg';
        if (c.name.toLowerCase() === 'digestive') c.image = '/assets/categories/cat-digestive.jpg';
        if (c.name.toLowerCase() === 'tea') c.image = '/assets/categories/cat-tea.jpg';
        if (c.name.toLowerCase() === 'hing dana') c.image = '/assets/categories/cat-hing-dana.jpg';
      });
      data.data.categories = filteredCategories;
      await setDoc(docRef, data);
      console.log("Successfully updated categories in Firestore");
    } else {
      console.log("Could not find data.categories in Firestore");
    }
  } else {
    console.log("Document does not exist");
  }
  process.exit(0);
}
update();
