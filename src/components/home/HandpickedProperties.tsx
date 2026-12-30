"use client";

import { useMemo, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Heart, Share2, ShieldCheck, PhoneCall, ArrowRight } from "lucide-react";
import type { Swiper as SwiperType } from "swiper";
import "swiper/css";
import toast from "react-hot-toast";
import { useWishlist } from "@/lib/wishlist";
import { usePropertiesQuery } from "@/lib/features/property/propertyHooks";
import { mapApiPropertyToUi } from "@/lib/features/property/propertyAdapter";

interface HandpickedItem {
  id: string;
  slug?: string;
  image: string;
  tag: string;
  title: string;
  location: string;
  price: string;
  originalPrice: string;
  discountText: string;
  phone: string;
}

const HANDPICKED_DATA: HandpickedItem[] = [
  {
    id: "hp-1",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80",
    tag: "2,3 & 4 BHK Apartments",
    title: "NBCC Aspire Silicon City",
    location: "Sector 76, Noida",
    price: "₹1.25*Cr",
    originalPrice: "₹1.58 Cr",
    discountText: "Get upto 33L Off on this property",
    phone: "+919876543210",
  },
  {
    id: "hp-2",
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80",
    tag: "2,3 & 4 BHK Apartments",
    title: "ATS Knightsbridge",
    location: "Sector 124, Noida",
    price: "₹1.58*Cr",
    originalPrice: "₹1.85 Cr",
    discountText: "Get upto 27L Off on this property",
    phone: "+919876543210",
  },
  {
    id: "hp-3",
    image: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=800&q=80",
    tag: "2,3 & 4 BHK Apartments",
    title: "Premium Villa with Garden",
    location: "Knowledge Park, Greater Noida",
    price: "₹2.10*Cr",
    originalPrice: "₹2.45 Cr",
    discountText: "Exclusive club membership included",
    phone: "+919876543210",
  },
];

