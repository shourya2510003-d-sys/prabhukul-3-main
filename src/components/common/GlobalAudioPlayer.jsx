import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Music } from 'lucide-react';
import { getBlocks } from '../../services/db';

export default function GlobalAudioPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const audioRef = useRef(null);

  // Audio source: Local authentic ambient flute & tanpura melody (with fallback)
  const audioSrc = '/heritage_bg.wav';

  useEffect(() => {
    // Check saved preference
    const savedMuted = localStorage.getItem('pk_global_audio_muted') === 'true';

    const tryPlayAudio = () => {
      if (audioRef.current && !savedMuted && !hasInteracted) {
        audioRef.current.volume = 0.4; // Pleasant ambient volume
        audioRef.current.play()
          .then(() => {
            setIsPlaying(true);
            setHasInteracted(true);
          })
          .catch(() => {
            // Browser autoplay policy requires user gesture
            setIsPlaying(false);
          });
      }
    };

    // Listen for any initial interaction (click or scroll) to start playback if not muted
    const onFirstUserAction = () => {
      tryPlayAudio();
      window.removeEventListener('click', onFirstUserAction);
      window.removeEventListener('touchstart', onFirstUserAction);
    };

    window.addEventListener('click', onFirstUserAction, { once: true });
    window.addEventListener('touchstart', onFirstUserAction, { once: true });

    return () => {
      window.removeEventListener('click', onFirstUserAction);
      window.removeEventListener('touchstart', onFirstUserAction);
    };
  }, [hasInteracted]);

  const togglePlay = (e) => {
    e.stopPropagation();
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
      localStorage.setItem('pk_global_audio_muted', 'true');
    } else {
      audioRef.current.volume = 0.4;
      audioRef.current.play()
        .then(() => {
          setIsPlaying(true);
          localStorage.setItem('pk_global_audio_muted', 'false');
        })
        .catch(err => console.debug('Audio play failed:', err));
    }
  };

  return (
    <>
      <audio 
        ref={audioRef}
        src={audioSrc}
        loop
        preload="auto"
      />
      <button 
        onClick={togglePlay}
        className="fixed bottom-6 left-6 z-50 bg-[#3E0F12] text-[#E6B747] p-3 rounded-full shadow-[0_4px_25px_rgba(0,0,0,0.35)] hover:scale-110 hover:bg-[#2D0B0C] transition-all border border-[#E6B747]/40 flex items-center justify-center group cursor-pointer"
        aria-label="Toggle Heritage Music"
        title={isPlaying ? "Mute Heritage Music" : "Play Heritage Music"}
      >
        {isPlaying ? (
          <div className="relative">
            <Volume2 className="w-5 h-5 text-[#E6B747]" />
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          </div>
        ) : (
          <VolumeX className="w-5 h-5 text-gray-300" />
        )}
      </button>
    </>
  );
}
