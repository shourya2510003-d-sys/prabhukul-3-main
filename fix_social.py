import re
with open('src/components/sections/SocialFeed.jsx', 'r') as f:
    content = f.read()

new_card = """function VideoCard({ item, index }) {
  const videoRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (videoRef.current) {
      videoRef.current.play().catch(e => console.log("Autoplay blocked:", e));
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (videoRef.current) {
      videoRef.current.pause();
    }
  };

  const link = item.link || `https://www.instagram.com/reel/${item.fallback}/`;
  const embedUrl = link.split('?')[0].replace(/\/$/, '') + '/embed';

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
      className="group relative rounded-2xl overflow-hidden bg-black aspect-[9/16] shadow-2xl border border-white/10 flex items-center justify-center cursor-pointer"
    >
      {item.video && !item.video.startsWith('idb://') ? (
        <a 
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          className="absolute inset-0 w-full h-full block"
        >
          <video 
            ref={videoRef}
            src={item.video}
            loop
            muted
            playsInline
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`} />
          <div className={`absolute inset-0 flex flex-col items-center justify-center transition-all duration-300 ${isHovered ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
            <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center mb-3">
              <PlayIcon />
            </div>
            <span className="text-white text-sm font-semibold tracking-wide">
              View on Instagram
            </span>
          </div>
        </a>
      ) : (
        <iframe
          src={embedUrl}
          className="absolute inset-0 w-full h-full border-0"
          scrolling="no"
          allowTransparency="true"
          allow="encrypted-media"
        />
      )}
    </motion.div>
  );
}"""

content = re.sub(r'function VideoCard\(\{ item, index \}\) \{.*', new_card, content, flags=re.DOTALL)

with open('src/components/sections/SocialFeed.jsx', 'w') as f:
    f.write(content)
