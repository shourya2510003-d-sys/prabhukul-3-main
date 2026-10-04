const fs = require('fs');
let content = fs.readFileSync('src/components/sections/BestSellers.jsx', 'utf8');

// The block to replace:
const startMarker = '{/* Right Image Composition (55% on desktop -> col-span-7) */}';
const endMarker = '          </motion.div>\n\n        </div>';

let startIndex = content.indexOf(startMarker);
let endIndex = content.indexOf(endMarker, startIndex);

if(startIndex !== -1 && endIndex !== -1) {
  let toReplace = content.substring(startIndex, endIndex);

  const newVideoComposition = `{/* Right Video Composition (55% on desktop -> col-span-7) */}
          <motion.div 
            className="lg:col-span-7 flex justify-center items-center w-full"
            variants={fadeUpVariants}
          >
            <div className="relative w-full aspect-video md:aspect-[4/3] lg:aspect-video rounded-2xl overflow-hidden shadow-2xl border border-black/5 bg-[#2D0B0C]">
              {(videoDataUrl || (config.videoUrl && !config.videoUrl.startsWith('idb://'))) ? (
                <video 
                  src={videoDataUrl || config.videoUrl} 
                  className="w-full h-full object-cover"
                  autoPlay
                  loop
                  muted
                  playsInline
                />
              ) : (
                <div className="w-full h-full bg-[#E5DCCF] flex flex-col gap-3 items-center justify-center text-[#5C534E]">
                   <span className="opacity-60 text-sm font-semibold tracking-wider uppercase">Video Area</span>
                   <span className="opacity-40 text-xs text-center px-6">Upload a video in Admin > Homepage to replace this placeholder.</span>
                </div>
              )}
            </div>
`;
  
  content = content.replace(toReplace, newVideoComposition);
  fs.writeFileSync('src/components/sections/BestSellers.jsx', content);
} else {
  console.log("Could not find markers!");
}
