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
  const opacityTransform = useTransform(scrollYProgress, [0, 0.05], [0, 1]);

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

        {/* ─────────────────────────────────────────────────────────────
            ACTIVE TIMELINE TRAIL LINE:
            Draws from top down to the exact position of Uncle's feet as he walks.
            "jese jese uncle aage bahde vese vese unke peeche se line aye unse joint rhe line"
        ───────────────────────────────────────────────────────────── */}
        <div
          style={{
            height: height > 0 ? `${height}px` : "100%",
          }}
          className="absolute left-8 top-0 w-[3px] bg-[#E8DDD0]/50 pointer-events-none"
        >
          {/* Active colored line drawn exactly up to Uncle's position */}
          <motion.div
            style={{
              height: heightTransform,
              opacity: opacityTransform,
            }}
            className="absolute inset-x-0 top-0 w-[3px] bg-gradient-to-b from-[#8D1B1C] via-[#C8922A] to-[#8D1B1C] shadow-[0_0_8px_rgba(141,27,28,0.45)]"
          />
        </div>

        {/* ─────────────────────────────────────────────────────────────
            UNCLE'S FIGURE WALKING FORWARD ALONG THE TIMELINE:
            - Only Uncle's photo is kept (all other icons/pod/pills removed as requested).
            - Aligned precisely so Uncle's feet connect seamlessly to the line behind him.
            - Moves smoothly down as user scrolls.
        ───────────────────────────────────────────────────────────── */}
        <motion.div
          style={{
            top: heightTransform,
            opacity: opacityTransform,
          }}
          className="absolute left-8 -translate-x-1/2 -translate-y-full z-40 pointer-events-none flex flex-col items-center justify-end"
        >
          <div className="relative flex flex-col items-center justify-end">
            
            {/* Uncle's Figure Walking */}
            <div className="relative w-20 h-28 sm:w-24 sm:h-36 flex items-end justify-center pointer-events-none overflow-visible pb-0.5">
              <img
                src="/assets/timeline-3d/man-user.png"
                alt="Founder"
                className="w-full h-full object-contain object-bottom filter drop-shadow-[0_10px_16px_rgba(45,11,12,0.30)]"
              />
            </div>

            {/* Natural Contact Dot Connecting Uncle's Footsteps to the Line */}
            <span className="w-2.5 h-2.5 rounded-full bg-[#8D1B1C] ring-2 ring-[#E6B747] shadow-[0_0_8px_rgba(230,183,71,0.8)] -mt-1 z-10" />
            
            {/* Soft Ambient Contact Shadow Under Feet */}
            <span className="w-12 h-2.5 rounded-full bg-[#2D0B0C]/25 blur-[4px] -mt-1 pointer-events-none" />
          </div>
        </motion.div>

      </div>
    </div>
  );
};
