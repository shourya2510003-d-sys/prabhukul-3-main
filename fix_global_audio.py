import re
with open('src/components/common/GlobalAudioPlayer.jsx', 'r') as f:
    content = f.read()

new_use_effect = """  const loadVideo = () => {
    const data = getBlocks().bestSellers;
    if (data && data.videoUrl) {
      if (data.videoUrl.startsWith('idb://')) {
        const key = data.videoUrl.replace('idb://', '');
        const request = indexedDB.open('PrabhukulDB', 1);
        request.onsuccess = (e) => {
          const db = e.target.result;
          if (db.objectStoreNames.contains('videos')) {
            const tx = db.transaction('videos', 'readonly');
            const store = tx.objectStore('videos');
            const getReq = store.get(key);
            getReq.onsuccess = () => {
              if (getReq.result) setVideoUrl(getReq.result);
            };
          }
        };
      } else {
        setVideoUrl(data.videoUrl);
      }
    } else {
      setVideoUrl('');
    }
  };

  useEffect(() => {
    const savedState = localStorage.getItem('pk_global_audio_unmuted');
    if (savedState === 'true') {
      setIsMuted(false);
    }
    
    loadVideo();
    window.addEventListener('pk_data_updated', loadVideo);
    return () => window.removeEventListener('pk_data_updated', loadVideo);
  }, []);"""

content = re.sub(r'  useEffect\(\(\) => \{\n    // Check if user previously unmuted.*?\n  \}, \[\]\);', new_use_effect, content, flags=re.DOTALL)

with open('src/components/common/GlobalAudioPlayer.jsx', 'w') as f:
    f.write(content)