export const HandpickedProperties = () => {
  const swiperRef = useRef<SwiperType | null>(null);
  const { isSaved, toggle } = useWishlist();
  const { data: apiListRes } = usePropertiesQuery({ limit: 6, page: 1 });

  const displayItems = useMemo<HandpickedItem[]>(() => {
    const live = (apiListRes?.data?.data ?? []).map(mapApiPropertyToUi).slice(0, 3);
    if (live.length === 0) return HANDPICKED_DATA;
    return live.map((p) => ({
      id: String(p.id || p.title),
      slug: p.slug,
      image: p.images?.[0] || HANDPICKED_DATA[0].image,
      tag: p.chips?.[0] || `${p.beds || "3 BHK"} ${p.type || "Apartment"}`,
      title: p.title,
      location: p.location,
      price: p.price,
      originalPrice: p.originalPrice || "",
      discountText: p.discount ? `${p.discount} on this verified listing` : "Verified listing on Roofin",
      phone: p.phone || "+919876543210",
    }));
  }, [apiListRes]);

  const handleShare = (item: HandpickedItem) => {
    const key = encodeURIComponent(item.slug || item.id || item.title);
    const fullUrl = typeof window !== "undefined" ? `${window.location.origin}/properties/${key}` : `/properties/${key}`;
    if (navigator.share) {
      navigator.share({ title: item.title, url: fullUrl }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(fullUrl);
      toast.success("Property link copied to clipboard!");
    }
  };

  return (
    <section className="relative mx-auto w-full max-w-[1440px] px-4 sm:px-8 py-8 sm:py-12">
      {/* Header matching exact Figma layout */}
      <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="border-l-[3.5px] border-[#00C48C] pl-3">
          <h2 className="text-xl sm:text-2xl md:text-[26px] lg:text-[28px] font-bold tracking-normal text-[#000000] leading-tight">
            Handpicked by <span className="text-[#2563EB]">Roofin</span>
          </h2>
          <p className="mt-1 text-xs sm:text-[13px] text-[#64748B] font-normal">
            Explore the best new projects across Delhi NCR from top builders.
          </p>
        </div>

        {/* Top Right: Exact [ view all < ] ( > ) seamlessly joined matching screenshot */}
        <div className="flex items-center gap-2">
          {/* Left Pill containing "view all" text + circular "<" button */}
          <div className="inline-flex items-center">
            <Link
              href="/properties"
              className="flex h-8 items-center rounded-l-full border-y border-l border-[#D3E3FD] bg-white pl-3.5 sm:pl-4 pr-5 sm:pr-6 text-xs sm:text-[13.5px] font-medium text-[#1865F2] hover:underline cursor-pointer tracking-normal transition-colors"
            >
              view all
            </Link>
            <button
              type="button"
              aria-label="Previous"
              onClick={() => swiperRef.current?.slidePrev()}
              className="-ml-4 relative z-10 flex h-8 w-8 items-center justify-center rounded-full border border-[#D3E3FD] bg-white text-slate-500 transition-colors hover:border-[#1865F2] hover:text-[#1865F2] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4 stroke-[1.5]" />
            </button>
          </div>

          {/* Right standalone circular ">" button */}
          <button
            type="button"
            aria-label="Next"
            onClick={() => swiperRef.current?.slideNext()}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D3E3FD] bg-white text-slate-500 shadow-xs transition-colors hover:border-[#1865F2] hover:text-[#1865F2] cursor-pointer"
          >
            <ChevronRight className="h-4 w-4 stroke-[1.5]" />
          </button>
        </div>
      </div>

      {/* 3 Luxury Handpicked Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayItems.map((item) => (
          <div
            key={item.id}
            className="group flex flex-col justify-between overflow-hidden rounded-[20px] bg-white border border-slate-200/80 shadow-[0_4px_20px_rgba(0,0,0,0.06)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_30px_rgba(24,101,242,0.12)]"
          >
            {/* Top Image & 3 Round Floating Action Buttons */}
            <div className="relative h-[220px] sm:h-[235px] w-full overflow-hidden rounded-[18px] bg-slate-100 m-2 sm:m-2.5 mb-0" style={{ width: "calc(100% - 16px)" }}>
              <Image
                src={item.image}
                alt={item.title}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                unoptimized
              />

              {/* 3 Floating Action Buttons on Top-Right */}
              <div className="absolute right-3 top-3 flex flex-col items-center gap-2 z-10">
                <button
                  type="button"
                  aria-label="Wishlist"
                  onClick={() =>
                    toggle(item.id, {
                      id: item.id,
                      title: item.title,
                      location: item.location,
                      city: "Noida",
                      type: "Apartment",
                      beds: "3 BHK",
                      price: item.price,
                      originalPrice: item.originalPrice,
                      images: [item.image],
                      chips: [item.tag],
                      phone: item.phone,
                      verifiedText: "VERIFIED DEAL",
                    })
                  }
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-slate-600 shadow-sm transition-transform hover:scale-110 cursor-pointer"
                >
                  <Heart
                    className={`h-4 w-4 ${isSaved(item.id) ? "fill-red-500 text-red-500" : "text-[#1865F2]"}`}
                  />
                </button>
                <button
                  type="button"
                  aria-label="Share"
                  onClick={() => handleShare(item)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#1865F2] shadow-sm transition-transform hover:scale-110 cursor-pointer"
                >
                  <Share2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Verified"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#1865F2] shadow-sm transition-transform hover:scale-110 cursor-pointer"
                >
                  <ShieldCheck className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Bottom Content Area */}
            <div className="p-4 sm:p-5 flex flex-col justify-between flex-1">
              <div>
                {/* BHK Pill Tag */}
                <span className="inline-block rounded-full bg-[#EEF5FF] px-2.5 py-0.5 text-[11px] font-medium text-[#1865F2]">
                  {item.tag}
                </span>

                {/* Title & Phone Button Row */}
                <div className="mt-2 flex items-center justify-between gap-2">
                  <h3 className="text-base sm:text-[17px] font-bold text-[#0B132B] tracking-tight truncate">
                    {item.title}
                  </h3>
                  <a
                    href={`tel:${item.phone}`}
                    aria-label="Call Agent"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1865F2] text-white shadow-xs transition-transform hover:scale-105 hover:bg-blue-700 cursor-pointer"
                  >
                    <PhoneCall className="h-4 w-4" />
                  </a>
                </div>

                {/* Location */}
                <p className="mt-1 flex items-center gap-1.5 text-xs text-[#64748B]">
                  <Image
                    src="/icon/location_pin_blue.png"
                    alt="Location"
                    width={34}
                    height={43}
                    className="h-3.5 w-3 shrink-0 object-contain"
                    unoptimized
                  />
                  <span>{item.location}</span>
                </p>
              </div>

              {/* Price, Discount & View Details CTA */}
              <div className="mt-4 flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-lg sm:text-xl font-bold text-[#0B132B] tracking-tight">
                      {item.price}
                    </span>
                    <span className="text-xs text-[#94A3B8] line-through font-normal">
                      {item.originalPrice}
                    </span>
                  </div>
                  <p className="text-[10px] sm:text-[10.5px] text-[#64748B] mt-0.5">
                    {item.discountText}
                  </p>
                </div>

                <Link
                  href={`/properties/${encodeURIComponent(item.slug || item.id || item.title)}`}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1865F2] hover:bg-[#1250C4] px-5 sm:px-6 py-2.5 text-[13px] sm:text-[14px] font-medium text-white shadow-xs transition-all duration-200 hover:scale-105 cursor-pointer shrink-0"
                >
                  <span>View Details</span>
                  <ArrowRight className="h-4 w-4 stroke-[2.5]" />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
