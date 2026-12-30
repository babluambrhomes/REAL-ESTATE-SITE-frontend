import { apiClient } from "@/lib/axios";

export interface PropertyVariant {
  id: string;
  variantName: string;
  bedrooms: number;
  bathrooms?: number;
  price: string | number;
  mrpPrice?: string | number;
  pricePerSqft?: string | number;
  totalArea: string | number;
  totalAreaUnit: string;
  furnishingStatus?: string;
  availabilityStatus?: string;
  isAvailable?: boolean;
  images?: Array<{ url: string; isFeatured?: boolean }>;
}

export interface PropertySeller {
  id: string;
  referenceCode?: string;
  slug?: string;
  sellerType?: string;
  headline?: string;
  logoUrl?: string | null;
}

export interface ApiConfiguration {
  id: string;
  variantName?: string;
  variantCode?: string;
  transactionTypes?: Array<"SALE" | "RENT" | "LEASE">;
  apartmentDetails?: Record<string, unknown> | null;
  villaDetails?: Record<string, unknown> | null;
  houseDetails?: Record<string, unknown> | null;
  flatDetails?: Record<string, unknown> | null;
  pgDetails?: Record<string, unknown> | null;
  coLivingDetails?: Record<string, unknown> | null;
  plotDetails?: Record<string, unknown> | null;
  commercialDetails?: Record<string, unknown> | null;
  saleDetails?: { price?: string | number; mrpPrice?: string | number; pricePerSqft?: string | number; listingStatus?: string } | null;
  rentDetails?: { monthlyRent?: string | number; listingStatus?: string } | null;
  leaseDetails?: { leaseAmount?: string | number; listingStatus?: string } | null;
}

export interface ApiProperty {
  id: string;
  propertyCode?: string;
  listingCode?: string;
  title: string;
  slug: string;
  description: string;
  transactionType?: "SALE" | "RENT" | "LEASE";
  propertyType?: string;
  listingType?: string;
  propertyStatus?: string;
  listingStatus?: string;
  verificationStatus?: string;
  city: string;
  state: string;
  pincode: string;
  addressLine?: string;
  latitude?: string;
  longitude?: string;
  featuredImage: string;
  images?: Array<string | { url?: string; isFeatured?: boolean }>;
  isFeatured: boolean;
  isVerified?: boolean;
  viewsCount: number;
  likesCount: number;
  averageRating: string | number;
  ratingCount: number;
  createdAt: string;
  imagesCount?: number;
  seller?: PropertySeller;
  minPrice?: string | number;
  configurations?: ApiConfiguration[];
  variants?: PropertyVariant[];
  variant?: PropertyVariant;
}

