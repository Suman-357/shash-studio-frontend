import React, { useMemo } from "react";
import { FaWhatsapp } from "react-icons/fa6";
import { useSiteSettingsQuery, useSpecialEventsQuery } from "../../hooks/useWorkshopsQuery";

export const AnnouncementBar = () => {
  const { data: settings } = useSiteSettingsQuery();
  const { data: specialEvents = [] } = useSpecialEventsQuery();

  const tickerItems = useMemo(() => {
    const items = [];

    if (settings?.autoIncludeSpecialEvents && Array.isArray(specialEvents) && specialEvents.length > 0) {
      specialEvents.forEach((ev) => {
        const parts = [`NEW SPECIAL BATCH: ${ev.title}`];
        if (typeof ev.price === "number" && ev.price > 0) {
          parts.push(`₹${ev.price.toLocaleString("en-IN")}`);
        }
        if (typeof ev.monthlyPrice === "number" && ev.monthlyPrice > 0) {
          parts.push(`₹${ev.monthlyPrice}/month`);
        }
        if (ev.startDate) {
          const parsed = new Date(ev.startDate);
          const formattedDate = Number.isNaN(parsed.getTime())
            ? ev.startDate
            : parsed.toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric"
              });
          parts.push(`Starts ${formattedDate}`);
        } else if (ev.timingSlot) {
          parts.push(ev.timingSlot);
        }
        items.push({
          text: parts.join(" · "),
          href: "/#special-events",
          highlight: true
        });
      });
    }

    const customAnnouncements = Array.isArray(settings?.announcements)
      ? settings.announcements.filter((line) => typeof line === "string" && line.trim())
      : [];

    customAnnouncements.forEach((line) => {
      items.push({
        text: line.trim(),
        href: null,
        highlight: false
      });
    });

    if (items.length === 0) {
      items.push({
        text: `Welcome to ${settings?.studioName || "SHASH Studios"} · Live Online Batches on Zoom`,
        href: null,
        highlight: false
      });
    }

    return items;
  }, [settings, specialEvents]);

  const waNumber = String(settings?.whatsappNumber || "917676405895").replace(/[^\d]/g, "");

  return (
    <div className="relative bg-[#EDE8DE]/95 backdrop-blur-md border-b border-[#2D4A37]/10 overflow-hidden h-9 flex items-center px-4">
      {/* Subtle edge fades */}
      <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-10 bg-gradient-to-r from-[#EDE8DE] to-transparent z-10" />
      <div className="pointer-events-none absolute right-32 sm:right-40 top-0 bottom-0 w-12 bg-gradient-to-l from-[#EDE8DE] to-transparent z-10" />

      {/* Infinite Scrolling Marquee Track */}
      <div className="flex-1 overflow-hidden">
        <div className="animate-marquee items-center gap-8 py-0.5 text-[#1C3325] text-[12px] font-medium tracking-wide whitespace-nowrap">
          {/* First loop sequence */}
          {tickerItems.map((item, idx) => (
            <span key={`first-${idx}`} className="inline-flex items-center gap-3">
              {item.href ? (
                <a
                  href={item.href}
                  className="font-bold text-[#9E4E20] hover:underline cursor-pointer"
                >
                  {item.text}
                </a>
              ) : (
                <span>{item.text}</span>
              )}
              <span className="text-[#D48C46] opacity-75">✦</span>
            </span>
          ))}
          {/* Second duplicate sequence for seamless infinite loop */}
          {tickerItems.map((item, idx) => (
            <span key={`second-${idx}`} className="inline-flex items-center gap-3">
              {item.href ? (
                <a
                  href={item.href}
                  className="font-bold text-[#9E4E20] hover:underline cursor-pointer"
                >
                  {item.text}
                </a>
              ) : (
                <span>{item.text}</span>
              )}
              <span className="text-[#D48C46] opacity-75">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* Fixed WhatsApp Action Pill on the right */}
      <div className="relative z-20 pl-3 bg-[#EDE8DE]/95 shrink-0 flex items-center h-full">
        <a
          href={`https://wa.me/${waNumber}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 text-[#1C3325] hover:bg-[#1C3325] hover:text-white transition-all shadow-xs text-[11px] font-semibold border border-[#2D4A37]/10"
        >
          <FaWhatsapp className="w-3.5 h-3.5 text-[#25D366]" />
          <span className="hidden sm:inline">WhatsApp Support</span>
          <span className="sm:hidden">Help</span>
        </a>
      </div>
    </div>
  );
};

