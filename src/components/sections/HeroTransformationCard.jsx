import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Flower2 } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import { useGalleryPhotosQuery } from "../../hooks/useWorkshopsQuery";

export const HeroTransformationCard = () => {
  const { lang } = useLanguage();
  const isKn = lang === "kn";
  const { data: heroPhotos = [] } = useGalleryPhotosQuery("hero");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const slides = heroPhotos.map((p) => ({
    id: p._id,
    image: p.imageUrl,
    titleEn: p.title,
    titleKn: p.titleKn || p.title,
    tagEn: p.tag || "SHASH Studios",
    tagKn: p.tagKn || p.tag || "SHASH Studios",
    objectPosition: p.objectPosition || "center 50%"
  }));

  const safeIndex = slides.length > 0 ? currentIndex % slides.length : 0;
  const currentSlide = slides[safeIndex];

  // Auto-advance slides every 3.2 seconds unless hovered
  useEffect(() => {
    if (isPaused || slides.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 3200);
    return () => clearInterval(interval);
  }, [isPaused, slides.length]);

  const handleNext = () => {
    if (slides.length <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  const handlePrev = () => {
    if (slides.length <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  if (slides.length === 0) {
    return (
      <div className="relative mx-auto max-w-md lg:max-w-none select-none">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#1C3325] to-[#2D4A37] shadow-2xl border border-white/80 h-[440px] sm:h-[490px] flex flex-col items-center justify-center text-center p-8 text-white">
          <Flower2 className="w-12 h-12 text-[#D48C46] mb-3" />
          <p className="font-sans text-xl font-extrabold">SHASH Studios · Mysuru</p>
          <p className="text-[13px] text-white/75 mt-1 max-w-xs">
            {isKn ? "ಉಸಿರಾಡಿ. ಚಲಿಸಿ. ಗುಣಮುಖರಾಗಿ." : "Breathe. Move. Heal."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative mx-auto max-w-md lg:max-w-none select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Backing Frame with Organic Tilt & Subtle Spring Elevation */}
      <motion.div
        className="absolute -inset-2.5 rounded-[2.5rem] bg-[#EDE8DE]/90 -rotate-2 transform"
        animate={{ rotate: isPaused ? -1 : -2.5, scale: isPaused ? 1.01 : 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 25 }}
      />

      {/* Main Interactive Showcase Card */}
      <div className="relative overflow-hidden rounded-[2rem] bg-[#FDFBF7] shadow-2xl border border-white/80">
        <div className="relative h-[440px] sm:h-[490px] w-full bg-[#EDE8DE] overflow-hidden">
          {slides.map((slide, idx) => {
            const isActive = idx === safeIndex;
            return (
              <motion.div
                key={slide.id}
                initial={false}
                animate={{
                  opacity: isActive ? 1 : 0,
                  scale: isActive ? 1 : 1.04
                }}
                transition={{ duration: 0.6, ease: "easeInOut" }}
                className={`absolute inset-0 ${isActive ? "z-10" : "z-0 pointer-events-none"}`}
              >
                <img
                  src={slide.image}
                  alt={slide.titleEn}
                  className="h-full w-full object-cover"
                  style={{ objectPosition: slide.objectPosition || "center 50%" }}
                  loading={idx === 0 ? "eager" : "lazy"}
                />
                {/* Soft Vignette Gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#1C3325]/90 via-[#1C3325]/25 to-transparent" />
              </motion.div>
            );
          })}

          {/* Top Overlapping Tag Badge with Spring Animation */}
          <div className="absolute top-4 inset-x-4 flex items-center justify-between z-20">
            <motion.div
              key={currentSlide.id + "-badge"}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-white/90 shadow-md text-[#1C3325]"
            >
              <span className="w-2 h-2 rounded-full bg-[#C26D38] animate-pulse" />
              <span className="text-[11px] font-bold tracking-wide uppercase">
                {isKn ? currentSlide.tagKn : currentSlide.tagEn}
              </span>
            </motion.div>
          </div>

          {/* Navigation Arrows */}
          {slides.length > 1 && (
            <>
              <motion.button
                onClick={handlePrev}
                whileHover={{ scale: 1.15, backgroundColor: "rgba(0, 0, 0, 0.75)" }}
                whileTap={{ scale: 0.9 }}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/45 text-white backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer border border-white/10 shadow-lg"
                aria-label="Previous Slide"
                type="button"
              >
                <ChevronLeft className="w-4.5 h-4.5 text-white" />
              </motion.button>

              <motion.button
                onClick={handleNext}
                whileHover={{ scale: 1.15, backgroundColor: "rgba(0, 0, 0, 0.75)" }}
                whileTap={{ scale: 0.9 }}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/45 text-white backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer border border-white/10 shadow-lg"
                aria-label="Next Slide"
                type="button"
              >
                <ChevronRight className="w-4.5 h-4.5 text-white" />
              </motion.button>

              {/* Bottom Pagination Pill Dots */}
              <div className="absolute bottom-4 inset-x-0 z-20 flex items-center justify-center gap-1.5">
                {slides.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentIndex(idx)}
                    className="relative py-1 cursor-pointer focus:outline-none"
                    aria-label={`Go to slide ${idx + 1}`}
                    type="button"
                  >
                    <motion.div
                      animate={{
                        width: idx === safeIndex ? 24 : 6,
                        backgroundColor: idx === safeIndex ? "#ffffff" : "rgba(255, 255, 255, 0.45)"
                      }}
                      transition={{ type: "spring", stiffness: 350, damping: 25 }}
                      className="h-1.5 rounded-full shadow-xs"
                    />
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
