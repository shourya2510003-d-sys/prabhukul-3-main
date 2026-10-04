const fs = require('fs');
let content = fs.readFileSync('src/components/sections/BestSellers.jsx', 'utf8');

// 1. Update imports
content = content.replace(
  "import { ArrowRight } from 'lucide-react';", 
  "import { ArrowRight, Volume2, VolumeX } from 'lucide-react';"
);

// 2. Add state
const stateMarker = 'const [videoDataUrl, setVideoDataUrl] = useState(\'\');';
if (content.includes(stateMarker)) {
  content = content.replace(
    stateMarker,
    stateMarker + '\n  const [isMuted, setIsMuted] = useState(true);'
  );
}

// 3. Update Video Composition
const oldVideoBlock = `              {(videoDataUrl || (config.videoUrl && !config.videoUrl.startsWith('idb://'))) ? (
                <video 
                  src={videoDataUrl || config.videoUrl} 
                  className="w-full h-full object-cover"
                  autoPlay
                  loop
                  muted
                  playsInline
                />
              ) : (`;

const newVideoBlock = `              {(videoDataUrl || (config.videoUrl && !config.videoUrl.startsWith('idb://'))) ? (
                <>
                  <video 
                    src={videoDataUrl || config.videoUrl} 
                    className="w-full h-full object-cover"
                    autoPlay
                    loop
                    muted={isMuted}
                    playsInline
                  />
                  <button 
                    onClick={() => setIsMuted(!isMuted)}
                    className="absolute bottom-4 right-4 bg-black/50 hover:bg-black/70 text-white p-2.5 rounded-full backdrop-blur-sm transition-all shadow-md z-10"
                    aria-label="Toggle Mute"
                  >
                    {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                  </button>
                </>
              ) : (`;

if (content.includes(oldVideoBlock)) {
  content = content.replace(oldVideoBlock, newVideoBlock);
}

fs.writeFileSync('src/components/sections/BestSellers.jsx', content);
