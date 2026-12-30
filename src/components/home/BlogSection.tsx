"use client";

import { useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Swiper as SwiperType } from "swiper";
import { Swiper, SwiperSlide } from "swiper/react";
import { useQuery } from "@tanstack/react-query";
import { BlogCard, type BlogItem } from "@/components/card/BlogCard";
import { sellerApi, type PublicBlogPost } from "@/lib/features/seller/sellerApi";

import "swiper/css";

const CATEGORY_TABS = [
  "Investment",
  "Market Trends",
  "Buying Guide",
  "Selling Tips",
];

const BLOGS: BlogItem[] = [
  {
    id: 1,
    type: "invest",
    title: "Invest in Real Estate",
    subtitle: "How Smart Property Investments Build Long-Term Wealth",
    date: "24 jun 2026",
    description: "Explore expert insights and investment strategies to maximize returns in the real estate market.",
  },
  {
    id: 2,
    type: "commercial",
    title: "Should You Invest in Residential or Commercial Property?",
    date: "24 jun 2026",
    description: "Explore expert insights and investment strategies to maximize returns in the real estate market.",
  },
  {
    id: 3,
    type: "invest",
    title: "Invest in Real Estate",
    subtitle: "How Smart Property Investments Build Long-Term Wealth",
    date: "24 jun 2026",
    description: "Explore expert insights and investment strategies to maximize returns in the real estate market.",
  },
  {
    id: 4,
    type: "commercial",
    title: "Should You Invest in Residential or Commercial Property?",
    date: "24 jun 2026",
    description: "Explore expert insights and investment strategies to maximize returns in the real estate market.",
  },
];

export const BlogSection = () => {
  const swiperRef = useRef<SwiperType | null>(null);
  const [activeTab, setActiveTab] = useState("Investment");

  const { data: livePosts = [] } = useQuery<PublicBlogPost[]>({
    queryKey: ["public-blogs", "home"],
    staleTime: 1000 * 60 * 5,
    retry: false,
    queryFn: async () => {
      try {
        const res = await sellerApi.listPublicBlogPosts({ limit: 12 });
        const raw = res?.data;
        if (Array.isArray(raw)) return raw;
        if (raw && Array.isArray(raw.data)) return raw.data;
        return [];
      } catch {
        return [];
      }
    },
  });

  const displayBlogs = useMemo<BlogItem[]>(() => {
    if (livePosts.length === 0) return BLOGS;

    const q = activeTab.toLowerCase();
    const matched = livePosts.filter((post) => {
      const hay = [
        post.title,
        post.excerpt,
        post.metaKeywords,
        ...(post.tags ?? []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q.split(" ")[0]);
    });

    const source = matched.length > 0 ? matched : livePosts;
    return source.map((post, idx) => ({
      id: idx + 1,
      type: idx % 2 === 0 ? "invest" : "commercial",
      title: post.title,
      subtitle: post.excerpt || undefined,
      date: post.publishedAt || post.createdAt
        ? new Date(post.publishedAt || post.createdAt || "").toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })
        : "Latest",
      description:
        post.excerpt ||
        post.metaDescription ||
        (post.content ? post.content.replace(/<[^>]+>/g, "").slice(0, 120) : post.title),
      href: `/blog/${encodeURIComponent(post.slug)}`,
    }));
  }, [livePosts, activeTab]);

  return (
    <section className="relative mx-auto w-full max-w-[1440px] px-4 sm:px-8 py-8 sm:py-10">
      {/* Header Section (1:1 Exact Figma Design) */}
      <div>
        <div className="flex items-center gap-2.5">
          <span className="h-6 sm:h-7 w-1.5 rounded-full bg-[#05A579] shrink-0" />
          <h2 className="text-xl sm:text-2xl md:text-[26px] lg:text-[28px] font-bold tracking-normal text-[#000000] leading-tight">
            Unlocking the <span className="text-[#2563EB]">Future of Real Estate Articles</span>
          </h2>
        </div>
        <p className="mt-1 pl-3.5 text-xs sm:text-[13px] text-[#64748B] font-normal">
          Stay updated with the latest property trends, investment tips, and expert market insights.
        </p>
      </div>

      {/* Category Pills (1:1 Figma Match) */}
      <div className="mt-5 sm:mt-6 flex flex-wrap items-center gap-2.5 sm:gap-3">
        {CATEGORY_TABS.map((tab) => {
          const isActive = tab === activeTab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`rounded-full px-5 sm:px-6 py-2 text-[13px] sm:text-[14px] font-medium transition-all cursor-pointer ${
                isActive
                  ? "bg-[#0088FF] text-white shadow-sm"
                  : "border border-[#BBD7FF] bg-[#F3F8FF] text-[#2563EB] hover:bg-blue-100/60"
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* 2-Card Blog Carousel with Figma-Positioned Arrow Buttons */}
      <div className="relative mt-7 sm:mt-8">
        {/* Left Floating Arrow - Vertically Centered with Top Banner */}
        <button
          type="button"
          aria-label="Previous Blog"
          onClick={() => swiperRef.current?.slidePrev()}
          className="absolute -left-3 sm:-left-4 md:-left-5 top-[110px] sm:top-[120px] md:top-[128px] -translate-y-1/2 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-[#2563EB] shadow-md hover:bg-blue-50 hover:scale-105 active:scale-95 transition-all cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4 stroke-[2.5]" />
        </button>

        {/* Right Floating Arrow - Vertically Centered with Top Banner */}
        <button
          type="button"
          aria-label="Next Blog"
          onClick={() => swiperRef.current?.slideNext()}
          className="absolute -right-3 sm:-right-4 md:-right-5 top-[110px] sm:top-[120px] md:top-[128px] -translate-y-1/2 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-[#2563EB] shadow-md hover:bg-blue-50 hover:scale-105 active:scale-95 transition-all cursor-pointer"
        >
          <ChevronRight className="h-4 w-4 stroke-[2.5]" />
        </button>

        <Swiper
          spaceBetween={24}
          slidesPerView={1}
          breakpoints={{
            768: { slidesPerView: 2, spaceBetween: 24 },
          }}
          onSwiper={(swiper) => {
            swiperRef.current = swiper;
          }}
          className="!pb-2"
        >
          {displayBlogs.map((blog, idx) => (
            <SwiperSlide key={`${blog.id}-${idx}`} className="!h-auto">
              <BlogCard {...blog} />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
};
