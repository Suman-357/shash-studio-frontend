import React, { useState } from "react";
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
  ExternalLink
} from "lucide-react";
import { FaYoutube, FaInstagram } from "react-icons/fa6";

export const SpecialEventsSection = () => {
  const { lang } = useLanguage();
  const isKn = lang === "kn";
  const { data: specialEvents = [] } = useSpecialEventsQuery();
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [selectedTier, setSelectedTier] = useState("standard");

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
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-center">
                  {/* Left Compact Poster */}
                  <div className="lg:col-span-3 relative">
                    <div className="relative rounded-xl sm:rounded-2xl overflow-hidden bg-[#1C3325] h-56 sm:h-64 lg:h-[330px] shadow-md border border-[#D48C46]/30">
                      <img
                        src={ev.resolvedImage}
                        alt={ev.title}
                        className="w-full h-full object-cover object-top transition-transform duration-700 hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0F2419]/85 via-[#0F2419]/15 to-transparent" />

                      {/* Top Date & Seats Pills */}
                      <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#D48C46] text-white text-[10.5px] font-extrabold uppercase tracking-wider shadow-xs">
                          <Calendar className="w-3 h-3" />
                          <span>{ev.eventDateLabel}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-black/70 backdrop-blur-md text-white text-[10px] font-bold">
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
                        <span className="text-[11px] font-bold text-[#BEE8DC] truncate">
                          {ev.duration}
                        </span>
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

                      {/* Compact 2x2 Highlights Grid */}
                      {ev.highlights && ev.highlights.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-[12px] text-[#1C3325] font-semibold">
                          {ev.highlights.slice(0, 4).map((item, idx) => (
                            <span key={idx} className="inline-flex items-center gap-1.5">
                              <Check className="w-3.5 h-3.5 text-[#2D4A37] shrink-0" />
                              <span>{item}</span>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Bottom Compact Pricing (Live Zoom ₹699 + YouTube Members ₹549) */}
                    <div className="space-y-2 pt-1">
                      {/* One-time payment note */}
                      <p className="text-[11.5px] font-bold text-[#2D4A37] flex items-center gap-1.5">
                        <Video className="w-3.5 h-3.5 text-[#C26D38] shrink-0" />
                        <span>
                          {ev.paymentNote ||
                            "One-time payment for whole 21 days (Zoom live class + WhatsApp group access)"}
                        </span>
                      </p>

                      {/* Primary Live Zoom ₹699 Bar */}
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
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/10 text-[10.5px] font-bold text-[#BEE8DC]">
                              <Video className="w-3 h-3 text-[#D48C46]" />
                              {ev.accessLabel || "Live Zoom Classes"}
                            </span>
                            <span className="text-[10.5px] text-white/75 font-semibold">
                              · {isKn ? "21 ದಿನಗಳಿಗೆ ಒಮ್ಮೆ ಮಾತ್ರ" : "One-time for 21 days"}
                            </span>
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

                      {/* YouTube Members Discounted Zoom Live Tier (₹549) */}
                      {ev.memberPrice > 0 && (
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#D48C46]/35 shadow-2xs">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FF0000]/10 text-[#CC0000] shrink-0">
                              <FaYoutube className="w-4 h-4" />
                            </span>
                            <div className="min-w-0">
                              <span className="text-[12.5px] font-extrabold text-[#1C3325] block leading-tight">
                                {ev.memberPriceLabel || "YouTube Members"} ·{" "}
                                <span className="text-[#C26D38] tabular-nums">₹{ev.memberPrice}</span>
                              </span>
                              <span className="text-[11px] text-[#5B635E] block truncate">
                                {isKn
                                  ? "ಯೂಟ್ಯೂಬ್ ಸದಸ್ಯರಿಗೆ 21 ದಿನಗಳ ಲೈವ್ ಜೂಮ್ + ವಾಟ್ಸಾಪ್ ಗ್ರೂಪ್"
                                  : "One-time for whole 21 days · Live Zoom + WhatsApp Group"}
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            disabled={isFull}
                            onClick={() => openRegisterModal(ev, "youtube_member")}
                            className="px-4 py-1.5 rounded-full bg-[#FEF3D6] hover:bg-[#D48C46] text-[#9E4E20] hover:text-white border border-[#D48C46]/40 font-extrabold text-[12px] transition-all flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50 shrink-0"
                          >
                            <span>
                              {isKn
                                ? `₹${ev.memberPrice} ಪಾವತಿಸಿ`
                                : `Register as Member · ₹${ev.memberPrice}`}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      {/* Optional Additional Platform Links if configured */}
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
            const spotsLeft =
              ev.spotsAvailable ?? Math.max(0, (ev.capacity || 50) - (ev.enrolledCount || 0));
            const isFull = ev.isFull || spotsLeft <= 0 || ev.status === "full";
            return (
              <div
                key={ev._id || ev.slug}
                className="flex flex-col justify-between rounded-2xl bg-[#FDFBF7] border border-[#D48C46]/30 shadow-md hover:shadow-lg transition-all overflow-hidden"
              >
                <div>
                  <div className="relative h-40 w-full bg-[#1C3325] overflow-hidden">
                    <img
                      src={ev.resolvedImage}
                      alt={ev.title}
                      className="w-full h-full object-cover object-top transition-transform duration-700 hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0F2419]/80 via-transparent to-transparent" />
                    <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#D48C46] text-white text-[10px] font-extrabold uppercase tracking-wider">
                        <Calendar className="w-3 h-3" />
                        <span>{ev.eventDateLabel}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/70 text-white text-[10px] font-bold">
                        <Users className="w-3 h-3 text-[#BEE8DC]" />
                        <span>{isFull ? "Full" : `${spotsLeft} left`}</span>
                      </span>
                    </div>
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
    </section>
  );
};
