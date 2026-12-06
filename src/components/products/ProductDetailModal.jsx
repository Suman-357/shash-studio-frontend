import React, { useEffect, useState } from "react";
import { useLanguage } from "../../context/LanguageContext";
import { Check, ArrowRight, X, Truck, Leaf, Gift, Star } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";

export const ProductDetailModal = ({ product, isOpen, onClose, onBuyNow }) => {
  const { lang } = useLanguage();
  const isKn = lang === "kn";
  const [selectedColor, setSelectedColor] = useState(null);
  const [manualImage, setManualImage] = useState(null);

  useEffect(() => {
    if (isOpen && product) {
      setManualImage(null);
      const colors = Array.isArray(product.colors) ? product.colors : [];
      if (product.selectedColor) {
        setSelectedColor(product.selectedColor);
      } else if (colors.length > 0) {
        setSelectedColor(colors.find((c) => c.inStock !== false) || colors[0]);
      } else {
        setSelectedColor(null);
      }
    }
  }, [isOpen, product]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!isOpen || !product) return null;

  const colors = Array.isArray(product.colors) ? product.colors : [];
  const activeColor = selectedColor || (colors.length > 0 ? colors[0] : null);
  const gallery = Array.isArray(product.gallery) ? product.gallery : [];
  const displayImage = manualImage || (activeColor && activeColor.image) || product.image;
  const isColorOutOfStock = activeColor ? activeColor.inStock === false : false;
  const isAvailable = product.inStock !== false && !isColorOutOfStock;

  const savings = product.originalPrice - product.price;
  const discountPercent = product.originalPrice > 0 ? Math.round((savings / product.originalPrice) * 100) : 0;

  const colorSuffix = activeColor?.name ? ` (${activeColor.name} color)` : "";
  const whatsappMessage = `Namaskara Shashirekha, I am inquiring about the ${product.title}${colorSuffix} (₹${product.price}). Please share availability and delivery timeline!`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-neutral-900/65 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-[#FDFBF7] rounded-[2rem] border border-[#2D4A37]/15 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header / Dismiss Bar */}
        <div className="flex items-center justify-between border-b border-[#2D4A37]/10 px-6 py-3.5 bg-white/90 backdrop-blur-md shrink-0">
          <div className="flex items-center gap-2 text-[12px] text-[#5B635E]">
            <span className="font-bold text-[#1C3325]">SHASH Studios</span>
            <span>•</span>
            <span className="text-[#C26D38] font-semibold">{product.tag}</span>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-[#2D4A37]/15 flex items-center justify-center text-[#1C3325] hover:bg-[#EDE8DE] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body: Left column is STICKY; only the right column scrolls */}
        <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
          {/* Left: Sticky Product Media & Guarantees (Anchored) */}
          <div className="w-full md:w-[46%] lg:w-[48%] p-5 sm:p-7 shrink-0 flex flex-col justify-start space-y-4 bg-[#F8F6F0]/60 border-b md:border-b-0 md:border-r border-[#2D4A37]/10 overflow-y-auto md:overflow-y-visible">
            <div className="relative aspect-4/3 sm:aspect-square w-full rounded-2xl overflow-hidden bg-neutral-100 border border-[#2D4A37]/10 shadow-sm">
              <img
                src={displayImage}
                alt={activeColor?.name ? `${product.title} - ${activeColor.name}` : product.title}
                className="w-full h-full object-cover transition-all duration-300"
              />
              {activeColor?.name && (
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-xs text-[#1C3325] text-[11px] font-bold shadow-xs flex items-center gap-1.5 border border-[#2D4A37]/15">
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-black/20"
                    style={{ backgroundColor: activeColor.hex || "#1C3325" }}
                  />
                  <span>{activeColor.name}</span>
                </span>
              )}
              <span className={`absolute top-3 left-3 px-3 py-1 rounded-full text-white text-[11px] font-bold shadow-sm ${product.badgeColor}`}>
                ✦ {isKn ? product.badgeKn : product.badge}
              </span>
              <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-black/60 text-white text-[11px] font-semibold backdrop-blur-xs flex items-center gap-1">
                <Star className="w-3 h-3 text-[#FBBF24] fill-current" />
                <span>{product.rating}</span>
                <span className="text-white/70">({product.reviewsCount} reviews)</span>
              </span>
            </div>

            {/* Real Product Gallery Thumbnails (Flipkart / Myntra Style) */}
            {gallery.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
                {gallery.map((gItem, idx) => {
                  const isActiveThumb = displayImage === gItem.src;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setManualImage(gItem.src)}
                      className={`relative w-16 h-16 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                        isActiveThumb
                          ? "border-[#1C3325] shadow-sm scale-105"
                          : "border-transparent opacity-75 hover:opacity-100"
                      }`}
                      title={gItem.label}
                    >
                      <img
                        src={gItem.src}
                        alt={gItem.label || `Photo ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}

            {/* Guarantees Box */}
            <div className="p-3.5 rounded-2xl bg-white border border-[#2D4A37]/10 space-y-2 text-[12px] text-[#1C3325] shadow-2xs">
              <div className="flex items-center gap-2 font-medium">
                <Truck className="w-4 h-4 text-[#0E6848] shrink-0" />
                <span>Express All-India Shipping (2–4 Days Delivery)</span>
              </div>
              <div className="flex items-center gap-2 font-medium">
                <Leaf className="w-4 h-4 text-[#0E6848] shrink-0" />
                <span>100% Biodegradable &amp; Plastic-Free Sustainable Packing</span>
              </div>
              <div className="flex items-center gap-2 font-medium">
                <Gift className="w-4 h-4 text-[#0E6848] shrink-0" />
                <span>Free Traditional Cotton Carrying Sling Included</span>
              </div>
            </div>
          </div>

          {/* Right: Only This Content Scrolls! */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-5">
            {/* Title & Taglines */}
            <div className="space-y-1">
              <span className="text-[11px] font-bold text-[#C26D38] tracking-widest uppercase">
                SHASH Studios • Mysore Lineage
              </span>
              <h2 className="font-sans text-2xl sm:text-3xl font-extrabold text-[#1C3325] tracking-tight leading-snug">
                {isKn ? product.titleKn : product.title}
              </h2>
              <p className="text-[13px] text-[#5B635E] font-medium">
                {isKn ? product.subtitleKn : product.subtitle}
              </p>
            </div>

            {/* Price Block */}
            <div className="p-4 rounded-2xl bg-white border border-[#2D4A37]/10 shadow-xs flex items-baseline justify-between">
              <div>
                <span className="text-[11px] text-[#5B635E] block font-medium">Direct Shala Price</span>
                <div className="flex items-baseline gap-2.5">
                  <span className="font-sans text-3xl font-extrabold text-[#1C3325] tabular-nums tracking-tight">
                    ₹{product.price}
                  </span>
                  <span className="text-[14px] text-[#5B635E] line-through font-sans tabular-nums">
                    ₹{product.originalPrice}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#FEF3D6] text-[#945B09] text-[11px] font-bold">
                    {discountPercent}% OFF (Save ₹{savings})
                  </span>
                </div>
              </div>
              <span
                className={`text-[11.5px] font-bold px-2.5 py-1 rounded-full ${
                  isAvailable
                    ? "text-[#0E6848] bg-[#E3F5EE]"
                    : "text-[#B42318] bg-[#FEE8E7]"
                }`}
              >
                {isAvailable ? "In Stock" : "Out of Stock"}
              </span>
            </div>

            {/* Flipkart / Myntra / Amazon Style Color Variant Selector */}
            {colors.length > 0 && (
              <div className="p-4 rounded-2xl bg-white border border-[#2D4A37]/10 shadow-xs space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[13px]">
                    <span className="text-[#5B635E] font-medium">
                      {isKn ? "ಬಣ್ಣ (Color):" : "Color:"}
                    </span>
                    <span className="font-bold text-[#1C3325]">
                      {activeColor?.name}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-[#5B635E]">
                    {colors.filter((c) => c.inStock !== false).length} of {colors.length} available
                  </span>
                </div>

                <div className="flex items-center gap-2.5 flex-wrap">
                  {colors.map((col, idx) => {
                    const isSelected = activeColor?.name === col.name;
                    const outOfStock = col.inStock === false;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setSelectedColor(col);
                          setManualImage(null);
                        }}
                        title={outOfStock ? `${col.name} (Out of Stock)` : col.name}
                        className={`relative group flex items-center gap-2 rounded-xl border-2 p-1.5 pr-3 transition-all cursor-pointer ${
                          isSelected
                            ? "border-[#1C3325] bg-[#F6F4ED] shadow-xs"
                            : "border-[#2D4A37]/15 bg-white hover:border-[#2D4A37]/40"
                        } ${outOfStock ? "opacity-55" : ""}`}
                      >
                        {col.image ? (
                          <div className="relative w-9 h-9 rounded-lg overflow-hidden border border-black/10 shrink-0">
                            <img
                              src={col.image}
                              alt={col.name}
                              className="w-full h-full object-cover"
                            />
                            <span
                              className="absolute bottom-0.5 right-0.5 w-3 h-3 rounded-full border border-white shadow-xs"
                              style={{ backgroundColor: col.hex || "#1C3325" }}
                            />
                          </div>
                        ) : (
                          <span
                            className="relative w-7 h-7 rounded-full border border-black/20 flex items-center justify-center shrink-0 shadow-inner"
                            style={{ backgroundColor: col.hex || "#1C3325" }}
                          >
                            {isSelected && !outOfStock && (
                              <Check className="w-3.5 h-3.5 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]" />
                            )}
                            {outOfStock && (
                              <span className="w-7 h-[2px] bg-red-600 rotate-45 block" />
                            )}
                          </span>
                        )}
                        <div className="text-left">
                          <span className={`text-[12px] font-bold block leading-tight ${isSelected ? "text-[#1C3325]" : "text-[#3D4740]"}`}>
                            {col.name}
                          </span>
                          {outOfStock && (
                            <span className="text-[9.5px] font-bold text-[#B42318] uppercase">
                              Sold Out
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Narrative Description */}
            <div className="space-y-1">
              <p className="text-[12px] font-bold text-[#1C3325] uppercase tracking-wider">
                Product Overview
              </p>
              <p className="text-[13.5px] text-[#5B635E] leading-relaxed">
                {isKn ? product.descriptionKn : product.description}
              </p>
            </div>

            {/* Technical Specifications Grid */}
            <div className="space-y-1.5">
              <p className="text-[12px] font-bold text-[#1C3325] uppercase tracking-wider">
                Dimensions &amp; Material Specs
              </p>
              <div className="grid grid-cols-2 gap-2 text-[12px]">
                {product.specs.map((spec, i) => (
                  <div key={i} className="p-2.5 rounded-xl bg-white border border-[#2D4A37]/10">
                    <span className="text-[#8E9991] font-semibold text-[10px] uppercase block tracking-wider">
                      {spec.label}
                    </span>
                    <span className="font-bold text-[#1C3325] block mt-0.5 truncate">
                      {spec.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Highlights Checklist */}
            <div className="space-y-1.5">
              <p className="text-[12px] font-bold text-[#1C3325] uppercase tracking-wider">
                Key Features
              </p>
              <ul className="space-y-1.5 text-[12.5px] text-[#3D4740]">
                {product.highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#BEE8DC] text-[#1C3325]">
                      <Check className="w-2.5 h-2.5" />
                    </span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Purchase Action Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                disabled={!isAvailable}
                onClick={() => {
                  onClose();
                  onBuyNow(
                    activeColor
                      ? { ...product, selectedColor: activeColor, image: displayImage }
                      : product
                  );
                }}
                className="flex-1 py-3.5 px-6 rounded-full bg-[#1C3325] text-white font-bold text-[14px] shadow-md hover:bg-[#2D4A37] transition-all flex items-center justify-center gap-2 cursor-pointer group disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>
                  {!isAvailable
                    ? "Currently Out of Stock"
                    : isKn
                      ? "ಈಗಲೇ ಖರೀದಿಸಿ (Buy Now)"
                      : `Proceed to Buy (₹${product.price})`}
                </span>
                {isAvailable && <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
              </button>

              <a
                href={`https://wa.me/917676405895?text=${encodeURIComponent(whatsappMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="py-3 px-4 rounded-full border border-[#25D366] text-[#1E7E34] hover:bg-[#25D366]/10 font-bold text-[13px] flex items-center justify-center gap-1.5 transition-colors"
              >
                <FaWhatsapp className="w-4 h-4 text-[#25D366]" />
                <span>Order on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
