import React, { useEffect, useRef, useState } from "react";
import { useScroll, useTransform, motion } from "framer-motion";
import { cn } from "../../utils/cn";
import { Bike, Car, Plane } from "lucide-react";

// Custom Animated Walking Person SVG Icon
function WalkingPersonIcon({ className }) {
  return (
    <svg 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2.2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      {/* Head */}
      <circle cx="12" cy="4" r="2.2" fill="currentColor" />
      {/* Torso */}
      <path d="M12 6.5v6" />
      {/* Arms (walking stride) */}
      <path d="M8.5 10l3.5-1.5 3 2.5" />
      {/* Left Leg */}
      <path d="M12 12.5l-2.5 5.5-2 .5" />
      {/* Right Leg */}
      <path d="M12 12.5l2.8 4.5 2.2 2" />
    </svg>
  );
}

export const Timeline = ({ data, headerTitle, headerSubtitle, headerCategory }) => {
  const ref = useRef(null);
  const containerRef = useRef(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const updateHeight = () => {
      if (ref.current) {
        setHeight(ref.current.offsetHeight);
      }
    };

    updateHeight();

    let resizeObserver = null;
    if (typeof ResizeObserver !== "undefined" && ref.current) {
      resizeObserver = new ResizeObserver(() => {
        updateHeight();
      });
      resizeObserver.observe(ref.current);
    }

    window.addEventListener("resize", updateHeight, { passive: true });
    return () => {
      window.removeEventListener("resize", updateHeight);
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 15%", "end 75%"],
  });

  const heightTransform = useTransform(scrollYProgress, [0, 1], [0, height]);
  const opacityTransform = useTransform(scrollYProgress, [0, 0.08], [0, 1]);

  // ─────────────────────────────────────────────────────────────
  // Dynamic Evolution Stages along Timeline:
  // 1965 -> 1985 (0 to ~0.22): Walking Person (शुरुआती पैदल संघर्ष व मेहनत)
  // 1985 -> 2000 (~0.22 to ~0.44): Bike (ट्रेडिंग व दोपहिया से विस्तार)
  // 2000 -> 2020 (~0.44 to ~0.66): Car (मैन्युफैक्चरिंग व गाड़ी से क्षेत्रीय विस्तार)
  // After 2020 (0.66 to 1.0): Airplane (नई पीढ़ी, Shree Prabhukul Hing, नेशनल व इंटरनेशनल उड़ान)
  // ─────────────────────────────────────────────────────────────
  const stage = useTransform(scrollYProgress, (val) => {
    if (val < 0.22) return "walk";
    if (val < 0.44) return "bike";
    if (val < 0.66) return "car";
    return "plane";
  });

  const [currentStage, setCurrentStage] = useState("walk");

  useEffect(() => {
    return stage.on("change", (latest) => {
      setCurrentStage(latest);
    });
  }, [stage]);

  return (
    <div
      className="w-full bg-[#FAF6F0] font-sans md:px-6 lg:px-10"
      ref={containerRef}
    >
      {(headerTitle || headerCategory) && (
        <motion.div 
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 0.7, ease: [0.25, 0.1, 0.25, 1] }}
          className="max-w-7xl mx-auto pt-16 pb-8 px-4 md:px-8 lg:px-10"
        >
          {headerCategory && (
            <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#8D1B1C] block mb-2">
              {headerCategory}
            </span>
          )}
          {headerTitle && (
            <h2 className="text-3xl md:text-5xl font-serif font-bold text-[#2D0B0C] tracking-tight max-w-4xl">
              {headerTitle}
            </h2>
          )}
          {headerSubtitle && (
            <p className="mt-3 text-[#5C534E] text-sm md:text-base max-w-2xl leading-relaxed">
              {headerSubtitle}
            </p>
          )}
        </motion.div>
      )}

      <div ref={ref} className="relative max-w-7xl mx-auto pb-24">
        {data.map((item, index) => (
          <div
            key={item.title || index}
            className="flex justify-start pt-10 md:pt-20 md:gap-8 lg:gap-12"
          >
            {/* Sticky Year Marker with Hide-to-Unhide Scroll Reveal */}
            <motion.div 
              initial={{ opacity: 0, x: -25 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="sticky flex flex-col md:flex-row z-30 items-center top-28 self-start max-w-xs md:w-56 lg:w-72 shrink-0"
            >
              <div className="h-9 w-9 absolute left-3.5 md:left-3.5 rounded-full bg-white flex items-center justify-center border-2 border-[#E8DDD0] shadow-sm">
                <div className="h-3 w-3 rounded-full bg-[#8D1B1C] ring-2 ring-[#E6B747]/60" />
              </div>
              <h3 className="hidden md:block text-2xl lg:text-3xl md:pl-16 lg:pl-20 font-serif font-bold text-[#2D0B0C] tracking-tight">
                {item.title}
              </h3>
            </motion.div>

            {/* Content Column with Hide-to-Unhide Fade Up Animation */}
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.7, ease: [0.25, 0.1, 0.25, 1], delay: 0.1 }}
              className="relative pl-14 sm:pl-16 md:pl-4 pr-4 w-full min-w-0"
            >
              <div className="md:hidden flex items-center gap-2 mb-3">
                <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#2D0B0C]">
                  {item.title}
                </h3>
              </div>
              <div className="w-full text-left">
                {item.content}
              </div>
            </motion.div>
          </div>
        ))}

        {/* Central Vertical Timeline Track Line */}
        <div
          style={{
            height: height > 0 ? `${height}px` : "100%",
          }}
          className="absolute left-8 top-4 overflow-hidden w-[2px] bg-gradient-to-b from-transparent via-[#E8DDD0] to-transparent [mask-image:linear-gradient(to_bottom,transparent_0%,black_5%,black_95%,transparent_100%)] pointer-events-none"
        >
          {/* Animated Scroll Beam */}
          <motion.div
            style={{
              height: heightTransform,
              opacity: opacityTransform,
            }}
            className="absolute inset-x-0 top-0 w-[2px] bg-gradient-to-b from-[#8D1B1C] via-[#E6B747] to-[#8D1B1C] rounded-full will-change-transform shadow-[0_0_8px_rgba(141,27,28,0.5)]"
          />
        </div>

        {/* ─────────────────────────────────────────────────────────────
            ANIMATED TRAVELER ICON ALONG THE LINE (1965 -> Today)
            - 1965 to 1985: Walking Person (Late Shri Ram Gopal Ji foundation)
            - 1985 to 2000: Motorbike (Ram Gopal & Sons trading expansion)
            - 2000 to 2020: Car (Direct manufacturing & regional growth)
            - After 2020: Airplane (Dharmendra Kumar & Sons, Shree Prabhukul Hing national & global flight)
        ───────────────────────────────────────────────────────────── */}
        <motion.div
          style={{
            top: heightTransform,
            opacity: opacityTransform,
          }}
          className="absolute left-8 -translate-x-1/2 -translate-y-1/2 z-40 pointer-events-none flex items-center justify-center transition-opacity duration-300"
        >
          {/* Glowing Aura Ring around Traveler */}
          <div className="relative flex items-center justify-center">
            {/* Pulsing Glow Background */}
            <span className="absolute w-12 h-12 rounded-full bg-[#E6B747]/30 blur-md animate-pulse" />

            {/* Traveler Badge Container */}
            <div className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-gradient-to-br from-[#8D1B1C] to-[#5C1112] text-[#FAF6F0] flex items-center justify-center shadow-[0_4px_16px_rgba(141,27,28,0.45)] border-2 border-[#E6B747]">
              
              {/* Stage 1 (1965 - 1985): Walking Person */}
              {currentStage === "walk" && (
                <motion.div
                  key="walk"
                  initial={{ scale: 0.5, rotate: -20, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  className="flex flex-col items-center justify-center"
                >
                  <WalkingPersonIcon className="w-5 h-5 sm:w-6 sm:h-6 text-[#FFFDF9]" />
                </motion.div>
              )}

              {/* Stage 2 (1985 - 2000): Bike */}
              {currentStage === "bike" && (
                <motion.div
                  key="bike"
                  initial={{ scale: 0.5, rotate: -20, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  className="flex flex-col items-center justify-center"
                >
                  <Bike className="w-5 h-5 sm:w-6 sm:h-6 text-[#FFFDF9]" />
                </motion.div>
              )}

              {/* Stage 3 (2000 - 2020): Car */}
              {currentStage === "car" && (
                <motion.div
                  key="car"
                  initial={{ scale: 0.5, rotate: -20, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  className="flex flex-col items-center justify-center"
                >
                  <Car className="w-5 h-5 sm:w-6 sm:h-6 text-[#FFFDF9]" />
                </motion.div>
              )}

              {/* Stage 4 (After 2020): Airplane */}
              {currentStage === "plane" && (
                <motion.div
                  key="plane"
                  initial={{ scale: 0.5, rotate: -35, opacity: 0 }}
                  animate={{ scale: 1, rotate: 45, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  className="flex flex-col items-center justify-center"
                >
                  <Plane className="w-5 h-5 sm:w-6 sm:h-6 text-[#FFFDF9]" />
                </motion.div>
              )}
            </div>

            {/* Floating Vehicle Stage Tooltip / Pill (shown cleanly on the right of the traveler) */}
            <div className="hidden sm:flex absolute left-12 whitespace-nowrap items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#2D0B0C]/90 backdrop-blur-md text-[#FAF6F0] text-[10px] font-bold uppercase tracking-wider border border-[#E6B747]/40 shadow-md">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E6B747]" />
              {currentStage === "walk" && "1965–1985 • On Foot Era"}
              {currentStage === "bike" && "1985–2000 • Trading by Bike"}
              {currentStage === "car" && "2000–2020 • Manufacturing Drive"}
              {currentStage === "plane" && "2020+ • Global Flight"}
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
};
