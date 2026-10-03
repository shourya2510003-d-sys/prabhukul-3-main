const fs = require('fs');
let content = fs.readFileSync('src/components/sections/BestSellers.jsx', 'utf8');

// Add idb support to BestSellers
const hookInjection = `export default function BestSellers() {
  const [config, setConfig] = useState(null);
  const [videoDataUrl, setVideoDataUrl] = useState('');

  useEffect(() => {
    const data = getBlocks().bestSellers || { enabled: true, heading: 'Best Sellers', subtitle: 'Our Bestsellers' };
    setConfig(data);
    
    if (data.videoUrl && data.videoUrl.startsWith('idb://')) {
      const key = data.videoUrl.replace('idb://', '');
      const request = indexedDB.open('PrabhukulDB', 1);
      request.onsuccess = (e) => {
        const db = e.target.result;
        if (db.objectStoreNames.contains('videos')) {
          const tx = db.transaction('videos', 'readonly');
          const store = tx.objectStore('videos');
          const getReq = store.get(key);
          getReq.onsuccess = () => {
            if (getReq.result) setVideoDataUrl(getReq.result);
          };
        }
      };
    }
  }, []);`;

content = content.replace(
  `export default function BestSellers() {
  const [config, setConfig] = useState(null);

  useEffect(() => {
    setConfig(getBlocks().bestSellers || { enabled: true, heading: 'Best Sellers', subtitle: 'Our Bestsellers' });
  }, []);`,
  hookInjection
);

// Render the IDB video conditionally
content = content.replace(
  `                  <video 
                    className="w-full h-full object-cover" 
                    src={config.videoUrl} 
                    autoPlay loop muted playsInline 
                  />`,
  `                  <video 
                    className="w-full h-full object-cover" 
                    src={config.videoUrl.startsWith('idb://') ? videoDataUrl : config.videoUrl} 
                    autoPlay loop muted playsInline 
                  />`
);

fs.writeFileSync('src/components/sections/BestSellers.jsx', content);
