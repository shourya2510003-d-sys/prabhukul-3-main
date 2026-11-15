import React, { useState, useEffect, useRef } from 'react';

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
              window.dispatchEvent(new CustomEvent('pk_audio_state_changed', { detail: { isPlaying: true } }));
            })
            .catch(() => {
              setIsPlaying(false);
              window.dispatchEvent(new CustomEvent('pk_audio_state_changed', { detail: { isPlaying: false } }));
            });
        }
      }
    };

    startPlayback();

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

    // Listen for toggle requests from Navbar or anywhere in the app
    const handleToggleAudio = () => {
      if (!audioRef.current) return;
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
        localStorage.setItem('pk_global_audio_muted', 'true');
        window.dispatchEvent(new CustomEvent('pk_audio_state_changed', { detail: { isPlaying: false } }));
      } else {
        audioRef.current.volume = 0.35;
        audioRef.current.play()
          .then(() => {
            setIsPlaying(true);
            localStorage.setItem('pk_global_audio_muted', 'false');
            window.dispatchEvent(new CustomEvent('pk_audio_state_changed', { detail: { isPlaying: true } }));
          })
          .catch(err => console.debug('Audio playback error:', err));
      }
    };

    window.addEventListener('pk_toggle_audio', handleToggleAudio);

    return () => {
      cleanupListeners();
      window.removeEventListener('pk_toggle_audio', handleToggleAudio);
    };
  }, [isPlaying]);

  return (
    <audio 
      ref={audioRef}
      loop
      preload="auto"
    >
      <source src="/heritage_bg.mp3" type="audio/mpeg" />
      <source src="/heritage_bg.m4a" type="audio/mp4" />
      <source src="/heritage_bg.wav" type="audio/wav" />
    </audio>
  );
}