export interface PropertyListResponse {
  statusCode: number;
  success: boolean;
  message: string;
  data: {
    data: ApiProperty[];
    meta: {
      total: number;
      page: number;
      limit: number;
      pages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  };
}

export interface SearchPropertiesParams {
  page?: number;
  limit?: number;
  q?: string;
  city?: string;
  state?: string;
  locality?: string;
  transactionType?: "SALE" | "RENT";
  propertyType?: string;
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  bhk?: string;
  sort?: "newest" | "price_asc" | "price_desc" | "popular" | "relevance";
}

export interface SearchSuggestionsResponse {
  statusCode: number;
  success: boolean;
  message: string;
  data: {
    cities: Array<{ city: string; count: number }>;
    priceRanges: Array<{ label: string; min: number; max: number | null; count: number }>;
    propertyTypes: Array<{ type: string; count: number }>;
    bhkOptions: Array<{ bedrooms: number; count: number }>;
    trendingSearches?: string[];
  };
}

export interface PropertyDetailResponse {
  statusCode: number;
  success: boolean;
  message: string;
  data: ApiProperty;
}

function normalizeListingItem(item: ApiProperty): ApiProperty {
  if (!item || typeof item !== "object") return item;
  const configs = Array.isArray(item.configurations) ? item.configurations : [];
  const rawImages = Array.isArray(item.images)
    ? item.images
        .map((img) => (typeof img === "string" ? { url: img } : { url: img?.url || "", isFeatured: img?.isFeatured }))
        .filter((img) => Boolean(img.url))
    : [];

  const variants: PropertyVariant[] =
    Array.isArray(item.variants) && item.variants.length > 0
      ? item.variants
      : configs.map((cfg) => {
          const d = (
            cfg.apartmentDetails ??
            cfg.villaDetails ??
            cfg.houseDetails ??
            cfg.flatDetails ??
            cfg.pgDetails ??
            cfg.coLivingDetails ??
            cfg.plotDetails ??
            cfg.commercialDetails ??
            {}
          ) as Record<string, unknown>;
          const rawPrice =
            cfg.saleDetails?.price ??
            cfg.rentDetails?.monthlyRent ??
            cfg.leaseDetails?.leaseAmount ??
            0;
          const rawArea = d.totalArea ?? d.builtUpArea ?? d.plotArea ?? d.carpetArea ?? 0;
          const rawUnit =
            (d.totalAreaUnit as string) ||
            (d.builtUpAreaUnit as string) ||
            (d.plotAreaUnit as string) ||
            "sqft";
          return {
            id: cfg.id,
            variantName: cfg.variantName || "Default",
            bedrooms: Number(d.bedrooms ?? 0),
            bathrooms: d.bathrooms !== undefined ? Number(d.bathrooms) : undefined,
            price: rawPrice,
            mrpPrice: cfg.saleDetails?.mrpPrice,
            pricePerSqft: cfg.saleDetails?.pricePerSqft,
            totalArea: rawArea as string | number,
            totalAreaUnit: rawUnit,
            furnishingStatus: d.furnishingStatus as string | undefined,
            availabilityStatus: d.availabilityStatus as string | undefined,
            images: rawImages,
          };
        });

  const primaryCfg = configs[0];
  const tx =
    item.transactionType ??
    primaryCfg?.transactionTypes?.[0] ??
    (primaryCfg?.rentDetails ? "RENT" : primaryCfg?.leaseDetails ? "LEASE" : "SALE");

  return {
    ...item,
    propertyCode: item.propertyCode ?? item.listingCode ?? "",
    propertyType: item.propertyType ?? item.listingType ?? "APARTMENT",
    listingType: item.listingType ?? item.propertyType,
    listingStatus: item.listingStatus ?? item.propertyStatus,
    propertyStatus: item.propertyStatus ?? item.listingStatus ?? "DRAFT",
    transactionType: tx,
    isVerified:
      typeof item.isVerified === "boolean"
        ? item.isVerified
        : (item.verificationStatus || "").toUpperCase() === "VERIFIED",
    featuredImage:
      item.featuredImage ||
      rawImages.find((img) => img.isFeatured)?.url ||
      rawImages[0]?.url ||
      "",
    minPrice: item.minPrice ?? variants[0]?.price,
    variants,
    variant: item.variant ?? variants[0],
  };
}

function normalizeListingListResponse(res: PropertyListResponse): PropertyListResponse {
  if (res?.data && Array.isArray(res.data.data)) {
    res.data.data = res.data.data.map(normalizeListingItem);
  }
  return res;
}

export const propertyApi = {
  // Get all listings with pagination & basic filters
  getProperties: (params?: Record<string, unknown>) => {
    const query = params && "propertyType" in params && !("listingType" in params)
      ? { ...params, listingType: params.propertyType }
      : params;
    return apiClient
      .get<PropertyListResponse>("/listings", { params: query })
      .then((res) => normalizeListingListResponse(res.data));
  },

  // Search listings with rich filters (city, type, price, etc.)
  searchProperties: (params?: SearchPropertiesParams) => {
    if (!params) {
      return apiClient
        .get<PropertyListResponse>("/search/listings")
        .then((res) => normalizeListingListResponse(res.data));
    }
    const { propertyType, ...rest } = params;
    return apiClient
      .get<PropertyListResponse>("/search/listings", {
        params: {
          ...rest,
          ...(propertyType ? { listingType: propertyType } : {}),
        },
      })
      .then((res) => normalizeListingListResponse(res.data));
  },

  // Get live suggestions for dropdowns (cities, listing types, budgets)
  getSuggestions: (params?: { q?: string; city?: string }) =>
    apiClient
      .get<SearchSuggestionsResponse>("/search/suggestions", { params })
      .then((res) => res.data)
      .catch(() => null),

  // Get single listing details by slug
  getPropertyBySlug: (slug: string) =>
    apiClient
      .get<PropertyDetailResponse>(`/listings/${slug}`)
      .then((res) => {
        if (res.data?.data) res.data.data = normalizeListingItem(res.data.data);
        return res.data;
      }),

  // Get user's saved listings from backend
  getWishlist: (params?: { page?: number; limit?: number }) =>
    apiClient
      .get<PropertyListResponse>("/users/wishlist", { params })
      .then((res) => normalizeListingListResponse(res.data)),

  // Helper to validate UUID
  isUUID: (str?: string) =>
    Boolean(str && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str)),

