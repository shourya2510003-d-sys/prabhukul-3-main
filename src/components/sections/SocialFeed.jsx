import React, { useRef, useState, useEffect } from 'react';
import { Volume2, VolumeX, Play } from 'lucide-react';
import { getBlocks } from '../../services/db';

const InstagramIcon = ({ className = "w-6 h-6", strokeWidth = 2 }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} className={className}>
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
    <circle cx="12" cy="12" r="4"/>
    <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor"/>
  </svg>
);

export default function SocialFeed() {
  const blocks = getBlocks();
  const config = blocks.socialFeed || {};

  // 4 items with local MP4 reel videos and posters for guaranteed instant autoplay on hover
  const items = [
    {
      video: config.video1 || "/assets/instagram/reel_1.mp4",
      image: "/assets/instagram/reel_1.jpg",
      link: config.link1 || "https://www.instagram.com/reel/DdRETySxZyO/",
      title: "1 चुटकी हींग के 5 फायदे"
    },
    {
      video: config.video2 || "/assets/instagram/reel_2.mp4",
      image: "/assets/instagram/reel_2.jpg",
      link: config.link2 || "https://www.instagram.com/reel/DdbcXejsuh8/",
      title: "Achar mein Hing kyun daalte hain"
    },
    {
      video: config.video3 || "/assets/instagram/reel_3.mp4",
      image: "/assets/instagram/reel_3.jpg",
      link: config.link3 || "https://www.instagram.com/reel/DdBr1BetsqC/",
      title: "Hing Kahan Se Aati Hai"
    },
    {
      video: config.video4 || "/assets/instagram/reel_4.mp4",
      image: "/assets/instagram/reel_4.jpg",
      link: config.link4 || "https://www.instagram.com/reel/Ddq4SgvOKL8/",
      title: "Prabhukul Nukra - Raw Form"
    }
  ];

  return (
    <section className="py-16 lg:py-24 bg-white text-[#2D0B0C] overflow-hidden relative" id="social-feed">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header - Clean Centered Community Layout */}
        <div className="flex flex-col items-center justify-center text-center mb-10 sm:mb-12">
          
          {/* Centered Instagram App Icon Badge */}
          <a
            href="https://www.instagram.com/shreeprabhukul/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram Profile"
            className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-md hover:scale-105 transition-transform duration-300 mb-4"
            style={{
              background: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)'
            }}
          >
            <InstagramIcon className="w-6 h-6 text-white" strokeWidth={2} />
          </a>

          {/* Heading */}
          <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-extrabold uppercase tracking-[0.12em] text-[#1A1A1A] mb-3">
            {config.heading && config.heading !== "As Seen on Social" ? config.heading : "JOIN THE COMMUNITY"}
          </h2>

          {/* Pill button: @shreeprabhukul */}
          <a
            href="https://www.instagram.com/shreeprabhukul/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-white text-[11px] sm:text-xs font-bold tracking-wider uppercase transition-transform hover:scale-105 shadow-sm"
            style={{
              background: 'linear-gradient(90deg, #f09433 0%, #dc2743 50%, #bc1888 100%)'
            }}
          >
            <InstagramIcon className="w-3.5 h-3.5 text-white" strokeWidth={2.2} />
            <span>@shreeprabhukul</span>
          </a>
        </div>

        {/* Reels Showcase:
            - Mobile: Horizontal Instagram Reels Swipe Carousel (snap-x snap-mandatory, hide scrollbar)
            - Tablet & Desktop: Clean 4-column Grid */}
        <div className="flex md:grid md:grid-cols-4 gap-4 sm:gap-5 lg:gap-6 overflow-x-auto md:overflow-visible pb-4 md:pb-0 snap-x snap-mandatory scroll-smooth no-scrollbar -mx-4 px-4 sm:mx-auto sm:px-0 max-w-5xl justify-start md:justify-center">
          {items.map((item, index) => (
            <div key={index} className="w-[72vw] sm:w-[48vw] md:w-auto shrink-0 snap-center">
              <CleanReelCard item={item} />
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

function CleanReelCard({ item }) {
  const videoRef = useRef(null);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);

  // Synchronize muted state with video DOM node
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isMuted;
    }
  }, [isMuted]);

  const toggleMute = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (videoRef.current) {
      const nextMuted = !isMuted;
      videoRef.current.muted = nextMuted;
      setIsMuted(nextMuted);
    }
  };

  const handleMouseEnter = () => {
    if (videoRef.current) {
      // Ensure video is muted for browser autoplay policy compliance
      videoRef.current.muted = isMuted;
      const playPromise = videoRef.current.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => setIsPlaying(true))
          .catch((err) => {
            console.log("Hover autoplay prevented:", err);
          });
      }
    }
  };

  const handleMouseLeave = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  return (
    <a
      href={item.link}
      target="_blank"
      rel="noopener noreferrer"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="group relative rounded-2xl overflow-hidden aspect-[9/16] bg-stone-900 shadow-md hover:shadow-2xl transition-all duration-300 block cursor-pointer select-none"
    >
      {/* Background MP4 Reel Video */}
      <video
        ref={videoRef}
        src={item.video}
        poster={item.image}
        loop
        muted={isMuted}
        playsInline
        preload="metadata"
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
      />

      {/* Subtle overlay */}
      <div className={`absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/25 transition-opacity duration-300 pointer-events-none ${isPlaying ? 'opacity-35' : 'opacity-65'}`} />

      {/* Play Icon Indicator when not hovered */}
      <div className={`absolute inset-0 flex items-center justify-center pointer-events-none transition-all duration-300 ${isPlaying ? 'opacity-0 scale-75' : 'opacity-85 scale-100'}`}>
        <div className="w-12 h-12 rounded-full bg-black/45 backdrop-blur-md flex items-center justify-center text-white border border-white/30 shadow-lg">
          <Play className="w-5 h-5 fill-white ml-0.5" />
        </div>
      </div>

      {/* Title / Caption Pill at top */}
      {item.title && (
        <div className="absolute top-3 left-3 right-3 pointer-events-none z-10">
          <span className="inline-block text-[10.5px] font-bold text-white bg-black/55 backdrop-blur-md px-2.5 py-1 rounded-md line-clamp-1 border border-white/20 shadow-xs">
            {item.title}
          </span>
        </div>
      )}

      {/* Mute / Audio Toggle at Bottom-Right */}
      <button
        type="button"
        onClick={toggleMute}
        aria-label={isMuted ? "Unmute Audio" : "Mute Audio"}
        className="absolute bottom-3 right-3 w-8 h-8 rounded-full bg-black/60 hover:bg-black/90 backdrop-blur-md text-white flex items-center justify-center border border-white/25 transition-all duration-200 z-20 cursor-pointer shadow-sm hover:scale-110"
      >
        {isMuted ? (
          <VolumeX className="w-4 h-4 text-white/90" strokeWidth={2} />
        ) : (
          <Volume2 className="w-4 h-4 text-[#E6B747]" strokeWidth={2.2} />
        )}
      </button>

      {/* Instagram logo badge at bottom-left */}
      <div className="absolute bottom-3 left-3 flex items-center gap-1.5 opacity-85 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
        <div className="w-5 h-5 rounded-md flex items-center justify-center text-white bg-black/40 backdrop-blur-xs border border-white/10">
          <InstagramIcon className="w-3.5 h-3.5 text-white" />
        </div>
        <span className="text-[10px] text-white/95 font-semibold tracking-wide">
          Watch Reel
        </span>
      </div>
    </a>
  );
}
