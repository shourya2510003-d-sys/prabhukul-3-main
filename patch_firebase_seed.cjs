const fs = require('fs');
let content = fs.readFileSync('src/services/firebase.js', 'utf8');

const oldSyncDoc = `  const syncDoc = (collectionPath, docId, localKey, dataWrapperKey) => {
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
  };`;

const newSyncDoc = `  const syncDoc = (collectionPath, docId, localKey, dataWrapperKey) => {
    onSnapshot(doc(db, collectionPath, docId), (docSnap) => {
      if (docSnap.exists()) {
        isSyncingFromServer = true;
        const data = docSnap.data();
        const payload = dataWrapperKey ? data[dataWrapperKey] : data;
        localStorage.setItem(localKey, JSON.stringify(payload));
        window.dispatchEvent(new Event('pk_data_updated'));
        
        setTimeout(() => {
          isSyncingFromServer = false;
        }, 100);
      } else {
        // Automatically SEED Firebase with local data if cloud is empty!
        const localData = localStorage.getItem(localKey);
        if (localData && localData !== '[]' && localData !== '{}') {
          try {
            const parsed = JSON.parse(localData);
            pushToFirebase(collectionPath, docId, dataWrapperKey, parsed);
            console.log(\`Successfully synced existing local \${localKey} to Firebase cloud!\`);
          } catch(e) {
            console.error('Failed to parse localData for seeding', e);
          }
        }
      }
    });
  };`;

content = content.replace(oldSyncDoc, newSyncDoc);
fs.writeFileSync('src/services/firebase.js', content);