  // Submit enquiry lead to seller / dealer
  submitEnquiry: (data: {
    name: string;
    email: string;
    phone?: string;
    message?: string;
    listingId?: string;
    propertyId?: string;
    sellerId?: string;
  }) => {
    const targetListingId = data.listingId ?? data.propertyId;
    const payload: Record<string, unknown> = {
      name: data.name.trim(),
      email: data.email.trim(),
      phone: data.phone?.trim() || undefined,
      message: data.message?.trim() || undefined,
    };
    if (propertyApi.isUUID(targetListingId)) payload.listingId = targetListingId;
    if (propertyApi.isUUID(data.sellerId)) payload.sellerId = data.sellerId;

    return apiClient.post("/lead-inquiries/general", payload).then((res) => res.data);
  },

  // Book a site tour
  bookSiteVisit: (data: {
    listingId?: string;
    propertyId?: string;
    sellerId?: string;
    visitDate: string;
    startTime: string;
    endTime?: string;
    source?: string;
    userAddress?: string;
    name?: string;
    phone?: string;
    email?: string;
    message?: string;
  }) => {
    const datePart = data.visitDate.slice(0, 10);
    const toIsoTime = (raw?: string, offsetHours = 0): string | undefined => {
      if (!raw) return undefined;
      const trimmed = raw.trim();
      if (/^\d{4}-\d{2}-\d{2}T/.test(trimmed)) return trimmed;
      const hm = trimmed.match(/^(\d{1,2}):(\d{2})/);
      if (hm) {
        const hour = (parseInt(hm[1], 10) + offsetHours) % 24;
        return `${datePart}T${String(hour).padStart(2, "0")}:${hm[2]}:00.000Z`;
      }
      return trimmed;
    };
    const startIso = toIsoTime(data.startTime) ?? `${datePart}T10:00:00.000Z`;
    const endIso = data.endTime ? toIsoTime(data.endTime) : toIsoTime(data.startTime, 1);
    const targetListingId = data.listingId ?? data.propertyId;

    const payload: Record<string, unknown> = {
      source: data.source || "CONTACT",
      visitDate: datePart,
      startTime: startIso,
      ...(endIso ? { endTime: endIso } : {}),
      ...(data.userAddress?.trim() ? { userAddress: data.userAddress.trim() } : {}),
      name: data.name?.trim(),
      phone: data.phone?.trim(),
      email: data.email?.trim(),
      message: data.message?.trim(),
    };
    if (propertyApi.isUUID(targetListingId)) payload.listingId = targetListingId;
    if (propertyApi.isUUID(data.sellerId)) payload.sellerId = data.sellerId;

    return apiClient.post("/lead-inquiries/site-visit", payload).then((res) => res.data);
  },

  // Submit organization-level inquiry
  submitOrganizationInquiry: (data: {
    organizationId: string;
    name: string;
    email: string;
    phone: string;
    message?: string;
    budgetRange?: string;
    preferredProject?: string;
    termsAccepted?: boolean;
    termAccepted?: boolean;
  }) =>
    apiClient
      .post("/lead-inquiries/organization-inquiry", {
        ...data,
        termsAccepted: data.termsAccepted ?? data.termAccepted ?? true,
      })
      .then((res) => res.data),

