import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { submitRegistration } from "../services/api";
import { useWorkshopsQuery, useSectionsQuery, useBatchesQuery } from "../hooks/useWorkshopsQuery";
import { useRazorpay } from "../hooks/useRazorpay";

const BookingContext = createContext();

// Helper to resolve dynamic database batches for any workshop
const getSlotsForWorkshop = (workshop, allBatches = []) => {
  if (!workshop) return [];

  const wId = workshop._id ? String(workshop._id) : null;
  const wSlug = workshop.slug || workshop.id;

  const openStatuses = new Set(["upcoming", "active", "rescheduled"]);
  const matchingBatches = allBatches.filter((b) => {
    if (b.status && !openStatuses.has(b.status)) return false;
    const bWorkshopId = b.workshopId?._id ? String(b.workshopId._id) : String(b.workshopId || "");
    const bSlug = b.workshopId?.slug || b.workshopSlug;
    return (
      (wId && bWorkshopId === wId) ||
      (wSlug && bSlug === wSlug)
    );
  });

  if (matchingBatches.length > 0) {
    return matchingBatches.map((b) => ({
      id: b._id || b.batchCode,
      batchId: b._id,
      batchCode: b.batchCode,
      time: b.slotTime,
      label: b.title,
      labelKn: b.titleKn,
      period: b.slotTime.includes("AM") ? "Morning" : b.slotTime.includes("PM") ? "Evening" : "Batch",
      price: typeof b.price === "number" ? b.price : Number(workshop.price || 0),
      spots: b.spotsAvailable ?? Math.max(0, (b.capacity || 20) - (b.enrolledCount || 0)),
      billingMode: b.billingMode || "one_time",
      subscriptionConfig: b.subscriptionConfig || null
    }));
  }

  // If workshop has its own timingSlot defined in database
  if (workshop.timingSlot) {
    return [
      {
        id: "timing-slot",
        time: workshop.timingSlot,
        label: workshop.batchSchedule || workshop.title,
        labelKn: workshop.titleKn,
        period: workshop.timingSlot.includes("AM") ? "Morning" : "Evening",
        price: Number(workshop.price || 0),
        spots: workshop.spotsLeft ?? 5
      }
    ];
  }

  return [];
};

