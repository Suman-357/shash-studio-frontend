import React, { useState, useEffect } from "react";
import { useLanguage } from "../../context/LanguageContext";
import { useSpecialEventsQuery } from "../../hooks/useWorkshopsQuery";
import { SpecialEventModal } from "../booking/SpecialEventModal";
import {
  Sparkles,
  Calendar,
  Clock,
  Check,
  ArrowRight,
  Users,
  Video,
  ExternalLink,
  Images,
  X,
  ChevronLeft,
  ChevronRight,
  Trophy
} from "lucide-react";
import { FaYoutube, FaInstagram } from "react-icons/fa6";

export const SpecialEventsSection = () => {
  const { lang } = useLanguage();
  const isKn = lang === "kn";
  const { data: specialEvents = [] } = useSpecialEventsQuery();
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [selectedTier, setSelectedTier] = useState("standard");
  const [activeGalleryIndices, setActiveGalleryIndices] = useState({});
  const [pausedEventKey, setPausedEventKey] = useState(null);
  const [lightboxState, setLightboxState] = useState(null); // { title, items, index }

  // Auto-advance Before & After transformation photos smoothly (like the Hero section)
  useEffect(() => {
    if (!specialEvents || specialEvents.length === 0 || lightboxState) return;
    const eventsWithGallery = specialEvents.filter(
      (ev) => Array.isArray(ev.resolvedGallery) && ev.resolvedGallery.length > 1
    );
    if (eventsWithGallery.length === 0) return;

    const timer = setInterval(() => {
      setActiveGalleryIndices((prev) => {
        const next = { ...prev };
        for (const ev of eventsWithGallery) {
          const key = ev._id || ev.slug;
          if (key === pausedEventKey) continue;
          const current = prev[key] ?? 0;
          next[key] = (current + 1) % ev.resolvedGallery.length;
        }
        return next;
      });
    }, 3200);

    return () => clearInterval(timer);
  }, [specialEvents, pausedEventKey, lightboxState]);

  const openRegisterModal = (ev, tier = "standard") => {
    setSelectedTier(tier);
    setSelectedEvent(ev);
  };

  if (!specialEvents || specialEvents.length === 0) {
    return null;
  }

  const isSingleFeatured = specialEvents.length === 1;

  return (
    <section
      id="special-events"
      className="w-full pt-1 sm:pt-2 pb-3 sm:pb-5 max-w-[1280px] mx-auto px-3 sm:px-6 md:px-8 scroll-mt-24 sm:scroll-mt-32"
    >
      {/* Featured Compact Single-Event Spotlight */}
      {isSingleFeatured ? (
        (() => {
          const ev = specialEvents[0];
          const evKey = ev._id || ev.slug;
          const spotsLeft =
            ev.spotsAvailable ?? Math.max(0, (ev.capacity || 50) - (ev.enrolledCount || 0));
          const isFull = ev.isFull || spotsLeft <= 0 || ev.status === "full";
          const savings =
            ev.originalPrice > ev.price ? ev.originalPrice - ev.price : 0;
          const slots =
            Array.isArray(ev.slots) && ev.slots.length > 0
              ? ev.slots
              : ev.timingSlot
                ? [ev.timingSlot]
                : [];
          const gallery = Array.isArray(ev.resolvedGallery) ? ev.resolvedGallery : [];
          const activeIdx = activeGalleryIndices[evKey] ?? 0;
          const heroImage =
            gallery.length > 0 ? gallery[activeIdx]?.src || ev.resolvedImage : ev.resolvedImage;
          const heroTag = gallery.length > 0 ? gallery[activeIdx]?.tag : "";
          const heroLabel = gallery.length > 0 ? gallery[activeIdx]?.label : "";

          return (
            <div className="relative p-[2px] overflow-hidden rounded-2xl sm:rounded-3xl shadow-lg group">
              {/* Subtle Animated Conic Border */}
              <div
                className="absolute -inset-[150%] animate-border-spin opacity-80 pointer-events-none"
                style={{
                  background:
                    "conic-gradient(from 0deg at 50% 50%, #D48C46 0deg, #2D4A37 60deg, #84A98C 120deg, #D48C46 180deg, #C26D38 240deg, #2D4A37 300deg, #D48C46 360deg)"
                }}
              />

              {/* Compact Inner Card */}
              <div className="relative rounded-[calc(1rem-2px)] sm:rounded-[calc(1.5rem-2px)] bg-gradient-to-br from-[#FAF8F2] via-[#FDFBF7] to-[#F5ECE0] p-3.5 sm:p-5 lg:p-6 border border-[#2D4A37]/10 overflow-hidden">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-stretch">
                  {/* Left Poster + Optional Auto-Sliding Before/After Gallery (Full Height Aligned with Text) */}
                  <div
                    className="lg:col-span-3 relative flex"
                    onMouseEnter={() => setPausedEventKey(evKey)}
                    onMouseLeave={() => setPausedEventKey(null)}
                  >
                    <div
                      className={`relative w-full rounded-xl sm:rounded-2xl overflow-hidden bg-[#1C3325] h-72 sm:h-80 lg:h-full lg:min-h-[340px] shadow-md border border-[#D48C46]/30 ${
                        gallery.length > 0 ? "cursor-pointer" : ""
                      }`}
                      onClick={() => {
                        if (gallery.length > 0) {
                          setLightboxState({ title: ev.title, items: gallery, index: activeIdx });
                        }
                      }}
                    >
                      {gallery.length > 0 ? (
                        gallery.map((item, idx) => (
                          <img
                            key={idx}
                            src={item.src}
                            alt={item.label || ev.title}
                            className={`absolute inset-0 w-full h-full object-cover object-top transition-all duration-700 ease-out ${
                              idx === activeIdx
                                ? "opacity-100 scale-100"
                                : "opacity-0 scale-105 pointer-events-none"
                            }`}
                          />
                        ))
                      ) : (
                        <img
                          src={heroImage}
                          alt={heroLabel || ev.title}
                          className="w-full h-full object-cover object-top transition-transform duration-700 hover:scale-105"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0F2419]/85 via-[#0F2419]/15 to-transparent" />

                      {/* Top Seats Pill (right-aligned so face stays unobstructed) */}
                      <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-end gap-2">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-black/70 backdrop-blur-md text-white text-[10px] font-bold">
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isFull ? "bg-red-400" : "bg-emerald-400 animate-pulse"
                            }`}
                          />
                          {isFull ? "Sold Out" : `${spotsLeft} spots left`}
                        </span>
                      </div>

                      {/* Bottom Compact Caption */}
                      <div className="absolute bottom-2.5 inset-x-3 text-white flex items-center justify-between gap-2">
                        {heroTag ? (
                          <span
                            className={`px-2 py-0.5 rounded-full text-[9.5px] font-extrabold uppercase tracking-wider ${
                              heroTag === "before" ? "bg-amber-500 text-white" : "bg-emerald-600 text-white"
                            }`}
                          >
                            {heroLabel || heroTag}
                          </span>
                        ) : (
                          <span className="text-[11px] font-bold text-[#BEE8DC] truncate">
                            {ev.duration}
                          </span>
                        )}
                        <span className="text-[11px] font-extrabold text-white shrink-0">
                          {isKn ? `ಗುರು: ${ev.instructorName}` : `By ${ev.instructorName}`}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right Compact Info & Checkout */}
                  <div className="lg:col-span-9 flex flex-col justify-center space-y-3">
                    <div className="space-y-2.5">
                      {/* Eyebrow + Age Limit */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#1C3325] text-[#FEF3D6] text-[10px] font-extrabold uppercase tracking-wider">
                          <Sparkles className="w-3 h-3 text-[#D48C46]" />
                          <span>{isKn ? ev.badgeKn || ev.badge : ev.badge}</span>
                        </span>
                        {ev.ageLimit && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E8F3EE] border border-[#2D4A37]/20 text-[#1C3325] text-[10.5px] font-extrabold">
                            <Users className="w-3 h-3 text-[#2D4A37]" />
                            <span>
                              {isKn ? `ವಯೋಮಿತಿ: ${ev.ageLimit}` : `Age: ${ev.ageLimit}`}
                            </span>
                          </span>
                        )}
                      </div>

                      {/* Title + Brief Description */}
                      <div className="space-y-1">
                        <h2 className="font-sans text-xl sm:text-2xl lg:text-[28px] font-black text-[#1C3325] tracking-tight leading-tight">
                          {isKn && ev.titleKn ? ev.titleKn : ev.title}{" "}
                          <span className="text-[#C26D38]">· {ev.eventDateLabel}</span>
                        </h2>
                        <p className="text-[12.5px] sm:text-[13.5px] text-[#424843] leading-snug line-clamp-2">
                          {isKn && ev.descriptionKn ? ev.descriptionKn : ev.description}
                        </p>
                      </div>

                      {/* Inline Timing Slots */}
                      {slots.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#5B635E] mr-0.5">
                            <Clock className="w-3.5 h-3.5 text-[#C26D38]" />
                            <span>
                              {slots.length > 1
                                ? isKn
                                  ? "ಸಮಯ:"
                                  : "Slots:"
                                : isKn
                                  ? "ಸಮಯ:"
                                  : "Timing:"}
                            </span>
                          </span>
                          {slots.map((slot) => (
                            <span
                              key={slot}
                              className="px-2.5 py-0.5 rounded-lg bg-white border border-[#2D4A37]/15 text-[#1C3325] text-[11.5px] font-bold"
                            >
                              {slot}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Compact 2x2 Highlights Grid (Prizes highlighted in gold) */}
                      {ev.highlights && ev.highlights.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-[12px] text-[#1C3325] font-semibold">
                          {ev.highlights.slice(0, 4).map((item, idx) => {
                            const isPrize = /prize|reward|ಬಹುಮಾನ/i.test(item);
                            return isPrize ? (
                              <span
                                key={idx}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gradient-to-r from-[#FEF3D6] via-[#FDE6B0] to-[#FEF3D6] border border-[#D48C46]/60 text-[#8A4B08] font-extrabold shadow-2xs w-fit"
                              >
                                <Trophy className="w-3.5 h-3.5 text-[#C26D38] shrink-0" />
                                <span>{item}</span>
                              </span>
                            ) : (
                              <span key={idx} className="inline-flex items-center gap-1.5">
                                <Check className="w-3.5 h-3.5 text-[#2D4A37] shrink-0" />
                                <span>{item}</span>
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Bottom Compact Pricing + Platform Tiers */}
                    <div className="space-y-2 pt-1">
                      <p className="text-[11.5px] sm:text-[12px] font-semibold text-[#2D4A37]">
                        ✦{" "}
                        {ev.paymentNote ||
                          "This 21 days batch is one time payment for whole 21 days (Zoom live class + access to WhatsApp group)"}
                      </p>

                      {/* Zoom Live Primary Bar (Supports Dual One-Time + Monthly Plans) */}
                      {typeof ev.monthlyPrice === "number" && ev.monthlyPrice > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {/* Option 1: One-Time Full 3 Months (₹1,200) */}
                          <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#1C3325] text-white shadow-md border border-[#D48C46]/40">
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#BEE8DC]">
                                  {isKn ? "ಒಂದು ಬಾರಿ ಪಾವತಿ (3 ತಿಂಗಳು)" : "One-Time · Full 3 Months"}
                                </span>
                                {savings > 0 && (
                                  <span className="px-1.5 py-0.2 rounded-full bg-[#D48C46] text-white text-[9.5px] font-extrabold">
                                    Save ₹{savings}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-baseline gap-1.5 mt-0.5">
                                <span className="font-sans text-2xl sm:text-[26px] font-black text-white tabular-nums leading-none">
                                  ₹{ev.price}
                                </span>
                                {ev.originalPrice > ev.price && (
                                  <span className="text-xs text-white/55 line-through tabular-nums">
                                    ₹{ev.originalPrice}
                                  </span>
                                )}
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={isFull}
                              onClick={() => openRegisterModal(ev, "standard")}
                              className="px-4 py-2 rounded-full bg-gradient-to-r from-[#D48C46] via-[#C26D38] to-[#D48C46] bg-[length:200%_auto] hover:bg-right text-white font-extrabold text-[12.5px] shadow-sm active:scale-95 transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50 group shrink-0"
                            >
                              <span>{isFull ? "Full" : `Pay ₹${ev.price}`}</span>
                              {!isFull && (
                                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                              )}
                            </button>
                          </div>

                          {/* Option 2: Monthly Payment (₹400/month) */}
                          <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-white text-[#1C3325] shadow-sm border-2 border-[#1C3325]/20 hover:border-[#1C3325]/45 transition-colors">
                            <div>
                              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#C26D38] block">
                                {isKn ? "ತಿಂಗಳ ಪಾವತಿ (Monthly)" : "Monthly Payment"}
                              </span>
                              <div className="flex items-baseline gap-1 mt-0.5">
                                <span className="font-sans text-2xl sm:text-[26px] font-black text-[#1C3325] tabular-nums leading-none">
                                  ₹{ev.monthlyPrice}
                                </span>
                                <span className="text-[11.5px] font-bold text-[#5B635E]">/ month</span>
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={isFull}
                              onClick={() => openRegisterModal(ev, "monthly")}
                              className="px-4 py-2 rounded-full bg-[#1C3325] hover:bg-[#2D4A37] text-white font-extrabold text-[12.5px] shadow-sm active:scale-95 transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50 group shrink-0"
                            >
                              <span>{isFull ? "Full" : `Pay ₹${ev.monthlyPrice}/mo`}</span>
                              {!isFull && (
                                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                              )}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#1C3325] text-white shadow-md border border-[#D48C46]/30">
                          <div className="flex items-center gap-3 flex-wrap">
                            <div className="flex items-baseline gap-1.5">
                              <span className="font-sans text-2xl sm:text-3xl font-black text-white tabular-nums leading-none">
                                ₹{ev.price}
                              </span>
                              {ev.originalPrice > ev.price && (
                                <span className="text-xs text-white/55 line-through tabular-nums">
                                  ₹{ev.originalPrice}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/10 text-[10.5px] font-bold text-[#BEE8DC]">
                                <Video className="w-3 h-3 text-[#D48C46]" />
                                {ev.accessLabel || "Zoom Live"}
                              </span>
                              {savings > 0 && (
                                <span className="px-2 py-0.5 rounded-full bg-[#D48C46] text-white text-[10px] font-extrabold">
                                  Save ₹{savings}
                                </span>
                              )}
                            </div>
                          </div>

                          <button
                            type="button"
                            disabled={isFull}
                            onClick={() => openRegisterModal(ev, "standard")}
                            className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#D48C46] via-[#C26D38] to-[#D48C46] bg-[length:200%_auto] hover:bg-right text-white font-extrabold text-[13px] sm:text-[14px] shadow-sm hover:shadow-md active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed group shrink-0"
                          >
                            <span>
                              {isFull
                                ? isKn
                                  ? "ಸೀಟುಗಳು ಭರ್ತಿಯಾಗಿವೆ"
                                  : "Batch Full"
                                : isKn
                                  ? `₹${ev.price} ಪಾವತಿಸಿ ನೋಂದಾಯಿಸಿ`
                                  : `Register & Pay ₹${ev.price}`}
                            </span>
                            {!isFull && (
                              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            )}
                          </button>
                        </div>
                      )}

                      {/* Inline Compact Alternate Membership Pills (YouTube / Instagram) */}
                      {Array.isArray(ev.altAccessOptions) && ev.altAccessOptions.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2 text-[11.5px]">
                          <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#5B635E]">
                            {isKn ? "ಅಥವಾ ಸದಸ್ಯತ್ವ:" : "Or join via:"}
                          </span>
                          {ev.altAccessOptions.map((opt, idx) => {
                            const isYt = opt.platform === "youtube";
                            const isIg = opt.platform === "instagram";
                            const Tag = opt.url ? "a" : "span";
                            return (
                              <Tag
                                key={idx}
                                {...(opt.url
                                  ? {
                                      href: opt.url,
                                      target: "_blank",
                                      rel: "noopener noreferrer"
                                    }
                                  : {})}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-[#2D4A37]/15 hover:border-[#2D4A37]/35 transition-all shadow-2xs group"
                              >
                                {isYt ? (
                                  <FaYoutube className="w-3.5 h-3.5 text-[#CC0000] shrink-0" />
                                ) : isIg ? (
                                  <FaInstagram className="w-3.5 h-3.5 text-[#C13584] shrink-0" />
                                ) : (
                                  <Sparkles className="w-3 h-3 text-[#C26D38] shrink-0" />
                                )}
                                <span className="font-semibold text-[#1C3325]">{opt.label}</span>
                                <span className="font-black text-[#C26D38] tabular-nums">
                                  ₹{opt.price}
                                </span>
                                {opt.url && (
                                  <ExternalLink className="w-3 h-3 text-[#5B635E] group-hover:text-[#1C3325]" />
                                )}
                              </Tag>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()
      ) : (
        /* Compact Multi-Event Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {specialEvents.map((ev) => {
            const evKey = ev._id || ev.slug;
            const spotsLeft =
              ev.spotsAvailable ?? Math.max(0, (ev.capacity || 50) - (ev.enrolledCount || 0));
            const isFull = ev.isFull || spotsLeft <= 0 || ev.status === "full";
            const gallery = Array.isArray(ev.resolvedGallery) ? ev.resolvedGallery : [];
            const activeIdx = activeGalleryIndices[evKey] ?? 0;
            const heroImage =
              gallery.length > 0 ? gallery[activeIdx]?.src || ev.resolvedImage : ev.resolvedImage;
            const heroTag = gallery.length > 0 ? gallery[activeIdx]?.tag : "";
            const heroLabel = gallery.length > 0 ? gallery[activeIdx]?.label : "";

            return (
              <div
                key={evKey}
                className="flex flex-col justify-between rounded-2xl bg-[#FDFBF7] border border-[#D48C46]/30 shadow-md hover:shadow-lg transition-all overflow-hidden"
              >
                <div
                  onMouseEnter={() => setPausedEventKey(evKey)}
                  onMouseLeave={() => setPausedEventKey(null)}
                >
                  <div
                    className="relative h-56 sm:h-64 w-full bg-[#1C3325] overflow-hidden cursor-pointer group"
                    onClick={() => {
                      if (gallery.length > 0) {
                        setLightboxState({ title: ev.title, items: gallery, index: activeIdx });
                      }
                    }}
                  >
                    {gallery.length > 0 ? (
                      gallery.map((item, idx) => (
                        <img
                          key={idx}
                          src={item.src}
                          alt={item.label || ev.title}
                          className={`absolute inset-0 w-full h-full object-cover object-top transition-all duration-700 ease-out ${
                            idx === activeIdx
                              ? "opacity-100 scale-100"
                              : "opacity-0 scale-105 pointer-events-none"
                          }`}
                        />
                      ))
                    ) : (
                      <img
                        src={heroImage}
                        alt={heroLabel || ev.title}
                        className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0F2419]/80 via-transparent to-transparent" />
                    <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-end gap-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/70 text-white text-[10px] font-bold">
                        <Users className="w-3 h-3 text-[#BEE8DC]" />
                        <span>{isFull ? "Full" : `${spotsLeft} left`}</span>
                      </span>
                    </div>

                    {/* Active Before/After Tag Overlay */}
                    {gallery.length > 0 && heroTag && (
                      <div className="absolute bottom-2.5 inset-x-2.5 flex items-center justify-between gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider shadow-sm ${
                            heroTag === "before"
                              ? "bg-amber-500 text-white"
                              : "bg-emerald-600 text-white"
                          }`}
                        >
                          {heroLabel || heroTag}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-4 space-y-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#C26D38]">
                        ✦ {isKn ? ev.badgeKn || ev.badge : ev.badge}
                      </span>
                      {ev.ageLimit && (
                        <span className="px-2 py-0.5 rounded-full bg-[#E8F3EE] text-[#1C3325] text-[10px] font-extrabold">
                          Age: {ev.ageLimit}
                        </span>
                      )}
                    </div>
                    <h3 className="font-sans text-lg font-extrabold text-[#1C3325] leading-snug">
                      {isKn && ev.titleKn ? ev.titleKn : ev.title} · {ev.eventDateLabel}
                    </h3>
                    <p className="text-[12.5px] text-[#5B635E] leading-snug line-clamp-2">
                      {isKn && ev.descriptionKn ? ev.descriptionKn : ev.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {(ev.slots?.length ? ev.slots : [ev.timingSlot]).map((slot) => (
                        <span
                          key={slot}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#F6F3ED] text-[#1C3325] text-[11px] font-semibold"
                        >
                          <Clock className="w-3 h-3 text-[#C26D38]" />
                          {slot}
                        </span>
                      ))}
                    </div>

                    {/* Highlights + Standout Gold Trophy Banner for Monthly Prizes */}
                    {Array.isArray(ev.highlights) && ev.highlights.length > 0 && (
                      <div className="space-y-1.5 pt-1">
                        {ev.highlights
                          .filter((item) => /prize|reward|ಬಹುಮಾನ/i.test(item))
                          .map((prizeItem, idx) => (
                            <div
                              key={`prize-${idx}`}
                              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#FEF3D6] via-[#FDE6B0] to-[#FEF3D6] border border-[#D48C46]/60 text-[#8A4B08] text-[12px] font-extrabold shadow-xs"
                            >
                              <Trophy className="w-4 h-4 text-[#C26D38] shrink-0" />
                              <span>{prizeItem}</span>
                            </div>
                          ))}
                        <div className="grid grid-cols-1 gap-1 text-[11.5px] text-[#1C3325] font-semibold">
                          {ev.highlights
                            .filter((item) => !/prize|reward|ಬಹುಮಾನ/i.test(item))
                            .slice(0, 3)
                            .map((item, idx) => (
                              <span key={idx} className="inline-flex items-center gap-1.5">
                                <Check className="w-3.5 h-3.5 text-[#2D4A37] shrink-0" />
                                <span>{item}</span>
                              </span>
                            ))}
                        </div>
                      </div>
                    )}

                    {Array.isArray(ev.altAccessOptions) && ev.altAccessOptions.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {ev.altAccessOptions.map((opt, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-[#2D4A37]/15 text-[10.5px] font-bold text-[#1C3325]"
                          >
                            <span>{opt.label}:</span>
                            <span className="text-[#C26D38]">₹{opt.price}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {typeof ev.monthlyPrice === "number" && ev.monthlyPrice > 0 ? (
                  <div className="px-4 pb-4 pt-3 border-t border-[#2D4A37]/10 space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={isFull}
                        onClick={() => openRegisterModal(ev, "standard")}
                        className="p-2.5 rounded-xl bg-[#1C3325] hover:bg-[#2D4A37] text-white text-left transition-all shadow-sm cursor-pointer disabled:opacity-50 group"
                      >
                        <span className="text-[9.5px] font-bold uppercase tracking-wider text-[#BEE8DC] block">
                          {isKn ? "ಒಂದು ಬಾರಿ (3 ತಿಂಗಳು)" : "One-Time (3 Months)"}
                        </span>
                        <div className="flex items-center justify-between mt-0.5">
                          <span className="font-sans text-lg font-black tabular-nums">₹{ev.price}</span>
                          {!isFull && <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />}
                        </div>
                      </button>

                      <button
                        type="button"
                        disabled={isFull}
                        onClick={() => openRegisterModal(ev, "monthly")}
                        className="p-2.5 rounded-xl bg-[#F6F3ED] hover:bg-[#EDE8DE] border border-[#2D4A37]/25 text-[#1C3325] text-left transition-all cursor-pointer disabled:opacity-50 group"
                      >
                        <span className="text-[9.5px] font-bold uppercase tracking-wider text-[#C26D38] block">
                          {isKn ? "ತಿಂಗಳ ಪಾವತಿ" : "Monthly Payment"}
                        </span>
                        <div className="flex items-center justify-between mt-0.5">
                          <span className="font-sans text-lg font-black tabular-nums">
                            ₹{ev.monthlyPrice}
                            <span className="text-[10.5px] font-bold text-[#5B635E]">/mo</span>
                          </span>
                          {!isFull && <ArrowRight className="w-3.5 h-3.5 text-[#1C3325] group-hover:translate-x-0.5 transition-transform" />}
                        </div>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="px-4 pb-4 pt-2.5 border-t border-[#2D4A37]/10 flex items-center justify-between gap-3">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#5B635E] block">
                        {ev.accessLabel || (isKn ? "ನೋಂದಣಿ ಶುಲ್ಕ" : "Zoom Live")}
                      </span>
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-sans text-xl font-black text-[#1C3325] tabular-nums">
                          ₹{ev.price}
                        </span>
                        {ev.originalPrice > ev.price && (
                          <span className="text-xs text-[#5B635E] line-through tabular-nums">
                            ₹{ev.originalPrice}
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={isFull}
                      onClick={() => openRegisterModal(ev, "standard")}
                      className="px-4 py-2.5 rounded-full bg-[#1C3325] hover:bg-[#2D4A37] text-white font-bold text-[12.5px] shadow-sm transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <span>
                        {isFull
                          ? isKn
                            ? "ಭರ್ತಿಯಾಗಿದೆ"
                            : "Batch Full"
                          : isKn
                            ? `₹${ev.price} ಪಾವತಿಸಿ`
                            : `Register · ₹${ev.price}`}
                      </span>
                      {!isFull && <ArrowRight className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Dedicated Fast 1-Step Special Event Registration & Razorpay Modal */}
      <SpecialEventModal
        event={selectedEvent}
        initialTier={selectedTier}
        isOpen={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
      />

      {/* Fullscreen Before & After Transformation Photo Lightbox */}
      {lightboxState && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setLightboxState(null)}
        >
          <div
            className="relative w-full max-w-2xl bg-[#131A15] rounded-3xl overflow-hidden border border-white/15 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
              <div className="flex items-center gap-2">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold uppercase tracking-wider ${
                    lightboxState.items[lightboxState.index]?.tag === "before"
                      ? "bg-amber-500 text-white"
                      : "bg-emerald-600 text-white"
                  }`}
                >
                  {lightboxState.items[lightboxState.index]?.label ||
                    lightboxState.items[lightboxState.index]?.tag}
                </span>
                <span className="text-xs font-semibold text-white/80">
                  {lightboxState.index + 1} / {lightboxState.items.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setLightboxState(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative bg-black flex items-center justify-center max-h-[72vh]">
              <img
                src={lightboxState.items[lightboxState.index]?.src}
                alt={lightboxState.items[lightboxState.index]?.label || lightboxState.title}
                className="max-h-[72vh] w-auto object-contain"
              />
              {lightboxState.items.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxState((prev) => ({
                        ...prev,
                        index: (prev.index - 1 + prev.items.length) % prev.items.length
                      }))
                    }
                    className="absolute left-3 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxState((prev) => ({
                        ...prev,
                        index: (prev.index + 1) % prev.items.length
                      }))
                    }
                    className="absolute right-3 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            <div className="p-3 bg-[#131A15] flex items-center justify-center gap-2 overflow-x-auto">
              {lightboxState.items.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setLightboxState((prev) => ({ ...prev, index: idx }))}
                  className={`relative w-14 h-14 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                    idx === lightboxState.index
                      ? "border-[#D48C46] scale-105"
                      : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <img
                    src={item.src}
                    alt={item.label || `Photo ${idx + 1}`}
                    className="w-full h-full object-cover object-top"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
