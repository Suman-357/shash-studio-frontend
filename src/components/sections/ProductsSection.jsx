import React, { useState } from "react";
import { useLanguage } from "../../context/LanguageContext";
import { useProductsQuery } from "../../hooks/useWorkshopsQuery";
import { Check, ArrowRight, Leaf, Star } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { CardSpotlight } from "../ui/CardSpotlight";

export const ProductsSection = ({ onBuyProduct }) => {
  const { lang, t } = useLanguage();
  const isKn = lang === "kn";
  const { data: products = [] } = useProductsQuery();
  const [selectedColors, setSelectedColors] = useState({});

  const mats = products.filter((p) => p.category === "mats" || !p.category).slice(0, 4);

  return (
    <section id="yoga-mats" className="w-full py-8 sm:py-12 bg-[#FCF9F3] relative overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute top-1/4 -right-24 w-80 h-80 rounded-full bg-[#D48C46]/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 -left-20 w-72 h-72 rounded-full bg-[#BEE8DC]/20 blur-3xl pointer-events-none" />

      <div className="max-w-[1280px] mx-auto px-4 md:px-8 space-y-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EDE8DE] border border-[#2D4A37]/10 shadow-xs">
            <Leaf className="w-3.5 h-3.5 text-[#2D4A37]" />
            <span className="text-[11.5px] font-bold text-[#1C3325] uppercase tracking-[0.18em]">
              {isKn ? "ಪಾರಂಪರಿಕ ಯೋಗ ಪರಿಕರಗಳು" : "Sacred Studio Equipment"}
            </span>
          </div>

          <h2 className="font-sans text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#1C3325] tracking-tight">
            {isKn ? "ಮೈಸೂರು ಯೋಗ ಚಾಪೆಗಳು" : "Handcrafted Studio Yoga Mats"}
          </h2>

          <p className="text-[14px] sm:text-[15px] text-[#5B635E] leading-relaxed">
            {isKn
              ? "ನೈಸರ್ಗಿಕ ಸಾವಯವ ಸಾಮಗ್ರಿಗಳು, ಆಸನ ಭಂಗಿಯ ನಿಖರತೆ ಮತ್ತು ಜಾರದ ಹಿಡಿತಕ್ಕಾಗಿ ವಿನ್ಯಾಸಗೊಳಿಸಲಾದ ವಿಶೇಷ ಚಾಪೆಗಳು. ಭಾರತದಾದ್ಯಂತ ಉಚಿತ ಹೋಮ್ ಡೆಲಿವರಿ."
              : "Consciously crafted with organic handloom fibers and eco tree rubber for grounding stability, joint comfort, and authentic daily sadhana. Delivered free across India."}
          </p>
        </div>

        {/* 2-Column Product Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {mats.map((mat) => {
            const matKey = mat._id || mat.id || mat.slug;
            const colors = Array.isArray(mat.colors) ? mat.colors : [];
            const activeColor =
              selectedColors[matKey] ||
              (colors.length > 0 ? colors.find((c) => c.inStock !== false) || colors[0] : null);
            const cardImage = (activeColor && activeColor.image) || mat.image;
            const savings = (mat.originalPrice || mat.price) - mat.price;
            return (
              <CardSpotlight
                key={matKey}
                className="flex flex-col justify-between p-6 sm:p-7 bg-[#FDFBF7] border border-[#2D4A37]/15 rounded-3xl shadow-sm hover:shadow-lg transition-all duration-300"
              >
                <div className="space-y-4">
                  {/* Product Image Frame */}
                  <div className="relative h-60 sm:h-72 w-full rounded-2xl overflow-hidden bg-neutral-100 shadow-inner group">
                    <img
                      src={cardImage}
                      alt={activeColor?.name ? `${mat.title} - ${activeColor.name}` : mat.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />

                    {/* Top Badges */}
                    <div className="absolute top-3 inset-x-3 flex items-center justify-between pointer-events-none z-10">
                      <span className={`px-3 py-1 rounded-full text-white text-[11px] font-bold shadow-sm ${mat.badgeColor || "bg-[#1C3325]"}`}>
                        ✦ {isKn ? (mat.badgeKn || mat.badge) : mat.badge}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md text-[#0E6848] text-[10.5px] font-bold shadow-xs flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0E6848]" />
                        In Stock • Ships in 24h
                      </span>
                    </div>

                    {/* Rating Pill */}
                    <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[11.5px] font-semibold flex items-center gap-1.5 shadow-sm">
                      <Star className="w-3.5 h-3.5 text-[#FBBF24] fill-current" />
                      <span>{mat.rating || "4.9"}</span>
                      <span className="text-white/70 text-[10.5px]">({mat.reviewsCount || 48} verified reviews)</span>
                    </div>
                  </div>

                  {/* Title & Tagline */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-[#C26D38] tracking-wider uppercase">
                        {mat.badge || "Handloom"}
                      </span>
                      <span className="text-[11px] font-bold text-[#0E6848] bg-[#E3F5EE] px-2 py-0.5 rounded-full">
                        Free All-India Delivery
                      </span>
                    </div>
                    <h3 className="font-sans text-2xl font-bold text-[#1C3325] leading-snug">
                      {isKn ? (mat.titleKn || mat.title) : mat.title}
                    </h3>
                    <p className="text-[12.5px] text-[#5B635E] font-medium">
                      {isKn ? (mat.subtitleKn || mat.subtitle) : mat.subtitle}
                    </p>
                  </div>

                  {/* Narrative Description */}
                  <p className="text-[13px] text-[#5B635E] leading-relaxed">
                    {isKn ? (mat.descriptionKn || mat.description) : mat.description}
                  </p>

                  {/* Interactive Color Swatches */}
                  {colors.length > 0 && (
                    <div className="p-3 rounded-2xl bg-[#F6F4ED] border border-[#2D4A37]/10 space-y-2">
                      <div className="flex items-center justify-between text-[11.5px]">
                        <span className="font-semibold text-[#5B635E]">
                          {isKn ? "ಬಣ್ಣ ಆಯ್ಕೆಮಾಡಿ:" : "Choose Color:"}{" "}
                          <strong className="text-[#1C3325]">{activeColor?.name}</strong>
                        </span>
                        <span className="text-[10.5px] text-[#5B635E]">
                          {colors.length} {colors.length === 1 ? "color" : "colors"}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        {colors.map((col, idx) => {
                          const isSelected = activeColor?.name === col.name;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setSelectedColors((prev) => ({ ...prev, [matKey]: col }))}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold transition-all cursor-pointer ${
                                isSelected
                                  ? "border-[#1C3325] bg-[#1C3325] text-white shadow-xs"
                                  : "border-[#2D4A37]/20 bg-white text-[#1C3325] hover:border-[#1C3325]"
                              } ${col.inStock === false ? "opacity-45 line-through" : ""}`}
                            >
                              <span
                                className="w-3 h-3 rounded-full border border-white/60 shrink-0"
                                style={{ backgroundColor: col.hex || "#1C3325" }}
                              />
                              <span>{col.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Specs Quick Pills */}
                  {Array.isArray(mat.specs) && mat.specs.length > 0 && (
                    <div className="grid grid-cols-2 gap-2 pt-1 text-[11.5px]">
                      {mat.specs.map((spec, i) => (
                        <div key={i} className="p-2 rounded-xl bg-[#F6F4ED] border border-[#2D4A37]/10 flex flex-col">
                          <span className="text-[#8E9991] font-medium text-[10px] uppercase">{spec.label}</span>
                          <span className="font-bold text-[#1C3325] truncate">{spec.value}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Key Feature Bullets */}
                  {Array.isArray(mat.highlights) && mat.highlights.length > 0 && (
                    <ul className="space-y-1.5 pt-1 text-[12.5px] text-[#3D4740]">
                      {mat.highlights.slice(0, 3).map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#BEE8DC] text-[#1C3325]">
                            <Check className="w-2.5 h-2.5" />
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Bottom Pricing & CTA */}
                <div className="pt-5 mt-5 border-t border-[#2D4A37]/10 space-y-3">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-[11px] text-[#5B635E] block">Sanctuary Price</span>
                      <div className="flex items-baseline gap-2">
                        <span className="font-sans text-3xl font-extrabold text-[#1C3325] tabular-nums tracking-tight">
                          ₹{mat.price}
                        </span>
                        {mat.originalPrice > mat.price && (
                          <span className="text-[13px] text-[#5B635E] line-through font-sans tabular-nums">
                            ₹{mat.originalPrice}
                          </span>
                        )}
                        {savings > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-[#FEF3D6] text-[#945B09] text-[11px] font-bold">
                            Save ₹{savings}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-[11px] text-[#0E6848] font-bold flex items-center justify-end gap-1"><Check className="w-3 h-3" /> Free Cotton Strap</span>
                      <span className="text-[11px] text-[#5B635E]">Includes carry sling</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        onBuyProduct &&
                        onBuyProduct(
                          activeColor
                            ? { ...mat, selectedColor: activeColor, image: cardImage }
                            : mat
                        )
                      }
                      className="py-3.5 px-6 rounded-full bg-[#1C3325] text-white font-bold text-[14px] shadow-md hover:bg-[#2D4A37] transition-all flex items-center justify-center gap-2 cursor-pointer group"
                    >
                      <span>{isKn ? "ಈಗಲೇ ಖರೀದಿಸಿ" : "Buy Mat Now"}</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </button>

                    <a
                      href={`https://wa.me/917676405895?text=Namaskara%20Shashirekha%2C%20I%20would%20like%20to%20order%20the%20${encodeURIComponent(mat.title)}%20(₹${mat.price})%20with%20free%20home%20delivery.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-3 px-4 rounded-full border border-[#2D4A37]/20 bg-white text-[#1C3325] hover:bg-[#EDE8DE] font-semibold text-[13px] flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <FaWhatsapp className="w-4 h-4 text-[#25D366]" />
                      <span>Order on WhatsApp</span>
                    </a>
                  </div>
                </div>
              </CardSpotlight>
            );
          })}
        </div>
      </div>
    </section>
  );
};