export const BookingProvider = ({ children }) => {
  const { pay: launchRazorpay, subscribe: launchRazorpaySubscription } = useRazorpay();
  const { data: workshops = [] } = useWorkshopsQuery("all");
  const { data: sections = [] } = useSectionsQuery();
  const { data: batches = [] } = useBatchesQuery();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSection, setSelectedSection] = useState("yoga");
  const [selectedWorkshop, setSelectedWorkshop] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [billingType, setBillingType] = useState("one_time");
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(null);
  const [bookingError, setBookingError] = useState(null);
  const handledBatchDeepLinkRef = useRef(false);
  const submittingRef = useRef(false);

  // Sync default workshop once workshops load from database
  useEffect(() => {
    if (!selectedWorkshop && workshops.length > 0) {
      const initial = workshops[0];
      setSelectedWorkshop(initial);
    }
  }, [workshops, selectedWorkshop]);

  // Support direct shareable registration links: /?batch=<slug>
  useEffect(() => {
    if (handledBatchDeepLinkRef.current || workshops.length === 0) return;
    const params = new URLSearchParams(window.location.search);
    const batchParam = params.get("batch") || params.get("workshop");
    if (!batchParam) return;

    const found = workshops.find(
      (w) =>
        String(w.slug || "").toLowerCase() === batchParam.toLowerCase() ||
        String(w._id || "") === batchParam ||
        String(w.id || "").toLowerCase() === batchParam.toLowerCase()
    );
    if (found) {
      handledBatchDeepLinkRef.current = true;
      setSelectedSection(
        found.category === "combo" || found.slug === "combo-pass"
          ? "combo"
          : (found.section || "yoga")
      );
      setSelectedWorkshop(found);
      const slots = getSlotsForWorkshop(found, batches);
      setSelectedSlot(slots[0] || null);
      setCurrentStep(1);
      setIsModalOpen(true);
    }
  }, [workshops, batches]);

  // Sync active slot when selectedWorkshop or batches update
  useEffect(() => {
    if (selectedWorkshop) {
      const slots = getSlotsForWorkshop(selectedWorkshop, batches);
      if (slots.length > 0) {
        const stillValid = slots.find((s) => s.id === selectedSlot?.id || s.time === selectedSlot?.time);
        if (!stillValid) {
          setSelectedSlot(slots[0]);
        }
      } else {
        setSelectedSlot(null);
      }
    } else {
      setSelectedSlot(null);
    }
  }, [selectedWorkshop, batches]);

  // Form fields
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    languagePref: "both",
    healthNotes: "beginner",
    consentGiven: false
  });

  const selectSection = (sectionId) => {
    setSelectedSection(sectionId);
    const matching = workshops.filter((w) => w.section === sectionId);
    if (matching.length > 0) {
      const nextWorkshop = matching[0];
      setSelectedWorkshop(nextWorkshop);
      const slots = getSlotsForWorkshop(nextWorkshop, batches);
      setSelectedSlot(slots[0] || null);
    } else {
      setSelectedWorkshop(null);
      setSelectedSlot(null);
    }
  };

  const selectComboPass = (comboPassObj) => {
    setSelectedSection("combo");
    setSelectedWorkshop(comboPassObj);
    const slots = getSlotsForWorkshop(comboPassObj, batches);
    setSelectedSlot(slots[0] || null);
  };

  const selectWorkshop = (workshop) => {
    setSelectedWorkshop(workshop);
    if (workshop?.section) {
      setSelectedSection(workshop.section);
    }
    const slots = getSlotsForWorkshop(workshop, batches);
    setSelectedSlot(slots[0] || null);
  };

  const selectSlot = (slot) => {
    setSelectedSlot(slot);
  };

  // Keep billingType in sync whenever selectedSlot changes
  useEffect(() => {
    const mode = selectedSlot?.billingMode || "one_time";
    if (mode === "subscription") {
      setBillingType("subscription");
    } else if (mode === "one_time") {
      setBillingType("one_time");
    }
  }, [selectedSlot]);

  const openBookingModal = (workshopId = null, sectionId = null) => {
    setBookingError(null);
    setBookingSuccess(null);

    if (workshopId) {
      const found = workshops.find(
        (w) => w.slug === workshopId || w._id === workshopId || w.id === workshopId
      );
      if (found) {
        setSelectedSection(
          found.category === "combo" || found.slug === "combo-pass"
            ? "combo"
            : (found.section || "yoga")
        );
        setSelectedWorkshop(found);
        const slots = getSlotsForWorkshop(found, batches);
        setSelectedSlot(slots[0] || null);
      }
    } else if (sectionId) {
      selectSection(sectionId);
    } else if (workshops.length > 0) {
      selectSection(workshops[0].section || "yoga");
    }
    setCurrentStep(1);
    setIsModalOpen(true);
  };

  const closeBookingModal = () => {
    submittingRef.current = false;
    setIsSubmitting(false);
    setIsModalOpen(false);
    setBookingError(null);
  };

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const availableSlots = getSlotsForWorkshop(selectedWorkshop, batches);

  const completeBooking = async () => {
    if (!selectedWorkshop || submittingRef.current || isSubmitting) return;
    submittingRef.current = true;
    setIsSubmitting(true);
    setBookingError(null);
    try {
      const workshopIdentifier = selectedWorkshop.slug || selectedWorkshop._id || selectedWorkshop.id;

      const currentSlotString =
        selectedSlot?.time ||
        selectedSlot?.label ||
        selectedWorkshop.timingSlot ||
        "Mysuru Shala Live Batch";

      const effectiveBillingMode = selectedSlot?.billingMode || "one_time";
      const resolvedBillingType =
        effectiveBillingMode === "subscription"
          ? "subscription"
          : effectiveBillingMode === "both" && billingType === "subscription"
            ? "subscription"
            : "one_time";

      const payload = {
        fullName: formData.fullName,
        whatsapp: formData.phone,
        email: formData.email,
        workshopId: workshopIdentifier,
        ...(selectedSlot?.batchId ? { batchId: selectedSlot.batchId } : {}),
        billingType: resolvedBillingType,
        slot: currentSlotString,
        languagePref: formData.languagePref,
        healthNotes: formData.healthNotes,
        consentGiven: formData.consentGiven
      };

      const result = await submitRegistration(payload);
      const bookingData = result?.data;
      if (!bookingData) {
        throw new Error(result?.message || "Registration failed. Please try again.");
      }

      if (resolvedBillingType === "subscription") {
        await launchRazorpaySubscription({
          type: "workshop",
          bookingId: bookingData.bookingId,
          customerName: formData.fullName,
          customerEmail: formData.email,
          customerPhone: formData.phone,
          description: `${selectedWorkshop.title} — Auto-Pay Subscription`,
          onSuccess: (verifiedData) => {
            submittingRef.current = false;
            setIsSubmitting(false);
            setBookingSuccess({
              ...bookingData,
              billingType: "subscription",
              subscriptionCode: verifiedData.subscriptionCode || "",
              razorpaySubscriptionId: verifiedData.razorpay_subscription_id || verifiedData.razorpaySubscriptionId || "",
              subscriptionStatus: verifiedData.subscriptionStatus || "active",
              period: verifiedData.period || selectedSlot?.subscriptionConfig?.period || "monthly",
              totalCycles: verifiedData.totalCycles || selectedSlot?.subscriptionConfig?.totalCycles || 12,
              paymentStatus: "completed",
              razorpayPaymentId: verifiedData.razorpay_payment_id || verifiedData.paymentId,
              whatsappGroupLink: verifiedData.whatsappGroupLink || "",
            });
          },
          onFailure: (err) => {
            submittingRef.current = false;
            setIsSubmitting(false);
            if (err?.cancelled) {
              setBookingError("Subscription setup was cancelled. You can retry whenever you're ready.");
            } else {
              setBookingError(err?.message || "Subscription could not be completed. Please try again.");
            }
          }
        });
        return;
      }

      // Launch standard one-time Razorpay checkout popup
      await launchRazorpay({
        type: "workshop",
        workshopId: workshopIdentifier,
        bookingId: bookingData.bookingId,
        customerName: formData.fullName,
        customerEmail: formData.email,
        customerPhone: formData.phone,
        description: `${selectedWorkshop.title} — ${currentSlotString}`,
        onSuccess: (verifiedData) => {
          submittingRef.current = false;
          setIsSubmitting(false);
          setBookingSuccess({
            ...bookingData,
            paymentStatus: "completed",
            razorpayPaymentId: verifiedData.razorpay_payment_id || verifiedData.paymentId,
            razorpayOrderId: verifiedData.razorpay_order_id,
            whatsappGroupLink: verifiedData.whatsappGroupLink || "",
          });
        },
        onFailure: (err) => {
          submittingRef.current = false;
          setIsSubmitting(false);
          if (err?.cancelled) {
            setBookingError("Payment was cancelled. You can retry whenever you're ready.");
          } else {
            setBookingError(err?.message || "Payment could not be completed. Please try again.");
          }
        }
      });
    } catch (err) {
      console.error("Booking & payment error:", err.message || err);
      submittingRef.current = false;
      setIsSubmitting(false);
      setBookingError(err.message || "Failed to initiate payment. Please check your network and try again.");
    }
  };

  return (
    <BookingContext.Provider
      value={{
        isModalOpen,
        openBookingModal,
        closeBookingModal,
        selectedSection,
        setSelectedSection: selectSection,
        selectedWorkshop,
        setSelectedWorkshop: selectWorkshop,
        selectComboPass,
        selectedSlot,
        setSelectedSlot: selectSlot,
        billingType,
        setBillingType,
        currentStep,
        setCurrentStep,
        formData,
        handleFieldChange,
        isSubmitting,
        bookingSuccess,
        bookingError,
        completeBooking,
        workshops,
        sections,
        batches,
        availableSlots
      }}
    >
      {children}
    </BookingContext.Provider>
  );
};

export const useBooking = () => {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error("useBooking must be used within a BookingProvider");
  }
  return context;
};
