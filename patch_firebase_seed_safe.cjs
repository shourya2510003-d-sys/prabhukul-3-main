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

const newSyncDoc = `  const syncDoc = (collectionPath, docId, localKey, dataWrapperKey) => {
    onSnapshot(doc(db, collectionPath, docId), (docSnap) => {
      const localDataRaw = localStorage.getItem(localKey);
      
      const doSeed = () => {
        if (localDataRaw && localDataRaw.length > 20) { // Has real data
          try {
            const parsed = JSON.parse(localDataRaw);
            // Dont seed if local data is just an empty array/object
            if (Array.isArray(parsed) && parsed.length === 0) return;
            if (Object.keys(parsed).length === 0 && parsed.constructor === Object) return;
            
            pushToFirebase(collectionPath, docId, dataWrapperKey, parsed);
            console.log(\`Successfully seeded existing local \${localKey} to Firebase cloud!\`);
          } catch(e) {}
        }
      };

      if (docSnap.exists()) {
        const data = docSnap.data();
        const payload = dataWrapperKey ? data[dataWrapperKey] : data;
        
        // Critical protection: If cloud has an empty array/object, but local has REAL data,
        // it means another empty device initialized the cloud. We must override it with our real local data!
        let isCloudEmpty = false;
        if (!payload) isCloudEmpty = true;
        else if (Array.isArray(payload) && payload.length <= 1) isCloudEmpty = true;
        else if (Object.keys(payload).length === 0) isCloudEmpty = true;
        
        if (isCloudEmpty && localDataRaw && localDataRaw.length > 500) {
           console.warn(\`Cloud \${localKey} is empty, but local has data. Pushing local to cloud!\`);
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
    });
  };`;

content = content.replace(oldSyncDoc, newSyncDoc);
fs.writeFileSync('src/services/firebase.js', content);
