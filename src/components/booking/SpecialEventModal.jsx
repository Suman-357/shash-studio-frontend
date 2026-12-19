import React, { useState, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useLanguage } from "../../context/LanguageContext";
import { useRazorpay } from "../../hooks/useRazorpay";
import { submitSpecialEventRegistration } from "../../services/api";
import {
  X,
  Check,
  Calendar,
  Clock,
  Sparkles,
  Shield,
  Lock,
  ArrowRight,
  AlertCircle,
  Users,
  Loader2
} from "lucide-react";
import { FaWhatsapp, FaYoutube } from "react-icons/fa6";

export const SpecialEventModal = ({ event, initialTier = "standard", isOpen, onClose }) => {
  const { lang } = useLanguage();
  const isKn = lang === "kn";
  const queryClient = useQueryClient();
  const { pay: launchRazorpay, subscribe: launchRazorpaySubscription } = useRazorpay();
  const bodyRef = useRef(null);
  const submittingRef = useRef(false);

  const slots =
    event && Array.isArray(event.slots) && event.slots.length > 0
      ? event.slots
      : event?.timingSlot
        ? [event.timingSlot]
        : [];

  const [selectedSlot, setSelectedSlot] = useState(slots[0] || "");
  const [pricingTier, setPricingTier] = useState(initialTier);
  const [billingType, setBillingType] = useState("one_time");
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    languagePref: "both",
    healthNotes: "beginner",
    consentGiven: false
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    if (isOpen && event) {
      document.body.style.overflow = "hidden";
      const nextSlots =
        Array.isArray(event.slots) && event.slots.length > 0
          ? event.slots
          : event.timingSlot
            ? [event.timingSlot]
            : [];
      setSelectedSlot(nextSlots[0] || "");
      setPricingTier(
        initialTier === "youtube_member" && event.memberPrice > 0 ? "youtube_member" : "standard"
      );
      setBillingType(event.billingMode === "subscription" ? "subscription" : "one_time");
      setError(null);
      setSuccess(null);
      if (bodyRef.current) {
        bodyRef.current.scrollTo({ top: 0 });
      }
    } else {
      submittingRef.current = false;
      setIsSubmitting(false);
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen, event, initialTier]);

  if (!isOpen || !event) return null;

  const trimmedEmail = formData.email.trim();
  const isEmailValid = trimmedEmail === "" || /^\S+@\S+\.\S+$/.test(trimmedEmail);

  const isFormValid =
    formData.fullName.trim().length >= 2 &&
    formData.phone.replace(/\D/g, "").length >= 10 &&
    isEmailValid &&
    Boolean(formData.consentGiven);

  const handleField = (field, val) => {
    setFormData((prev) => ({ ...prev, [field]: val }));
  };

  const hasMonthlyInfo = typeof event.monthlyPrice === "number" && event.monthlyPrice > 0;
  const hasMemberPrice = typeof event.memberPrice === "number" && event.memberPrice > 0;
  const evBillingMode = event.billingMode || "one_time";
  const evSubCfg = event.subscriptionConfig || null;
  const hasSubscriptionOption = evBillingMode !== "one_time" && Number(evSubCfg?.price) > 0;
  const isSubscriptionSelected =
    hasSubscriptionOption && (evBillingMode === "subscription" || billingType === "subscription");
  const periodShort =
    evSubCfg?.period === "weekly"
      ? isKn
        ? "ವಾರ"
        : "wk"
      : evSubCfg?.period === "yearly"
        ? isKn
          ? "ವರ್ಷ"
          : "yr"
        : isKn
          ? "ತಿಂಗಳು"
          : "mo";
  const isMemberSelected = !isSubscriptionSelected && hasMemberPrice && pricingTier === "youtube_member";
  const activePrice = isSubscriptionSelected
    ? Number(evSubCfg.price)
    : isMemberSelected
      ? event.memberPrice
      : event.price;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isFormValid || submittingRef.current || isSubmitting) return;

    submittingRef.current = true;
    setIsSubmitting(true);
    setError(null);

    try {
      const eventIdentifier = event._id || event.slug;
      const regRes = await submitSpecialEventRegistration(eventIdentifier, {
        fullName: formData.fullName.trim(),
        whatsapp: formData.phone.replace(/\D/g, ""),
        email: formData.email.trim().toLowerCase(),
        slot: selectedSlot || event.timingSlot,
        pricingTier: isMemberSelected ? "youtube_member" : "standard",
        billingType: isSubscriptionSelected ? "subscription" : "one_time",
        languagePref: formData.languagePref,
        healthNotes: formData.healthNotes,
        consentGiven: formData.consentGiven
      });

      const bookingData = regRes?.data || regRes;
      if (!bookingData?.bookingId) {
        throw new Error(regRes?.message || "Could not initiate registration. Please try again.");
      }

      if (isSubscriptionSelected) {
        await launchRazorpaySubscription({
          type: "special_event",
          bookingId: bookingData.bookingId,
          customerName: formData.fullName.trim(),
          customerEmail: formData.email.trim().toLowerCase(),
          customerPhone: formData.phone.replace(/\D/g, ""),
          description: `${event.title} · Auto-Pay Subscription`,
          onSuccess: (verifiedData) => {
            submittingRef.current = false;
            setIsSubmitting(false);
            queryClient.invalidateQueries({ queryKey: ["special-events"] });
            setSuccess({
              ...bookingData,
              billingType: "subscription",
              subscriptionCode: verifiedData.subscriptionCode || "",
              razorpaySubscriptionId:
                verifiedData.razorpay_subscription_id || verifiedData.razorpaySubscriptionId || "",
              paymentStatus: "completed",
              razorpayPaymentId: verifiedData.razorpay_payment_id || verifiedData.paymentId,
              whatsappGroupLink: verifiedData.whatsappGroupLink || ""
            });
            if (bodyRef.current) {
              bodyRef.current.scrollTo({ top: 0, behavior: "smooth" });
            }
          },
          onFailure: (err) => {
            submittingRef.current = false;
            setIsSubmitting(false);
            if (err?.cancelled) {
              setError(
                isKn
                  ? "ಚಂದಾದಾರಿಕೆ ಪ್ರಕ್ರಿಯೆಯನ್ನು ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ. ನೀವು ಸಿದ್ಧವಾದಾಗ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಬಹುದು."
                  : "Subscription checkout was cancelled. You can retry whenever you're ready."
              );
            } else {
              setError(err?.message || "Subscription could not be completed. Please try again.");
            }
          }
        });
        return;
      }

      await launchRazorpay({
        type: "special_event",
        bookingId: bookingData.bookingId,
        customerName: formData.fullName.trim(),
        customerEmail: formData.email.trim().toLowerCase(),
        customerPhone: formData.phone.replace(/\D/g, ""),
        description: `${event.title} · ${event.eventDateLabel}`,
        onSuccess: (verifiedData) => {
          submittingRef.current = false;
          setIsSubmitting(false);
          queryClient.invalidateQueries({ queryKey: ["special-events"] });
          setSuccess({
            ...bookingData,
            paymentStatus: "completed",
            razorpayPaymentId: verifiedData.razorpay_payment_id || verifiedData.paymentId,
            razorpayOrderId: verifiedData.razorpay_order_id,
            whatsappGroupLink: verifiedData.whatsappGroupLink || ""
          });
          if (bodyRef.current) {
            bodyRef.current.scrollTo({ top: 0, behavior: "smooth" });
          }
        },
        onFailure: (err) => {
          submittingRef.current = false;
          setIsSubmitting(false);
          if (err?.cancelled) {
            setError(
              isKn
                ? "ಪಾವತಿಯನ್ನು ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ. ನೀವು ಸಿದ್ಧವಾದಾಗ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಬಹುದು."
                : "Payment was cancelled. You can retry whenever you're ready."
            );
          } else {
            setError(err?.message || "Payment could not be completed. Please try again.");
          }
        }
      });
    } catch (err) {
      submittingRef.current = false;
      setIsSubmitting(false);
      setError(err?.message || "Failed to initiate payment. Please check your details and try again.");
    }
  };

  const displayTitle = isKn && event.titleKn ? event.titleKn : event.title;
  const spotsLeft =
    event.spotsAvailable ?? Math.max(0, (event.capacity || 50) - (event.enrolledCount || 0));

  const waSuccessText = success
    ? `Namaskara Sushii, I have registered for the Special Batch: ${event.title} (${event.eventDateLabel}). Booking ID: ${success.bookingId}, Slot: ${success.slot}, Paid: ₹${success.amount}. Please add me to the WhatsApp batch group!`
    : "";

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden bg-black/65 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-6 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl bg-[#FCF9F3] rounded-2xl sm:rounded-3xl shadow-2xl border border-white/80 flex flex-col max-h-[94vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 bg-gradient-to-r from-[#1C3325] to-[#2D4A37] text-white shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#D48C46]/25 text-[#FEF3D6] shrink-0">
              <Sparkles className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#BEE8DC] block">
                {isKn ? "ವಿಶೇಷ ಬ್ಯಾಚ್ ನೋಂದಣಿ" : "Special Batch Registration"}
              </span>
              <h3 className="font-sans text-sm sm:text-base font-extrabold text-white truncate">
                {displayTitle} · {event.eventDateLabel}
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div ref={bodyRef} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {success ? (
            /* Confirmation State */
            <div className="text-center py-3 space-y-5">
              <div className="w-16 h-16 rounded-full bg-[#BEE8DC] text-[#1C3325] flex items-center justify-center mx-auto shadow-md">
                <Check className="w-8 h-8" />
              </div>

              <div className="space-y-1.5">
                <h4 className="font-sans text-2xl font-extrabold text-[#1C3325] tracking-tight">
                  {isKn ? "ನಿಮ್ಮ ಸೀಟ್ ದೃಢಪಟ್ಟಿದೆ!" : "Your Seat is Confirmed!"}
                </h4>
                <p className="text-[13.5px] text-[#5B635E] max-w-md mx-auto leading-relaxed">
                  {isKn
                    ? "ವಿಶೇಷ ಬ್ಯಾಚ್ ನೋಂದಣಿ ಯಶಸ್ವಿಯಾಗಿದೆ. ಜೂಮ್ ಲಿಂಕ್ ಮತ್ತು ಬ್ಯಾಚ್ ವಿವರಗಳನ್ನು ನಿಮ್ಮ ವಾಟ್ಸಾಪ್‌ಗೆ ಕಳುಹಿಸಲಾಗುತ್ತದೆ."
                    : "Thank you for registering! Your live Zoom link & special batch orientation details will be shared on WhatsApp."}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-[#2D4A37]/15 text-left space-y-2.5 text-[13px] shadow-xs">
                <div className="flex justify-between pb-2 border-b border-neutral-100">
                  <span className="text-[#5B635E]">{isKn ? "ಬುಕಿಂಗ್ ಐಡಿ:" : "Booking ID:"}</span>
                  <span className="font-mono font-bold text-[#1C3325]">{success.bookingId}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#5B635E] shrink-0">{isKn ? "ವಿಶೇಷ ಬ್ಯಾಚ್:" : "Special Event:"}</span>
                  <span className="font-semibold text-[#1C3325] text-right">
                    {event.title} · {event.eventDateLabel}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#5B635E] shrink-0">{isKn ? "ಬ್ಯಾಚ್ ಸಮಯ:" : "Timing Slot:"}</span>
                  <span className="font-medium text-[#1C3325] text-right">{success.slot}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5B635E]">WhatsApp:</span>
                  <span className="text-[#1C3325]">+91 {success.whatsapp}</span>
                </div>
                {success.subscriptionCode && (
                  <div className="flex justify-between">
                    <span className="text-[#5B635E]">Subscription ID:</span>
                    <span className="font-mono font-bold text-[#1C3325]">{success.subscriptionCode}</span>
                  </div>
                )}
                {success.razorpayPaymentId && (
                  <div className="flex justify-between">
                    <span className="text-[#5B635E]">Payment Ref:</span>
                    <span className="font-mono text-[11.5px] text-[#52796F]">{success.razorpayPaymentId}</span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-neutral-100 font-bold text-[14px]">
                  <span>{isKn ? "ಪಾವತಿಸಿದ ಮೊತ್ತ:" : "Total Paid:"}</span>
                  <span className="text-[#1C3325]">₹{success.amount}</span>
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                <a
                  href={
                    success.whatsappGroupLink ||
                    `https://wa.me/917676405895?text=${encodeURIComponent(waSuccessText)}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 rounded-full bg-[#25D366] text-white font-bold flex items-center justify-center gap-2 shadow-md hover:bg-green-600 transition-colors"
                >
                  <FaWhatsapp className="w-5 h-5" />
                  <span>{isKn ? "ವಾಟ್ಸಾಪ್ ಬ್ಯಾಚ್ ಗ್ರೂಪ್ ಸೇರಿ" : "Join WhatsApp Batch Group"}</span>
                </a>
                {success.whatsappGroupLink && (
                  <p className="text-[11.5px] text-[#52796F] font-medium">
                    {isKn
                      ? "ಗಮನಿಸಿ: ಗುಂಪಿನ ಪ್ರವೇಶಕ್ಕೆ ಅಡ್ಮಿನ್ ಅನುಮೋದನೆ ಇದೆ — ನಿಮ್ಮ ನೋಂದಾಯಿತ ವಾಟ್ಸಾಪ್ ಸಂಖ್ಯೆಯ ಮೂಲಕ ಶೀಘ್ರದಲ್ಲೇ ಅನುಮೋದಿಸಲಾಗುತ್ತದೆ."
                      : "Note: Admin approval is enabled for this group — your join request will be approved shortly using your registered WhatsApp number."}
                  </p>
                )}
                <button
                  onClick={onClose}
                  type="button"
                  className="w-full py-3 rounded-full bg-[#EDE8DE] text-[#1C3325] font-semibold text-[13px] hover:bg-[#DCDAD4] transition-colors cursor-pointer"
                >
                  {isKn ? "ಮುಖ್ಯ ಪುಟಕ್ಕೆ ಮರಳಿ" : "Close & Return"}
                </button>
              </div>
            </div>
          ) : (
            /* Fast 1-Step Registration Form */
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Event Summary Banner */}
              <div className="p-4 rounded-2xl bg-white border border-[#2D4A37]/15 shadow-xs space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FEF3D6] text-[#9E4E20] text-[10.5px] font-extrabold uppercase tracking-wider">
                        <Calendar className="w-3 h-3" />
                        <span>{event.eventDateLabel}</span>
                      </div>
                      {event.ageLimit && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#E8F3EE] text-[#1C3325] text-[10px] font-extrabold">
                          {isKn ? `ವಯೋಮಿತಿ: ${event.ageLimit}` : `Age: ${event.ageLimit}`}
                        </span>
                      )}
                    </div>
                    <h4 className="font-sans text-[16px] font-extrabold text-[#1C3325] leading-snug">
                      {displayTitle}
                    </h4>
                    <p className="text-[11.5px] text-[#52796F] font-medium">
                      {event.duration} · {spotsLeft} {isKn ? "ಸೀಟುಗಳು ಲಭ್ಯ" : "seats left"}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="font-sans text-2xl font-black text-[#1C3325] tabular-nums block leading-none">
                      ₹{activePrice}
                      {isSubscriptionSelected && (
                        <span className="text-[12px] font-bold text-[#52796F]">/{periodShort}</span>
                      )}
                    </span>
                    {!isMemberSelected && !isSubscriptionSelected && event.originalPrice > event.price && (
                      <span className="text-[11.5px] text-[#5B635E] line-through tabular-nums">
                        ₹{event.originalPrice}
                      </span>
                    )}
                    <span className="block text-[10px] text-[#52796F] font-bold mt-0.5">
                      {isSubscriptionSelected
                        ? isKn
                          ? evSubCfg?.labelKn || "ಮಾಸಿಕ ಆಟೋ-ಪೇ"
                          : evSubCfg?.label || "Monthly Auto-Pay"
                        : hasMonthlyInfo
                          ? `One-Time (Just ₹${event.monthlyPrice}/mo)`
                          : isMemberSelected
                            ? event.memberPriceLabel || "YouTube Members"
                            : event.accessLabel || "Live Zoom Classes"}
                    </span>
                  </div>
                </div>

                {/* Billing Mode Selector (One-Time vs Recurring Auto-Pay Subscription) */}
                {hasSubscriptionOption && evBillingMode === "both" && (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setBillingType("one_time")}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        !isSubscriptionSelected
                          ? "bg-[#1C3325] text-white border-[#1C3325] shadow-xs"
                          : "bg-[#FAF8F5] text-[#1C3325] border-[#2D4A37]/15 hover:border-[#1C3325]/40"
                      }`}
                    >
                      <span className="text-[10.5px] font-bold block opacity-85">
                        {isKn ? "ಒಂದು ಬಾರಿ ಪಾವತಿ" : "One-Time Full Payment"}
                      </span>
                      <span className="text-[16px] font-black tabular-nums">₹{event.price}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setBillingType("subscription")}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        isSubscriptionSelected
                          ? "bg-[#1C3325] text-white border-[#1C3325] shadow-xs"
                          : "bg-[#FAF8F5] text-[#1C3325] border-[#2D4A37]/15 hover:border-[#1C3325]/40"
                      }`}
                    >
                      <span className="text-[10.5px] font-bold block opacity-85">
                        {isKn
                          ? evSubCfg?.labelKn || "ಮಾಸಿಕ ಆಟೋ-ಪೇ"
                          : evSubCfg?.label || "Monthly Auto-Pay"}
                      </span>
                      <span className="text-[16px] font-black tabular-nums">
                        ₹{evSubCfg?.price}/{periodShort}
                      </span>
                    </button>
                  </div>
                )}

                {/* Payment clarification */}
                <p className="text-[11.5px] font-semibold text-[#2D4A37] bg-[#F6F3ED] px-3 py-1.5 rounded-xl">
                  ✦{" "}
                  {isSubscriptionSelected
                    ? isKn
                      ? `UPI Autopay / Card ಮೂಲಕ ಪ್ರತಿ ${periodShort} ₹${evSubCfg?.price} ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಕಡಿತಗೊಳ್ಳುತ್ತದೆ (${evSubCfg?.totalCycles || 12} ಚಕ್ರಗಳು).`
                      : `Auto-renews at ₹${evSubCfg?.price}/${periodShort} via UPI Autopay or Card (${evSubCfg?.totalCycles || 12} billing cycles). Cancel anytime via studio support.`
                    : event.paymentNote ||
                      "One-time payment for whole 21 days (Zoom live class + WhatsApp group access)"}
                </p>

                {/* Pricing Tier Selector (Live Zoom ₹699 vs YouTube Members ₹549) */}
                {hasMemberPrice && (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setPricingTier("standard")}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        !isMemberSelected
                          ? "bg-[#1C3325] text-white border-[#1C3325] shadow-xs"
                          : "bg-[#FAF8F5] text-[#1C3325] border-[#2D4A37]/15 hover:border-[#1C3325]/40"
                      }`}
                    >
                      <span className="text-[10.5px] font-bold block opacity-80">
                        {event.accessLabel || "Live Zoom Classes"}
                      </span>
                      <span className="text-[16px] font-black tabular-nums">₹{event.price}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPricingTier("youtube_member")}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        isMemberSelected
                          ? "bg-[#1C3325] text-white border-[#1C3325] shadow-xs"
                          : "bg-[#FAF8F5] text-[#1C3325] border-[#2D4A37]/15 hover:border-[#1C3325]/40"
                      }`}
                    >
                      <span className="text-[10.5px] font-bold flex items-center gap-1 opacity-90">
                        <FaYoutube className={`w-3.5 h-3.5 ${isMemberSelected ? "text-[#FF6B6B]" : "text-[#CC0000]"}`} />
                        <span>{event.memberPriceLabel || "YouTube Members"}</span>
                      </span>
                      <span className="text-[16px] font-black tabular-nums">₹{event.memberPrice}</span>
                    </button>
                  </div>
                )}

                {/* Slot Picker */}
                {slots.length > 0 && (
                  <div className="pt-2.5 border-t border-neutral-100 space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-[#5B635E] flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#C26D38]" />
                      <span>
                        {slots.length > 1
                          ? isKn
                            ? "ನಿಮ್ಮ ಸಮಯದ ಸ್ಲಾಟ್ ಆಯ್ಕೆಮಾಡಿ (IST)"
                            : "Choose Preferred Timing Slot (IST)"
                          : isKn
                            ? "ಬ್ಯಾಚ್ ಸಮಯ (IST)"
                            : "Batch Timing (IST)"}
                      </span>
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {slots.map((slot) => {
                        const active = selectedSlot === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setSelectedSlot(slot)}
                            className={`px-3 py-1.5 rounded-xl text-[12px] font-bold border transition-all cursor-pointer ${
                              active
                                ? "bg-[#1C3325] text-white border-[#1C3325] shadow-xs"
                                : "bg-[#FAF8F5] text-[#1C3325] border-[#2D4A37]/15 hover:border-[#1C3325]/40"
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Participant Details */}
              <div className="space-y-3 bg-white p-4 rounded-2xl border border-[#2D4A37]/10 shadow-xs">
                <div className="space-y-1">
                  <label className="text-[12px] font-semibold text-[#1A1F1C] block">
                    {isKn ? "ಪೂರ್ಣ ಹೆಸರು *" : "Full Name *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => handleField("fullName", e.target.value)}
                    placeholder={isKn ? "ಉದಾ: ಅನನ್ಯ ರಾವ್" : "e.g. Ananya Rao"}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#2D4A37]/15 text-[14px] text-[#1A1F1C] focus:outline-none focus:ring-2 focus:ring-[#1C3325]/30 focus:bg-white transition-all"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[12px] font-semibold text-[#1A1F1C] block">
                      {isKn ? "ವಾಟ್ಸಾಪ್ ಸಂಖ್ಯೆ *" : "WhatsApp Mobile *"}
                    </label>
                    <div className="flex items-center gap-1.5">
                      <span className="px-2.5 py-2.5 rounded-xl bg-[#EDE8DE] text-[#1C3325] text-[12.5px] font-bold shrink-0">
                        +91
                      </span>
                      <input
                        type="tel"
                        required
                        maxLength={10}
                        value={formData.phone}
                        onChange={(e) => handleField("phone", e.target.value.replace(/\D/g, ""))}
                        placeholder="10-digit number"
                        className="w-full px-3 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#2D4A37]/15 text-[14px] text-[#1A1F1C] focus:outline-none focus:ring-2 focus:ring-[#1C3325]/30 focus:bg-white transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[12px] font-semibold text-[#1A1F1C] block">
                      {isKn ? "ಇಮೇಲ್ ವಿಳಾಸ (ಐಚ್ಛಿಕ)" : "Email Address (Optional)"}
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleField("email", e.target.value)}
                      placeholder="name@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#2D4A37]/15 text-[14px] text-[#1A1F1C] focus:outline-none focus:ring-2 focus:ring-[#1C3325]/30 focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[12px] font-semibold text-[#1A1F1C] block">
                      {isKn ? "ಭಾಷೆಯ ಆದ್ಯತೆ" : "Language Preference"}
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {["both", "kannada", "english"].map((pref) => (
                        <button
                          key={pref}
                          type="button"
                          onClick={() => handleField("languagePref", pref)}
                          className={`py-2 rounded-xl text-[11px] font-semibold border transition-all cursor-pointer ${
                            formData.languagePref === pref
                              ? "bg-[#1C3325] text-white border-[#1C3325] shadow-xs"
                              : "bg-[#FAF8F5] text-[#5B635E] border-neutral-200 hover:bg-white"
                          }`}
                        >
                          {pref === "both" ? "KN + EN" : pref === "kannada" ? "ಕನ್ನಡ" : "English"}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[12px] font-semibold text-[#1A1F1C] block">
                      {isKn ? "ಯೋಗದ ಅನುಭವ" : "Yoga Experience"}
                    </label>
                    <select
                      value={formData.healthNotes}
                      onChange={(e) => handleField("healthNotes", e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#2D4A37]/15 text-[12px] text-[#1A1F1C] focus:outline-none focus:ring-2 focus:ring-[#1C3325]/30 focus:bg-white transition-all cursor-pointer"
                    >
                      <option value="beginner">
                        {isKn ? "ಪ್ರಾರಂಭಿಕ ಹಂತ (Beginner)" : "Complete Beginner"}
                      </option>
                      <option value="intermediate">
                        {isKn ? "ಮಧ್ಯಮ ಹಂತ (Intermediate)" : "Intermediate Practice"}
                      </option>
                      <option value="back_pain">
                        {isKn ? "ಬೆನ್ನು / ಮೊಣಕಾಲು ನೋವು" : "Lower Back / Knee Care"}
                      </option>
                      <option value="prenatal">
                        {isKn ? "ಗರ್ಭಿಣಿ / ಪ್ರಸವಾನಂತರದ ಯೋಗ" : "Pregnancy / Postpartum"}
                      </option>
                      <option value="stress_sleep">
                        {isKn ? "ಒತ್ತಡ ನಿವಾರಣೆ / ನಿದ್ರೆ" : "Stress Relief & Better Sleep"}
                      </option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Consent */}
              <div className="p-3 rounded-2xl bg-[#EDE8DE]/60 border border-[#2D4A37]/15">
                <label className="flex items-start gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={Boolean(formData.consentGiven)}
                    onChange={(e) => handleField("consentGiven", e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded accent-[#1C3325] cursor-pointer shrink-0"
                  />
                  <span className="text-[11.5px] text-[#2D4A37] font-medium leading-relaxed">
                    {isKn
                      ? "ನಾನು ಸ್ಟುಡಿಯೋ ಆರೋಗ್ಯ ನಿಯಮಗಳನ್ನು ಒಪ್ಪುತ್ತೇನೆ ಮತ್ತು WhatsApp ಹಾಗೂ ಇಮೇಲ್ ಮೂಲಕ ಜೂಮ್ ಲಿಂಕ್‌ಗಳನ್ನು ಪಡೆಯಲು ಸಮ್ಮತಿಸುತ್ತೇನೆ."
                      : "I agree to the Studio Health Guidelines & Terms and consent to receive Zoom links, replays, and receipts via WhatsApp & Email."}
                  </span>
                </label>
              </div>

              {/* Error Alert */}
              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[12px] font-semibold flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    {error}
                  </span>
                  <button
                    type="button"
                    onClick={() => setError(null)}
                    className="text-red-500 hover:text-red-700 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Submit / Pay CTA */}
              <div className="space-y-2.5 pt-1">
                <button
                  type="submit"
                  disabled={!isFormValid || isSubmitting}
                  className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#1C3325] via-[#2D4A37] to-[#1C3325] text-white font-extrabold text-[14.5px] shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 text-[#BEE8DC] animate-spin" />
                  ) : (
                    <Lock className="w-4 h-4 text-[#BEE8DC]" />
                  )}
                  <span>
                    {isSubmitting
                      ? isKn
                        ? "ಪಾವತಿ ತೆರೆಯಲಾಗುತ್ತಿದೆ..."
                        : "Opening Secure Checkout..."
                      : isSubscriptionSelected
                        ? isKn
                          ? `₹${activePrice}/${periodShort} ಆಟೋ-ಪೇ ಚಂದಾದಾರಿಕೆ ಸೇರಿ`
                          : `Subscribe ₹${activePrice}/${periodShort} (Auto-Pay)`
                        : isKn
                          ? `₹${activePrice} ಪಾವತಿಸಿ & ಸೀಟ್ ಖಚಿತಪಡಿಸಿ`
                          : `Pay ₹${activePrice} & Confirm Seat`}
                  </span>
                  {!isSubmitting && <ArrowRight className="w-4 h-4" />}
                </button>

                <div className="flex items-center justify-center gap-4 text-[11px] text-[#5B635E]">
                  <span className="inline-flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5 text-[#1C3325]" />
                    Razorpay 100% Secure (UPI / GPay / Cards)
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-[#C26D38]" />
                    Instant Seat Lock
                  </span>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

