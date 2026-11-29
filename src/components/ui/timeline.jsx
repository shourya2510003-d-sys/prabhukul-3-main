import React, { useEffect, useRef, useState } from "react";
import { useScroll, useTransform, motion } from "framer-motion";
import { cn } from "../../utils/cn";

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
  // 4 Evolution Eras along Timeline:
  // 1965 -> 1985 (0 to ~0.22): 3D Walking Indian Merchant
  // 1985 -> 2000 (~0.22 to ~0.44): 3D Vintage Delivery Scooter/Bike
  // 2000 -> 2020 (~0.44 to ~0.66): 3D Classic Delivery Car
  // After 2020 (0.66 to 1.0): 3D Commercial Jet Passenger Airplane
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

        {/* Central Vertical Timeline Track Line - Hidden/Seamless under the vehicle as requested ("line nhi dikhni chahiye") */}
        <div
          style={{
            height: height > 0 ? `${height}px` : "100%",
          }}
          className="absolute left-8 top-4 overflow-hidden w-[2px] bg-gradient-to-b from-transparent via-[#E8DDD0]/30 to-transparent [mask-image:linear-gradient(to_bottom,transparent_0%,black_5%,black_95%,transparent_100%)] pointer-events-none opacity-0"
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
            USER-PROVIDED AUTHENTIC OBJECTS ALONG THE TIMELINE
            - Exactly aligned straight on the vertical track line ("ek dam line ke upar straight align")
            - Line is hidden so the object smoothly floats and glides along the journey
            - Smooth Fade In/Out Transition when year milestone arrives ("jese hi year aye fade animation se dusri image aa jaye")
            - 1965 to 1985: 🚶 Indian Gentleman (Kurta & Turban)
            - 1985 to 2000: 🏍️ Classic Orange Heritage Motorbike
            - 2000 to 2020: 🚗 Classic Green Automobile Car
            - 2020+ to Today: ✈️ Commercial Passenger Jet Airplane
        ───────────────────────────────────────────────────────────── */}
        <motion.div
          style={{
            top: heightTransform,
            opacity: opacityTransform,
          }}
          className="absolute left-8 -translate-x-1/2 -translate-y-1/2 z-40 pointer-events-none flex flex-col items-center justify-center transition-opacity duration-300"
        >
          <div className="relative flex flex-col items-center justify-center">
            
            {/* Soft Ambient Contact Shadow Under the Object */}
            <span className="absolute -bottom-2 w-20 h-4 rounded-full bg-[#2D0B0C]/25 blur-[8px] pointer-events-none" />

            {/* Free-Floating Seamless Object Aligned Directly Straight */}
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center pointer-events-none overflow-visible">
              
              {/* Stage 1 (1965–1985): Indian Gentleman in Kurta & Turban */}
              {currentStage === "walk" && (
                <motion.img
                  key="user-man"
                  src="/assets/timeline-3d/man-user.png"
                  alt="Traditional Founder"
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                  className="w-full h-full max-h-28 object-contain filter drop-shadow-[0_12px_18px_rgba(45,11,12,0.28)]"
                />
              )}

              {/* Stage 2 (1985–2000): Classic Heritage Motorbike */}
              {currentStage === "bike" && (
                <motion.img
                  key="user-bike"
                  src="/assets/timeline-3d/bike-user.png"
                  alt="Heritage Delivery Motorbike"
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                  className="w-full h-full max-h-28 object-contain filter drop-shadow-[0_12px_18px_rgba(45,11,12,0.30)]"
                />
              )}

              {/* Stage 3 (2000–2020): Classic Automobile Car */}
              {currentStage === "car" && (
                <motion.img
                  key="user-car"
                  src="/assets/timeline-3d/car-user.png"
                  alt="Classic Automobile Delivery Car"
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                  className="w-full h-full max-h-28 object-contain filter drop-shadow-[0_12px_18px_rgba(45,11,12,0.32)]"
                />
              )}

              {/* Stage 4 (After 2020): Commercial Jet Airplane */}
              {currentStage === "plane" && (
                <motion.img
                  key="user-plane"
                  src="/assets/timeline-3d/plane-user.png"
                  alt="Commercial Passenger Jet"
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                  className="w-full h-full max-h-28 object-contain filter drop-shadow-[0_14px_22px_rgba(45,11,12,0.35)]"
                />
              )}
            </div>

            {/* Floating Milestone Era Pill */}
            <div className="hidden sm:flex absolute left-20 whitespace-nowrap items-center gap-2 px-3 py-1 rounded-full bg-[#2D0B0C]/90 backdrop-blur-md text-[#FAF6F0] text-[11px] font-bold uppercase tracking-wider border border-[#E6B747]/40 shadow-lg">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E6B747] animate-ping" />
              {currentStage === "walk" && "1965–1985 • The Foundation"}
              {currentStage === "bike" && "1985–2000 • Two-Wheeler Expansion"}
              {currentStage === "car" && "2000–2020 • Automotive Logistics"}
              {currentStage === "plane" && "2020+ • Global Jet Horizons"}
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
};
