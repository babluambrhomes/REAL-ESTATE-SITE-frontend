export interface PropertyInfoChip {
  value: string;
  label: string;
  Icon: string;
}

export interface PropertySellerMeta {
  id?: string;
  role?: string;
  referenceCode?: string;
  slug?: string;
  sellerType?: string;
  headline?: string;
  logoUrl?: string | null;
}

export interface PropertyVariantMeta {
  id?: string | number;
  variantName?: string;
  bedrooms?: number;
  bathrooms?: number;
  balconies?: number;
  carpetArea?: number;
  price?: string | number;
  mrpPrice?: string | number;
  pricePerSqft?: string | number;
  totalArea?: string | number;
  totalAreaUnit?: string;
  furnishingStatus?: string;
  availabilityStatus?: string;
  facing?: string;
  isAvailable?: boolean;
  images?: Array<{ url: string; isFeatured?: boolean }>;
}

export interface NearbyItem {
  label: string;
}

export interface Property {
  id?: number | string;
  slug?: string;
  images: string[];
  verifiedText: string;
  chips: string[];
  infoChips?: PropertyInfoChip[];
  title: string;
  phone: string;
  location: string;
  coordinates?: [number, number];
  price: string;
  originalPrice?: string;
  priceValue?: number;
  city: string;
  type: string;
  beds: string;
  baths?: number;
  area?: string;
  discount?: string;
  description?: string;
  nearby?: NearbyItem[];
  layout?: "vertical" | "horizontal" | "mapcard";
  category?: string;
  index?: number;
  seller?: PropertySellerMeta;
  variants?: PropertyVariantMeta[];
  reraNumber?: string;
  amenities?: string[];
  videoUrl?: string;
  balconies?: number | string;
  facing?: string;
  floor?: string;
  furnishing?: string;
  parking?: string;
  dealerName?: string;
}

export interface MapComponentProps {
  height?: string;
  properties?: Property[];
  navPosition?: "top-right" | "bottom-right" | "bottom-left" | "top-left";
  zoomPosition?: "top-right" | "bottom-right" | "bottom-left" | "top-left" | "bottom-right-hero";
}
