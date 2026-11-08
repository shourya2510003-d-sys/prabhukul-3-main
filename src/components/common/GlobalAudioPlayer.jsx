import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Sparkles } from 'lucide-react';

export default function GlobalAudioPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    // Check if user previously explicitly muted
    const savedMuted = localStorage.getItem('pk_global_audio_muted') === 'true';

    const startPlayback = () => {
      if (audioRef.current && !savedMuted) {
        audioRef.current.volume = 0.35; // Gentle ambient soundscape
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              setIsPlaying(true);
            })
            .catch(() => {
              // Wait for next interaction
              setIsPlaying(false);
            });
        }
      }
    };

    // Attempt immediately (works in browsers that allow autoplay or on active tabs)
    startPlayback();

    // Also trigger on first gesture (click, scroll, touch, keydown)
    const onUserGesture = () => {
      startPlayback();
      cleanupListeners();
    };

    const cleanupListeners = () => {
      window.removeEventListener('click', onUserGesture);
      window.removeEventListener('touchstart', onUserGesture);
      window.removeEventListener('scroll', onUserGesture);
      window.removeEventListener('keydown', onUserGesture);
    };

    window.addEventListener('click', onUserGesture, { once: true, passive: true });
    window.addEventListener('touchstart', onUserGesture, { once: true, passive: true });
    window.addEventListener('scroll', onUserGesture, { once: true, passive: true });
    window.addEventListener('keydown', onUserGesture, { once: true, passive: true });

    return () => cleanupListeners();
  }, []);

  const togglePlay = (e) => {
    e.stopPropagation();
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
      localStorage.setItem('pk_global_audio_muted', 'true');
    } else {
      audioRef.current.volume = 0.35;
      audioRef.current.play()
        .then(() => {
          setIsPlaying(true);
          localStorage.setItem('pk_global_audio_muted', 'false');
        })
        .catch(err => console.debug('Audio playback error:', err));
    }
  };

  return (
    <>
      <audio 
        ref={audioRef}
        loop
        preload="auto"
      >
        <source src="/heritage_bg.mp3" type="audio/mpeg" />
        <source src="/heritage_bg.m4a" type="audio/mp4" />
        <source src="/heritage_bg.wav" type="audio/wav" />
      </audio>

      {/* Luxury Golden Ambient Sound Controller */}
      <button 
        onClick={togglePlay}
        className="fixed bottom-6 left-6 z-50 bg-gradient-to-r from-[#3E0F12] to-[#6E1415] text-[#E6B747] p-3 rounded-full shadow-[0_6px_25px_rgba(62,15,18,0.45)] hover:scale-110 hover:shadow-[0_8px_30px_rgba(230,183,71,0.35)] transition-all duration-300 border border-[#E6B747]/50 flex items-center justify-center group cursor-pointer"
        aria-label="Toggle Indian Heritage Flute Music"
        title={isPlaying ? "Mute Indian Classical Flute Music" : "Play Indian Classical Flute Music"}
      >
        {isPlaying ? (
          <div className="relative flex items-center justify-center">
            <Volume2 className="w-5 h-5 text-[#FFD700] animate-pulse" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-white animate-ping"></span>
          </div>
        ) : (
          <div className="relative flex items-center justify-center">
            <VolumeX className="w-5 h-5 text-gray-300 group-hover:text-[#E6B747] transition-colors" />
          </div>
        )}
      </button>
    </>
  );
}
