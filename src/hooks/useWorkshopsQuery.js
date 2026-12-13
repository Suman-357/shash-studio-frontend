import { useQuery } from "@tanstack/react-query";
import {
  getWorkshops,
  getSections,
  getProducts,
  getBatches,
  getSpecialEvents,
  getSiteSettings,
  getGalleryPhotos
} from "../services/api";

const isHttpUrl = (val) => typeof val === "string" && /^https?:\/\//i.test(val.trim());

/**
 * Custom hook to fetch workshops directly from backend MongoDB database
 */
export const useWorkshopsQuery = (category = "all") => {
  return useQuery({
    queryKey: ["workshops", category],
    queryFn: async () => {
      const response = await getWorkshops(category);
      const list = response?.data || response;
      if (Array.isArray(list)) {
        return list
          .map((item) => ({
            id: item.slug || item._id,
            _id: item._id,
            slug: item.slug,
            order: item.order ?? 99,
            section: item.section || "yoga",
            sectionLabel:
              item.sectionLabel ||
              (item.section === "music"
                ? "Music & Sound"
                : item.section === "other"
                  ? "Other Activities"
                  : "Yoga"),
            sectionLabelKn:
              item.sectionLabelKn ||
              (item.section === "music"
                ? "ಸಂಗೀತ ಮತ್ತು ನಾದ"
                : item.section === "other"
                  ? "ಇತರ ಚಟುವಟಿಕೆಗಳು"
                  : "ಯೋಗ"),
            title: item.title,
            titleKn: item.titleKn,
            category: item.category,
            categoryLabel: item.categoryLabel,
            batchSchedule: item.batchSchedule || item.categoryLabel,
            description: item.description,
            descriptionKn: item.descriptionKn,
            price: item.price,
            originalPrice: item.originalPrice,
            duration: item.duration,
            timingSlot: item.timingSlot,
            timingIcon: item.timingIcon || "alarm",
            badge: item.badge,
            image: isHttpUrl(item.image) ? item.image.trim() : "",
            objectPosition:
              (typeof item.objectPosition === "string" && item.objectPosition.trim()) ||
              "center 50%",
            features: item.features || [],
            spotsLeft: item.spotsLeft ?? 0,
            slots: item.slots || []
          }))
          .sort((a, b) => (a.order || 0) - (b.order || 0));
      }
      return [];
    }
  });
};

/**
 * Custom hook to fetch dynamic sections collection directly from backend database
 */
export const useSectionsQuery = () => {
  return useQuery({
    queryKey: ["sections"],
    queryFn: async () => {
      const response = await getSections();
      const list = response?.data || response;
      if (Array.isArray(list)) {
        return list.map((s) => ({
          id: s.slug || s._id,
          _id: s._id,
          slug: s.slug,
          key: s.slug || s._id,
          name: s.name,
          nameKn: s.nameKn,
          icon: s.icon || "spa",
          emoji: "",
          tagline: s.tagline || "",
          taglineKn: s.taglineKn || "",
          badge: s.badge || "",
          badgeKn: s.badgeKn || "",
          accentColor: s.accentColor || "#1C3325",
          lightBg: s.lightBg || "bg-[#F4F8F5]",
          borderCol: s.borderCol || "border-[#1C3325]/15"
        }));
      }
      return [];
    }
  });
};

/**
 * Custom hook to fetch store products directly from backend database
 */
export const useProductsQuery = (category = "all") => {
  return useQuery({
    queryKey: ["products", category],
    queryFn: async () => {
      const response = await getProducts(category);
      const list = response?.data || response;
      if (Array.isArray(list)) {
        return list.map((item) => {
          const resolvedColors = Array.isArray(item.colors)
            ? item.colors.map((c) => ({
                ...c,
                image: isHttpUrl(c.image) ? c.image.trim() : ""
              }))
            : [];

          return {
            ...item,
            image: isHttpUrl(item.image) ? item.image.trim() : "",
            colors: resolvedColors,
            gallery: resolvedColors
              .filter((c) => Boolean(c.image))
              .map((c) => ({ src: c.image, label: c.name }))
          };
        });
      }
      return [];
    }
  });
};

/**
 * Custom hook to fetch batch schedules directly from backend database
 */
export const useBatchesQuery = (workshopId = "") => {
  return useQuery({
    queryKey: ["batches", workshopId],
    queryFn: async () => {
      const response = await getBatches(workshopId);
      const list = response?.data || response;
      return Array.isArray(list) ? list : [];
    }
  });
};

/**
 * Custom hook to fetch active special events / special batches from backend database
 */
export const useSpecialEventsQuery = () => {
  return useQuery({
    queryKey: ["special-events"],
    queryFn: async () => {
      const response = await getSpecialEvents();
      const list = response?.data || response;
      if (Array.isArray(list)) {
        return list.map((ev) => {
          const fromApi = Array.isArray(ev.gallery)
            ? ev.gallery
                .map((g) => ({
                  ...g,
                  src: isHttpUrl(g.image) ? g.image.trim() : ""
                }))
                .filter((g) => Boolean(g.src))
            : [];

          const isWeightLossEvent = String(ev.slug || "").toLowerCase().includes("weight-loss");

          return {
            ...ev,
            monthlyPrice:
              typeof ev.monthlyPrice === "number" && ev.monthlyPrice > 0
                ? ev.monthlyPrice
                : isWeightLossEvent && typeof ev.price === "number" && ev.price > 0
                  ? Math.round(ev.price / 3)
                  : 0,
            resolvedImage: isHttpUrl(ev.image) ? ev.image.trim() : "",
            resolvedGallery: fromApi
          };
        });
      }
      return [];
    }
  });
};

/**
 * Custom hook to fetch dynamic Gallery & Hero Studio Photos from backend database
 */
export const useGalleryPhotosQuery = (placement = "") => {
  return useQuery({
    queryKey: ["gallery-photos", placement],
    queryFn: async () => {
      const response = await getGalleryPhotos(placement);
      const list = response?.data || response;
      return Array.isArray(list) ? list : [];
    }
  });
};

export const DEFAULT_SITE_SETTINGS = {
  studioName: "SHASH Studios",
  whatsappNumber: "917676405895",
  email: "shashstudios@gmail.com",
  address: "#1932, Akbar Road, O.K. Street, Mandi Mohalla, Mysore - 570001",
  mapsUrl: "https://www.google.com/maps/dir/?api=1&destination=12.3162,76.6540",
  instagramUrl: "https://instagram.com/sushiidays",
  youtubeUrl: "https://www.youtube.com/@sushiidays",
  autoIncludeSpecialEvents: true,
  announcements: [
    "🧘‍♂️ Daily Online Yoga — Morning & Evening Batches (Kannada & English)",
    "🎵 Classical Carnatic & Light Music (Devara Nama & Bhajans) Batches Open"
  ]
};

/**
 * Custom hook to fetch global site settings (announcements, contact, social links)
 */
export const useSiteSettingsQuery = () => {
  return useQuery({
    queryKey: ["site-settings"],
    queryFn: async () => {
      try {
        const response = await getSiteSettings();
        const data = response?.data || response;
        if (data && typeof data === "object") {
          return { ...DEFAULT_SITE_SETTINGS, ...data };
        }
        return DEFAULT_SITE_SETTINGS;
      } catch {
        return DEFAULT_SITE_SETTINGS;
      }
    },
    initialData: DEFAULT_SITE_SETTINGS,
    staleTime: 60 * 1000
  });
};
