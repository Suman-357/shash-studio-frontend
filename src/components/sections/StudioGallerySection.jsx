import React, { useState } from "react";
import { useLanguage } from "../../context/LanguageContext";
import { useGalleryPhotosQuery } from "../../hooks/useWorkshopsQuery";
import { X, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";

export const StudioGallerySection = () => {
  const { lang } = useLanguage();
  const isKn = lang === "kn";
  const { data: photos = [] } = useGalleryPhotosQuery("studio");
  const [lightboxIdx, setLightboxIdx] = useState(null);

  if (!photos || photos.length === 0) {
    return null;
  }

  const activePhoto = lightboxIdx !== null ? photos[lightboxIdx] : null;

  return (
    <section id="studio-gallery" className="w-full py-10 sm:py-14 bg-[#FCF9F3]">
      <div className="max-w-[1280px] mx-auto px-4 md:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#2D4A37] uppercase tracking-[0.2em]">
            <Sparkles className="w-3.5 h-3.5 text-[#D48C46]" />
            <span>{isKn ? "ಶಾಲಾ ಗ್ಯಾಲರಿ" : "Mysuru Shala Gallery"}</span>
          </span>
          <h2 className="font-sans text-3xl sm:text-4xl font-extrabold text-[#1C3325] tracking-tight">
            {isKn ? "ಸ್ಟುಡಿಯೋ ಮತ್ತು ಅಭ್ಯಾಸದ ಕ್ಷಣಗಳು" : "Moments from SHASH Studios"}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {photos.map((photo, idx) => (
            <button
              key={photo._id}
              type="button"
              onClick={() => setLightboxIdx(idx)}
              className="group relative h-64 sm:h-72 w-full rounded-3xl overflow-hidden bg-[#EDE8DE] shadow-sm hover:shadow-xl border border-[#2D4A37]/10 transition-all text-left cursor-pointer"
            >
              <img
                src={photo.imageUrl}
                alt={photo.title}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                style={{ objectPosition: photo.objectPosition || "center 50%" }}
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1C3325]/85 via-[#1C3325]/15 to-transparent" />

              {photo.tag && (
                <div className="absolute top-3.5 left-3.5">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-[10.5px] font-bold uppercase tracking-wide text-[#1C3325] shadow-xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C26D38]" />
                    {isKn ? photo.tagKn || photo.tag : photo.tag}
                  </span>
                </div>
              )}

              <div className="absolute bottom-4 inset-x-4 text-white">
                <p className="font-bold text-[15px] leading-snug">
                  {isKn ? photo.titleKn || photo.title : photo.title}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="relative w-full max-w-3xl bg-[#131A15] rounded-3xl overflow-hidden border border-white/15 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 text-white">
              <div className="flex items-center gap-2 min-w-0">
                {activePhoto.tag && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#C26D38] text-[10.5px] font-bold uppercase tracking-wider shrink-0">
                    {isKn ? activePhoto.tagKn || activePhoto.tag : activePhoto.tag}
                  </span>
                )}
                <span className="text-sm font-semibold truncate">
                  {isKn ? activePhoto.titleKn || activePhoto.title : activePhoto.title}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative bg-black flex items-center justify-center max-h-[75vh]">
              <img
                src={activePhoto.imageUrl}
                alt={activePhoto.title}
                className="max-h-[75vh] w-auto object-contain"
              />
              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setLightboxIdx((prev) => (prev - 1 + photos.length) % photos.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIdx((prev) => (prev + 1) % photos.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