  // Get public FAQs for a listing
  listPropertyFaqs: (listingId: string) =>
    apiClient
      .get("/listing-faqs", { params: { listingId } })
      .then((res) => res.data),

  // Compare selected listings
  compareProperties: (
    items: Array<{ listingId?: string; propertyId?: string; variantId?: string }>
  ) => {
    const listings = items
      .filter((item) => Boolean((item.listingId ?? item.propertyId) && item.variantId))
      .map((item) => ({
        listingId: item.listingId ?? item.propertyId!,
        variantId: item.variantId!,
      }));
    return apiClient
      .post("/listings/compare", { listings })
      .then((res) => res.data);
  },

  // Suggest listing pairs for compare
  suggestComparePairs: (params?: {
    city?: string;
    listingType?: string;
    propertyType?: string;
    transactionType?: "SALE" | "RENT";
    bedrooms?: number;
    minPrice?: number;
    maxPrice?: number;
  }) => {
    const query = params
      ? {
          city: params.city,
          listingType: params.listingType ?? params.propertyType,
          transactionType: params.transactionType,
          bedrooms: params.bedrooms,
          minPrice: params.minPrice,
          maxPrice: params.maxPrice,
        }
      : undefined;
    return apiClient
      .get("/listings/compare/suggest", { params: query })
      .then((res) => {
        const list = res.data?.data?.data;
        if (Array.isArray(list)) {
          res.data.data.data = list.map(normalizeListingItem);
        }
        return res.data;
      });
  },

  // Download listing brochure PDF
  getBrochure: (listingId: string) =>
    apiClient
      .get<Blob>(`/listings/${listingId}/brochure`, {
        responseType: "blob",
      })
      .then((res) => res.data),

  // Get public videos linked to a listing / seller / organization
  getEntityVideos: (
    entityType: "LISTING" | "PROPERTY" | "SELLER" | "ORGANIZATION",
    entityId: string,
    params?: { page?: number; limit?: number }
  ) => {
    const resolvedEntityType = entityType === "PROPERTY" ? "LISTING" : entityType;
    return apiClient
      .get(`/videos/entity/${resolvedEntityType}/${encodeURIComponent(entityId)}`, { params })
      .then((res) => res.data);
  },

  // Create new listing (Verified Seller)
  createProperty: (data: Record<string, unknown>) =>
    apiClient
      .post("/listings", data)
      .then((res) => res.data),

  // Upload images for a listing
  uploadPropertyImages: (listingId: string, formData: FormData) =>
    apiClient
      .post(`/listings/${listingId}/images`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((res) => res.data),

  // Get current logged-in seller's listings
  getMyProperties: (params?: Record<string, unknown>) =>
    apiClient
      .get<PropertyListResponse>("/listings/my", { params })
      .then((res) => normalizeListingListResponse(res.data)),

  // Get specific seller listing by ID
  getMyProperty: (id: string) =>
    apiClient
      .get<PropertyDetailResponse>(`/listings/my/${id}`)
      .then((res) => {
        if (res.data?.data) res.data.data = normalizeListingItem(res.data.data);
        return res.data;
      }),

  // Update listing
  updateProperty: (id: string, data: Record<string, unknown>) =>
    apiClient
      .patch(`/listings/${id}`, data)
      .then((res) => res.data),

  // Update listing status (DRAFT, PUBLISHED, PAUSED)
  updatePropertyStatus: (id: string, status: string) => {
    const upper = status.trim().toUpperCase();
    const listingStatus =
      upper === "DRAFT" || upper === "PUBLISHED" || upper === "PAUSED"
        ? upper
        : upper === "AVAILABLE" || upper === "ACTIVE"
          ? "PUBLISHED"
          : "PAUSED";
    return apiClient
      .patch(`/listings/${id}/status`, { listingStatus })
      .then((res) => res.data);
  },

  // Delete listing
  deleteProperty: (id: string) =>
    apiClient
      .delete(`/listings/${id}`)
      .then((res) => res.data),
};
