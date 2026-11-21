import React, { useState } from "react";
import { AnimatedBorderCard } from "../ui/AnimatedBorderCard";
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
  Flame,
  Video,
  ExternalLink
} from "lucide-react";
import { FaYoutube, FaInstagram } from "react-icons/fa6";

export const SpecialEventsSection = () => {
  const { lang } = useLanguage();
  const isKn = lang === "kn";
  const { data: specialEvents = [] } = useSpecialEventsQuery();
  const [selectedEvent, setSelectedEvent] = useState(null);

  if (!specialEvents || specialEvents.length === 0) {
    return null;
  }

  const isSingleFeatured = specialEvents.length === 1;

  return (
    <section
      id="special-events"
      className="w-full py-6 sm:py-10 max-w-[1280px] mx-auto px-3 sm:px-6 md:px-8 scroll-mt-24 sm:scroll-mt-32"
    >
      {/* Section Header */}
      <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-8 space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FEF3D6] border border-[#D48C46]/30 text-[#9E4E20] text-[11px] font-extrabold uppercase tracking-widest">
          <Flame className="w-3.5 h-3.5 text-[#C26D38]" />
          <span>{isKn ? "ವಿಶೇಷ ಬ್ಯಾಚ್ ನೋಂದಣಿ" : "Special Batch Registration"}</span>
        </div>
        <h2 className="font-sans text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#1C3325] tracking-tight">
          {isKn ? "ಮುಂಬರುವ ವಿಶೇಷ ಯೋಗ ಕಾರ್ಯಕ್ರಮಗಳು" : "Upcoming Special Events & Challenges"}
        </h2>
        <p className="text-[13.5px] sm:text-[15px] text-[#5B635E]">
          {isKn
            ? "ನಿಗದಿತ ಶುಲ್ಕ ಪಾವತಿಸಿ ತಕ್ಷಣ ನಿಮ್ಮ ಸೀಟ್ ಕಾಯ್ದಿರಿಸಿ. ಸೀಮಿತ ಸೀಟುಗಳು ಮಾತ್ರ ಲಭ್ಯ!"
            : "Reserve your spot instantly by paying the event fee below. Limited seats per special cohort."}
        </p>
      </div>

      {/* Featured Single-Event Spotlight */}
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
            <AnimatedBorderCard>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-9 items-center">
                {/* Left Poster & Date Visual */}
                <div className="lg:col-span-5 relative">
                  <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-[#1C3325] aspect-[4/3] lg:aspect-[4/4.2] shadow-xl border border-[#D48C46]/30">
                    <img
                      src={ev.resolvedImage}
                      alt={ev.title}
                      className="w-full h-full object-cover object-top transition-transform duration-700 hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0F2419]/90 via-[#0F2419]/20 to-transparent" />

                    {/* Top Floating Date & Status Pills */}
                    <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D48C46] text-white text-[11px] font-extrabold uppercase tracking-wider shadow-md">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{ev.eventDateLabel}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md text-white text-[10.5px] font-bold">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            isFull ? "bg-red-400" : "bg-emerald-400 animate-pulse"
                          }`}
                        />
                        {isFull ? "Sold Out" : `${spotsLeft} spots left`}
                      </span>
                    </div>

                    {/* Bottom Overlay Caption */}
                    <div className="absolute bottom-3 inset-x-3.5 text-white">
                      <p className="text-[11px] uppercase tracking-widest text-[#BEE8DC] font-bold">
                        {ev.duration}
                      </p>
                      <p className="text-[14px] font-extrabold drop-shadow-xs">
                        {isKn ? `ಮಾರ್ಗದರ್ಶಕರು: ${ev.instructorName}` : `Led live by ${ev.instructorName}`}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Right Event Narrative, Slots, Highlights & Quick Pay */}
                <div className="lg:col-span-7 space-y-4 sm:space-y-5">
                  {/* Eyebrow Badge & Age Limit Pill */}
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gradient-to-r from-[#1C3325] to-[#2D4A37] text-[#FEF3D6] text-[10.5px] sm:text-[11px] font-extrabold uppercase tracking-widest shadow-xs">
                      <Sparkles className="w-3.5 h-3.5 text-[#D48C46]" />
                      <span>{isKn ? ev.badgeKn || ev.badge : ev.badge}</span>
                    </div>
                    {ev.ageLimit && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F3EE] border border-[#2D4A37]/20 text-[#1C3325] text-[11px] font-extrabold">
                        <Users className="w-3.5 h-3.5 text-[#2D4A37]" />
                        <span>
                          {isKn ? `ವಯೋಮಿತಿ: ${ev.ageLimit}` : `Age Limit: ${ev.ageLimit}`}
                        </span>
                      </span>
                    )}
                  </div>

                  {/* Title & Date */}
                  <div className="space-y-1">
                    <h3 className="font-sans text-2xl sm:text-3xl lg:text-4xl font-black text-[#1C3325] tracking-tight leading-tight">
                      {isKn && ev.titleKn ? ev.titleKn : ev.title}{" "}
                      <span className="text-[#C26D38]">· {ev.eventDateLabel}</span>
                    </h3>
                    {isKn ? (
                      <p className="text-[13px] font-semibold text-[#52796F]">
                        {ev.title} · Starting {ev.eventDateLabel}
                      </p>
                    ) : (
                      ev.titleKn && (
                        <p className="text-[14px] font-bold text-[#52796F]">{ev.titleKn}</p>
                      )
                    )}
                  </div>

                  {/* Description */}
                  <p className="text-[13.5px] sm:text-[15px] text-[#424843] leading-relaxed">
                    {isKn && ev.descriptionKn ? ev.descriptionKn : ev.description}
                  </p>

                  {/* Available Timing Slots */}
                  {slots.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#5B635E] flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#C26D38]" />
                        <span>{isKn ? "ಲಭ್ಯವಿರುವ ಬ್ಯಾಚ್ ಸಮಯಗಳು (IST)" : "Available Batch Timings (IST)"}</span>
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {slots.map((slot) => (
                          <span
                            key={slot}
                            className="px-3 py-1 rounded-xl bg-white border border-[#2D4A37]/15 text-[#1C3325] text-[12px] font-bold shadow-2xs"
                          >
                            {slot}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Highlights */}
                  {ev.highlights && ev.highlights.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[12.5px] text-[#1C3325]">
                      {ev.highlights.slice(0, 4).map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-2 p-2.5 rounded-xl bg-white/90 border border-[#2D4A37]/10"
                        >
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#BEE8DC] text-[#1C3325] shrink-0 mt-0.5">
                            <Check className="w-3 h-3" />
                          </span>
                          <span className="font-semibold leading-snug">{item}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Price & Instant Register CTA Bar (Zoom Live) */}
                  <div className="pt-2 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-[#1C3325] text-white shadow-lg border border-[#D48C46]/30">
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 text-[10.5px] font-extrabold uppercase tracking-wider text-[#BEE8DC]">
                            <Video className="w-3.5 h-3.5 text-[#D48C46]" />
                            <span>{ev.accessLabel || "Zoom Live"}</span>
                          </span>
                          {savings > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-[#D48C46] text-white text-[10px] font-extrabold">
                              Save ₹{savings}
                            </span>
                          )}
                        </div>
                        <div className="flex items-baseline gap-2">
                          <span className="font-sans text-3xl sm:text-4xl font-black text-white tabular-nums leading-none">
                            ₹{ev.price}
                          </span>
                          {ev.originalPrice > ev.price && (
                            <span className="text-sm text-white/55 line-through tabular-nums">
                              ₹{ev.originalPrice}
                            </span>
                          )}
                          <span className="text-[12px] text-[#FFDBC9] font-semibold">
                            / {ev.accessLabel || "Zoom Live"}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={isFull}
                        onClick={() => setSelectedEvent(ev)}
                        className="px-6 py-3.5 rounded-full bg-gradient-to-r from-[#D48C46] via-[#C26D38] to-[#D48C46] bg-[length:200%_auto] hover:bg-right text-white font-extrabold text-[14px] sm:text-[15px] shadow-md hover:shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed group shrink-0"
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

                    {/* Alternate Platform Membership Options (YouTube / Instagram) */}
                    {Array.isArray(ev.altAccessOptions) && ev.altAccessOptions.length > 0 && (
                      <div className="rounded-2xl bg-[#F6F3ED] border border-[#2D4A37]/12 p-3.5 space-y-2">
                        <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#5B635E]">
                          {isKn
                            ? "ಇತರ ಸೇರ್ಪಡೆ ಆಯ್ಕೆಗಳು (ಸದಸ್ಯತ್ವ)"
                            : "Also Available via Platform Memberships"}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {ev.altAccessOptions.map((opt, idx) => {
                            const isYt = opt.platform === "youtube";
                            const isIg = opt.platform === "instagram";
                            const Tag = opt.url ? "a" : "div";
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
                                className="flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl bg-white border border-[#2D4A37]/12 hover:border-[#2D4A37]/30 transition-all shadow-2xs group"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span
                                    className={`flex h-8 w-8 items-center justify-center rounded-lg shrink-0 ${
                                      isYt
                                        ? "bg-[#FF0000]/10 text-[#CC0000]"
                                        : isIg
                                          ? "bg-[#E1306C]/10 text-[#C13584]"
                                          : "bg-[#EDE8DE] text-[#1C3325]"
                                    }`}
                                  >
                                    {isYt ? (
                                      <FaYoutube className="w-4 h-4" />
                                    ) : isIg ? (
                                      <FaInstagram className="w-4 h-4" />
                                    ) : (
                                      <Sparkles className="w-4 h-4" />
                                    )}
                                  </span>
                                  <div className="min-w-0">
                                    <span className="text-[12.5px] font-bold text-[#1C3325] block truncate">
                                      {opt.label}
                                    </span>
                                    {opt.note && (
                                      <span className="text-[10.5px] text-[#5B635E] block truncate">
                                        {opt.note}
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                  <span className="font-sans text-[15px] font-black text-[#1C3325] tabular-nums">
                                    ₹{opt.price}
                                  </span>
                                  {opt.url && (
                                    <ExternalLink className="w-3.5 h-3.5 text-[#5B635E] group-hover:text-[#1C3325]" />
                                  )}
                                </div>
                              </Tag>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </AnimatedBorderCard>
          );
        })()
      ) : (
        /* Multi-Event Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {specialEvents.map((ev) => {
            const spotsLeft =
              ev.spotsAvailable ?? Math.max(0, (ev.capacity || 50) - (ev.enrolledCount || 0));
            const isFull = ev.isFull || spotsLeft <= 0 || ev.status === "full";
            return (
              <div
                key={ev._id || ev.slug}
                className="flex flex-col justify-between rounded-3xl bg-[#FDFBF7] border border-[#D48C46]/30 shadow-md hover:shadow-xl transition-all overflow-hidden"
              >
                <div>
                  <div className="relative h-52 w-full bg-[#1C3325] overflow-hidden">
                    <img
                      src={ev.resolvedImage}
                      alt={ev.title}
                      className="w-full h-full object-cover object-top transition-transform duration-700 hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0F2419]/80 via-transparent to-transparent" />
                    <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D48C46] text-white text-[10.5px] font-extrabold uppercase tracking-wider shadow-xs">
                        <Calendar className="w-3 h-3" />
                        <span>{ev.eventDateLabel}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/70 text-white text-[10.5px] font-bold">
                        <Users className="w-3 h-3 text-[#BEE8DC]" />
                        <span>{isFull ? "Full" : `${spotsLeft} left`}</span>
                      </span>
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-block text-[10.5px] font-extrabold uppercase tracking-wider text-[#C26D38]">
                        ✦ {isKn ? ev.badgeKn || ev.badge : ev.badge}
                      </span>
                      {ev.ageLimit && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#E8F3EE] text-[#1C3325] text-[10px] font-extrabold">
                          Age: {ev.ageLimit}
                        </span>
                      )}
                    </div>
                    <h3 className="font-sans text-xl sm:text-2xl font-extrabold text-[#1C3325] leading-snug">
                      {isKn && ev.titleKn ? ev.titleKn : ev.title} · {ev.eventDateLabel}
                    </h3>
                    <p className="text-[13px] text-[#5B635E] leading-relaxed line-clamp-3">
                      {isKn && ev.descriptionKn ? ev.descriptionKn : ev.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {(ev.slots?.length ? ev.slots : [ev.timingSlot]).map((slot) => (
                        <span
                          key={slot}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F6F3ED] text-[#1C3325] text-[11.5px] font-semibold"
                        >
                          <Clock className="w-3 h-3 text-[#C26D38]" />
                          {slot}
                        </span>
                      ))}
                    </div>

                    {Array.isArray(ev.altAccessOptions) && ev.altAccessOptions.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {ev.altAccessOptions.map((opt, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#2D4A37]/15 text-[11px] font-bold text-[#1C3325]"
                          >
                            <span>{opt.label}:</span>
                            <span className="text-[#C26D38]">₹{opt.price}</span>
                          </span>
                        ))}
                      </div>
                    )}

                    {ev.highlights?.length > 0 && (
                      <ul className="space-y-1.5 pt-1 text-[12px] text-[#424843]">
                        {ev.highlights.slice(0, 3).map((h, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <Check className="w-3.5 h-3.5 text-[#2D4A37] shrink-0 mt-0.5" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-3 border-t border-[#2D4A37]/10 flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#5B635E] block">
                      {ev.accessLabel || (isKn ? "ನೋಂದಣಿ ಶುಲ್ಕ" : "Zoom Live Fee")}
                    </span>
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-sans text-2xl font-black text-[#1C3325] tabular-nums">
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
                    onClick={() => setSelectedEvent(ev)}
                    className="px-5 py-3 rounded-full bg-[#1C3325] hover:bg-[#2D4A37] text-white font-bold text-[13px] shadow-md transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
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
                    {!isFull && <ArrowRight className="w-4 h-4" />}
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
        isOpen={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
      />
    </section>
  );
};

