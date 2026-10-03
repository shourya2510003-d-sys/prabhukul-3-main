const fs = require('fs');
let content = fs.readFileSync('src/components/sections/BestSellers.jsx', 'utf8');

const imageCollage = `            {/* Aspect container to maintain responsive proportions */}
            <div className="relative w-full aspect-[1.45] max-w-[500px] sm:max-w-[580px] lg:max-w-[620px] min-h-[260px] sm:min-h-[340px]">
              
              {/* 1. Background/Lifestyle image (bottom-left, z-0) */}
              <motion.div 
                className="absolute left-0 bottom-0 w-[42%] h-[54%] rounded-[12px] overflow-hidden border border-black/[0.05] shadow-sm z-0 group"
                variants={singleImageVariants}
                whileHover={{ y: -3, scale: 1.02, transition: { duration: 0.25 } }}
              >
                <img 
                  src={bgImage} 
                  alt="Traditional Sourcing Scent"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </motion.div>

              {/* 2. Tall Featured Product Box (center-left, z-20) */}
              <motion.div 
                className="absolute left-[18%] top-[4%] w-[44%] h-[68%] bg-white border border-black/[0.05] rounded-[14px] p-4 sm:p-5 shadow-md z-20 group flex items-center justify-center cursor-pointer"
                variants={singleImageVariants}
                whileHover={{ y: -5, scale: 1.02, transition: { duration: 0.25 } }}
              >
                <Link to="/product/14" className="w-full h-full flex items-center justify-center">
                  <img 
                    src={product1} 
                    alt="Prabhukul Prime Compound Hing"
                    className="max-w-full max-h-full w-auto h-auto object-contain p-2 transition-transform duration-300 group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                </Link>
              </motion.div>

              {/* 3. Small Box Top Right (z-10) */}
              <motion.div 
                className="absolute right-[12%] top-0 w-[30%] h-[40%] bg-white border border-black/[0.05] rounded-[14px] p-3 shadow-md z-10 group flex items-center justify-center cursor-pointer"
                variants={singleImageVariants}
                whileHover={{ y: -3, scale: 1.02, transition: { duration: 0.25 } }}
              >
                <Link to="/product/1" className="w-full h-full flex items-center justify-center bg-black">
                  <img 
                    src={product2} 
                    alt="Prabhukul Select Goli"
                    className="max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-300 group-hover:scale-[1.05]"
                    loading="lazy"
                  />
                </Link>
              </motion.div>

              {/* 4. Medium Box Bottom Right (z-30) */}
              <motion.div 
                className="absolute right-0 bottom-[10%] w-[38%] h-[50%] bg-white border border-black/[0.05] rounded-[14px] p-4 shadow-lg z-30 group flex items-center justify-center cursor-pointer"
                variants={singleImageVariants}
                whileHover={{ y: -4, scale: 1.02, transition: { duration: 0.25 } }}
              >
                <Link to="/product/8" className="w-full h-full flex items-center justify-center bg-black">
                  <img 
                    src={product3} 
                    alt="Prabhukul Ideal Hing"
                    className="max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-300 group-hover:scale-[1.05]"
                    loading="lazy"
                  />
                </Link>
              </motion.div>
            </div>`;

const conditionalRender = `            {config.videoUrl ? (
              <div className="relative w-full aspect-video max-w-[500px] sm:max-w-[580px] lg:max-w-[620px] rounded-[14px] overflow-hidden shadow-lg border border-black/[0.05] bg-black">
                {config.videoUrl.includes('youtube.com') || config.videoUrl.includes('youtu.be') ? (
                  <iframe 
                    className="w-full h-full" 
                    src={config.videoUrl.replace('watch?v=', 'embed/').replace('youtu.be/', 'youtube.com/embed/')} 
                    frameBorder="0" 
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                    allowFullScreen 
                  />
                ) : (
                  <video 
                    className="w-full h-full object-cover" 
                    src={config.videoUrl} 
                    autoPlay loop muted playsInline 
                  />
                )}
              </div>
            ) : (
${imageCollage}
            )}`;

content = content.replace(imageCollage, conditionalRender);
fs.writeFileSync('src/components/sections/BestSellers.jsx', content);
