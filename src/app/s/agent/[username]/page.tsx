"use client";

import { useState, use, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { TopAnnouncementBar } from "@/components/layout/TopAnnouncementBar";
import { SearchHeader } from "@/components/layout/SearchHeader";
import { BrokerHeroSection } from "@/components/broker-profile/BrokerHeroSection";
import { BrokerHighlightsRow } from "@/components/broker-profile/BrokerHighlightsRow";
import { BrokerTabs } from "@/components/broker-profile/BrokerTabs";
import { BrokerPostedProperties } from "@/components/broker-profile/BrokerPostedProperties";
import { BrokerRecentPosts } from "@/components/broker-profile/BrokerRecentPosts";
import { BrokerVideosSection } from "@/components/broker-profile/BrokerVideosSection";
import { BrokerAboutSection } from "@/components/broker-profile/BrokerAboutSection";
import { BrokerSidebar } from "@/components/broker-profile/BrokerSidebar";
import {
  sellerApi,
  resolveSellerImageUrl,
  type SellerProfile,
  type PublicSellerFaq,
  type PublicBlogPost,
} from "@/lib/features/seller/sellerApi";
import { propertyApi, type ApiProperty } from "@/lib/features/property/propertyApi";
import { mapApiPropertyToUi } from "@/lib/features/property/propertyAdapter";

interface AgentProfilePageProps {
  params: Promise<{ username: string }>;
}

function extractSellerProfile(res: unknown): SellerProfile | null {
  if (!res || typeof res !== "object") return null;
  const obj = res as Record<string, unknown>;
  const data = (obj.data && typeof obj.data === "object" ? obj.data : obj) as Record<string, unknown>;
  if (data.seller && typeof data.seller === "object") {
    return data.seller as SellerProfile;
  }
  return data as unknown as SellerProfile;
}

function extractSellerFaqs(res: unknown): PublicSellerFaq[] {
  if (Array.isArray(res)) return res as PublicSellerFaq[];
  if (res && typeof res === "object") {
    const obj = res as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data as PublicSellerFaq[];
    if (obj.data && typeof obj.data === "object") {
      const inner = obj.data as Record<string, unknown>;
      if (Array.isArray(inner.data)) return inner.data as PublicSellerFaq[];
      if (Array.isArray(inner.faqs)) return inner.faqs as PublicSellerFaq[];
    }
  }
  return [];
}

export default function AgentProfilePage({ params }: AgentProfilePageProps) {
  const { username } = use(params);
  const decodedSlug = decodeURIComponent(username || "");
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  const { data: sellerData = null } = useQuery<SellerProfile | null>({
    queryKey: ["public-seller", decodedSlug],
    enabled: Boolean(decodedSlug),
    retry: false,
    queryFn: async () => {
      try {
        const res = await sellerApi.getPublicProfile(decodedSlug);
        return extractSellerProfile(res);
      } catch {
        return null;
      }
    },
  });

  const { data: sellerFaqs = [] } = useQuery<PublicSellerFaq[]>({
    queryKey: ["public-seller-faqs", decodedSlug],
    enabled: Boolean(decodedSlug),
    retry: false,
    queryFn: async () => {
      try {
        const res = await sellerApi.getPublicSellerFaqs(decodedSlug);
        return extractSellerFaqs(res).filter((f) => f.isActive !== false);
      } catch {
        return [];
      }
    },
  });

  const { data: sellerBlogPosts = [] } = useQuery<PublicBlogPost[]>({
    queryKey: ["public-seller-blogs", decodedSlug],
    enabled: Boolean(decodedSlug),
    retry: false,
    queryFn: async () => {
      try {
        const res = await sellerApi.listPublicBlogPosts({
          seller: sellerData?.slug || decodedSlug,
          limit: 20,
        });
        const raw = res?.data;
        if (Array.isArray(raw)) return raw;
        if (raw && Array.isArray(raw.data)) return raw.data;
        return [];
      } catch {
        return [];
      }
    },
  });

  const { data: allPublicProperties = [], isSuccess: propertiesLoaded } = useQuery<ApiProperty[]>({
    queryKey: ["public-seller-properties", decodedSlug, sellerData?.id ?? ""],
    enabled: Boolean(sellerData?.id || decodedSlug),
    retry: false,
    queryFn: async () => {
      const res = await propertyApi.getProperties({ limit: 50 });
      const raw = res?.data?.data;
      return Array.isArray(raw) ? raw : [];
    },
  });

  const sellerProperties = useMemo(() => {
    const filtered = allPublicProperties.filter((p) => {
      if (sellerData?.id && p.seller?.id === sellerData.id) return true;
      if (sellerData?.slug && p.seller?.slug === sellerData.slug) return true;
      return p.seller?.slug === decodedSlug;
    });
    return filtered.map(mapApiPropertyToUi);
  }, [allPublicProperties, sellerData, decodedSlug]);

  const resolvedName =
    sellerData?.organization?.name ||
    sellerData?.name ||
    (sellerData?.user?.person
      ? [sellerData.user.person.firstName, sellerData.user.person.lastName]
          .filter(Boolean)
          .join(" ")
      : undefined);

  const resolvedCover = resolveSellerImageUrl(sellerData?.coverUrl, "");
  const resolvedAvatar = resolveSellerImageUrl(
    sellerData?.logoUrl || sellerData?.user?.person?.avatarUrl,
    "/broker/jitender_figma_transparent.png"
  );
  const resolvedPhone =
    sellerData?.contactPhone || sellerData?.user?.phone || "+91 98765 43210";
  const resolvedLocation =
    [sellerData?.city, sellerData?.state].filter(Boolean).join(", ") ||
    "Noida, Greater Noida, Ghaziabad";
  const listingCount = sellerData?._count?.properties ?? (sellerData ? sellerProperties.length : undefined);

  return (
    <div className="min-h-screen flex flex-col font-poppins bg-[#F8FAFC]">
      
      {/* 1. Top Announcement Bar */}
      {showAnnouncement && (
        <TopAnnouncementBar isFixed={false} onClose={() => setShowAnnouncement(false)} />
      )}

      {/* 2. Full-Bleed (Edge to Edge 100vw) Top Mesh Background Section */}
      <div 
        className="w-full relative pt-3 pb-24 sm:pb-28 overflow-hidden"
        style={{
          background: resolvedCover
            ? `url(${resolvedCover}) center/cover no-repeat`
            : "linear-gradient(90deg, #B5F2E3 0%, #BCE7FD 50%, #A9C7FA 100%)",
        }}
      >
        {/* Mint / Emerald green ambient glow on the left */}
        {!resolvedCover && (
          <>
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_18%_55%,rgba(16,185,129,0.5)_0%,rgba(52,211,153,0.3)_30%,transparent_65%)] pointer-events-none" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_86%_38%,rgba(29,78,216,0.85)_0%,rgba(37,99,235,0.5)_35%,transparent_70%)] pointer-events-none" />
            <div className="absolute inset-0 opacity-25 bg-[linear-gradient(to_right,rgba(255,255,255,0.7)_1.5px,transparent_1.5px),linear-gradient(to_bottom,rgba(255,255,255,0.7)_1.5px,transparent_1.5px)] bg-[size:32px_32px] pointer-events-none" />
          </>
        )}

        {/* Global Search Header inside top mesh banner */}
        <div className="w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 mb-12 sm:mb-16 relative z-30">
          <SearchHeader className="!relative !top-0 !left-auto !right-auto !px-0 pointer-events-auto" />
        </div>

        {/* Add Cover page button floating at bottom-right of full-width banner */}
        <div className="w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 flex justify-end relative z-10">
          <button
            type="button"
            className="px-4 py-2 bg-[#1865F2] hover:bg-[#1250C4] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-[0_4px_14px_rgba(24,101,242,0.45)] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Cover page</span>
          </button>
        </div>
      </div>

      {/* 3. Main Content Area Overlapping the Top Gradient Banner */}
      <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 -mt-16 sm:-mt-20 pb-16 relative z-20">
        
        {/* Profile Hero Card */}
        <BrokerHeroSection
          name={resolvedName}
          role={sellerData?.headline}
          avatarUrl={resolvedAvatar}
          isVerified={sellerData ? sellerData.verificationStatus === "VERIFIED" : true}
          followers={sellerData?._count?.followers}
          listingCount={listingCount}
          phone={resolvedPhone}
          sellerId={sellerData?.id}
          experience={
            sellerData?.experienceYears
              ? `${sellerData.experienceYears}+ Years`
              : undefined
          }
          rating={sellerData?.averageRating ? Number(sellerData.averageRating) : undefined}
          reviewCount={sellerData?.ratingCount || undefined}
          operatingIn={resolvedLocation}
        />

        {/* Separate Standalone Highlights Metrics Card */}
        <BrokerHighlightsRow
          responseTimeMinutes={sellerData?.responseTimeMinutes}
          happyClientsCount={sellerData?.happyClientsCount}
          listingCount={listingCount}
          officeAddress={
            [sellerData?.addressLine, sellerData?.city, sellerData?.pincode]
              .filter(Boolean)
              .join(", ") || undefined
          }
        />

        {/* Two-Column Layout: Left (3/4 = 75%) | Right Sidebar (1/4 = 25%) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-start mt-6">
          
          {/* Left Main Content (9 of 12 cols = 3/4) */}
          <div className="lg:col-span-9">
            
            {/* Single White Container Card Wrapping ALL Left Content */}
            <div className="bg-white rounded-[12px] border border-[#D8E6FC] shadow-[0_4px_24px_rgba(0,0,0,0.03)] p-5 sm:p-6 space-y-6">
              <BrokerTabs activeTab={activeTab} onTabChange={setActiveTab} />

              {/* Dynamic Content Based on Tab */}
              {activeTab === "overview" && (
                <>
                  <BrokerPostedProperties
                    title={`Posted Properties (${sellerData ? sellerProperties.length : 120})`}
                    limit={3}
                    liveProperties={sellerProperties}
                    isLoadedFromApi={Boolean(sellerData && propertiesLoaded)}
                    sellerPhone={resolvedPhone}
                  />
                  <div className="pt-3 border-t border-slate-100">
                    <BrokerRecentPosts livePosts={sellerBlogPosts} />
                  </div>
                </>
              )}
              {activeTab === "videos" && <BrokerVideosSection />}
              {(activeTab === "properties-listed" || activeTab === "listed-properties") && (
                <BrokerPostedProperties
                  title="Properties Listed"
                  liveProperties={sellerProperties}
                  isLoadedFromApi={Boolean(sellerData && propertiesLoaded)}
                  sellerPhone={resolvedPhone}
                />
              )}
              {activeTab === "about" && (
                <BrokerAboutSection
                  name={resolvedName}
                  about={sellerData?.about}
                  specializations={sellerData?.specializations}
                  languages={sellerData?.languages}
                  experienceYears={sellerData?.experienceYears}
                  slug={sellerData?.slug || decodedSlug}
                />
              )}
              {activeTab === "post" && (
                <BrokerRecentPosts isFullGrid={true} livePosts={sellerBlogPosts} />
              )}
            </div>

          </div>

          {/* Right Sidebar (3 of 12 cols = 1/4) - Sticky on Scroll */}
          <div className="lg:col-span-3 sticky top-6 self-start">
            <BrokerSidebar
              name={resolvedName}
              phone={resolvedPhone}
              reraNumber={sellerData?.reraNumber}
              operatingTerritory={resolvedLocation}
              faqs={sellerFaqs}
            />
          </div>

        </div>

      </main>
    </div>
  );
}
