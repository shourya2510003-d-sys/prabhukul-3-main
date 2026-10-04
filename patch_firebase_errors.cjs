const fs = require('fs');
let content = fs.readFileSync('src/services/firebase.js', 'utf8');

const oldPush = `export async function pushToFirebase(collectionPath, docId, dataWrapperKey, payload) {
  if (isSyncingFromServer) return; // Prevent echo loops
  
  try {
    const data = dataWrapperKey ? { [dataWrapperKey]: payload } : payload;
    await setDoc(doc(db, collectionPath, docId), data, { merge: true });
  } catch (error) {
    console.error("Firebase sync failed:", error);
  }
}`;

const newPush = `export async function pushToFirebase(collectionPath, docId, dataWrapperKey, payload) {
  if (isSyncingFromServer) return; // Prevent echo loops
  
  try {
    const data = dataWrapperKey ? { [dataWrapperKey]: payload } : payload;
    await setDoc(doc(db, collectionPath, docId), data, { merge: true });
  } catch (error) {
    console.error("Firebase sync failed:", error);
    throw error; // Throw it so the UI can alert the user
  }
}`;

if(content.includes(oldPush)) {
  content = content.replace(oldPush, newPush);
  fs.writeFileSync('src/services/firebase.js', content);
}
