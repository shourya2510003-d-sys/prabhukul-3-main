import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { getBlocks } from '../../services/db';

export default function GlobalAudioPlayer() {
  const [videoUrl, setVideoUrl] = useState('');
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef(null);

  const loadVideo = () => {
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
    const savedState = localStorage.getItem('pk_global_audio_muted');
    if (savedState === 'true') {
      setIsMuted(true);
    } else {
      setIsMuted(false);
    }
    
    loadVideo();
    window.addEventListener('pk_data_updated', loadVideo);
    return () => window.removeEventListener('pk_data_updated', loadVideo);
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
      if (!isMuted) {
        // Try to play if unmuted
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) {
          playPromise.catch(error => {
            console.log("Autoplay prevented:", error);
            setIsMuted(true); // Revert to muted if browser blocks
          });
        }
      }
    }
  }, [isMuted, videoUrl]);

  const toggleMute = () => {
    const newState = !isMuted;
    setIsMuted(newState);
    localStorage.setItem('pk_global_audio_muted', newState.toString());
  };

  if (!videoUrl) return null;

  return (
    <>
      <audio 
        ref={audioRef}
        src={videoUrl}
        autoPlay
        loop
        muted={isMuted}
      />
      <button 
        onClick={toggleMute}
        className="fixed bottom-6 left-6 z-50 bg-[#3E0F12] text-[#E6B747] p-3 rounded-full shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:scale-110 hover:bg-[#2D0B0C] transition-all border border-[#E6B747]/30"
        aria-label="Toggle Background Music"
      >
        {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
      </button>
    </>
  );
}
