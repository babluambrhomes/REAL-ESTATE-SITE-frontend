"use client";

import { useState, useMemo } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { TopAnnouncementBar } from "@/components/layout/TopAnnouncementBar";
import { SearchHeader } from "@/components/layout/SearchHeader";

import { BuilderProfileHeader } from "@/components/builder-profile/BuilderProfileHeader";
import { BuilderTrustAndStats } from "@/components/builder-profile/BuilderTrustAndStats";
import { BuilderNavTabs } from "@/components/builder-profile/BuilderNavTabs";
import { BuilderProjectsSection } from "@/components/builder-profile/BuilderProjectsSection";
import { BuilderSidebarLeadForm } from "@/components/builder-profile/BuilderSidebarLeadForm";
import { BuilderTrackRecord } from "@/components/builder-profile/BuilderTrackRecord";
import { BuilderConstructionProgress } from "@/components/builder-profile/BuilderConstructionProgress";
import { BuilderAboutDetails } from "@/components/builder-profile/BuilderAboutDetails";
import { BuilderReviewsSection } from "@/components/builder-profile/BuilderReviewsSection";
import { BuilderFaqSection } from "@/components/builder-profile/BuilderFaqSection";
import {
  sellerApi,
  resolveSellerImageUrl,
  type SellerProfile,
  type PublicSellerFaq,
} from "@/lib/features/seller/sellerApi";
import { propertyApi, type ApiProperty } from "@/lib/features/property/propertyApi";
import { mapApiPropertyToUi } from "@/lib/features/property/propertyAdapter";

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

export default function SingleBuilderProfilePage() {
  const params = useParams<{ id?: string; username?: string }>();
  const slug = decodeURIComponent(params?.username || params?.id || "");
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  const { data: sellerData = null } = useQuery<SellerProfile | null>({
    queryKey: ["public-builder", slug],
    enabled: Boolean(slug),
    retry: false,
    queryFn: async () => {
      try {
        const res = await sellerApi.getPublicProfile(slug);
        return extractSellerProfile(res);
      } catch {
        return null;
      }
    },
  });

  const { data: sellerFaqs = [] } = useQuery<PublicSellerFaq[]>({
    queryKey: ["public-builder-faqs", slug],
    enabled: Boolean(slug),
    retry: false,
    queryFn: async () => {
      try {
        const res = await sellerApi.getPublicSellerFaqs(slug);
        return extractSellerFaqs(res).filter((f) => f.isActive !== false);
      } catch {
        return [];
      }
    },
  });

  const { data: allPublicProperties = [], isSuccess: propertiesLoaded } = useQuery<ApiProperty[]>({
    queryKey: ["public-builder-properties", slug, sellerData?.id ?? ""],
    enabled: Boolean(sellerData?.id || slug),
    retry: false,
    queryFn: async () => {
      const res = await propertyApi.getProperties({ limit: 50 });
      const raw = res?.data?.data;
      return Array.isArray(raw) ? raw : [];
    },
  });

  const builderProperties = useMemo(() => {
    const filtered = allPublicProperties.filter((p) => {
      if (sellerData?.id && p.seller?.id === sellerData.id) return true;
      if (sellerData?.slug && p.seller?.slug === sellerData.slug) return true;
      return p.seller?.slug === slug;
    });
    return filtered.map(mapApiPropertyToUi);
  }, [allPublicProperties, sellerData, slug]);

  const builderName =
    sellerData?.organization?.name ||
    sellerData?.name ||
    (sellerData?.user?.person
      ? [sellerData.user.person.firstName, sellerData.user.person.lastName]
          .filter(Boolean)
          .join(" ")
      : undefined);

  const coverSrc = resolveSellerImageUrl(sellerData?.coverUrl, "") || undefined;
  const logoSrc = resolveSellerImageUrl(sellerData?.logoUrl, "") || undefined;
  const locationText =
    [sellerData?.city, sellerData?.state].filter(Boolean).join(", ") || undefined;
  const locationChips = [sellerData?.city, sellerData?.state].filter(
    (item): item is string => Boolean(item)
  );
  const projectCountNum = sellerData?._count?.properties ?? (sellerData ? builderProperties.length : undefined);
  const phone = sellerData?.contactPhone || sellerData?.user?.phone || undefined;

  return (
    <div className="min-h-screen bg-[#F0F6FF] relative flex flex-col font-poppins overflow-x-clip">
      {/* Soft Ambient Figma Glow Background */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-10%,rgba(219,234,254,0.6),rgba(240,246,255,0.9))] pointer-events-none z-0" />

      <div className="relative z-10 flex flex-col min-h-screen">
        {/* 1. Top Announcement Bar */}
        {showAnnouncement && (
          <TopAnnouncementBar
            isFixed={false}
            onClose={() => setShowAnnouncement(false)}
          />
        )}

        {/* 2. Global Unified Header */}
        <SearchHeader hasAnnouncement={showAnnouncement} />

        {/* Dynamic Spacer so fixed header never overlaps content underneath */}
        <div
          className={cn(
            "w-full transition-all duration-200",
            showAnnouncement ? "h-[85px] sm:h-[95px]" : "h-[65px] sm:h-[75px]"
          )}
        />

        {/* Main Content Area */}
        <main className="flex-1 pb-16">
          {/* 3. Hero Cover, Logo, Title, Verification, Actions */}
          <BuilderProfileHeader
            name={builderName}
            subtitle={sellerData?.headline || sellerData?.organization?.description}
            founded={
              sellerData?.organization?.yearEstablished
                ? `Founded ${sellerData.organization.yearEstablished}`
                : undefined
            }
            projectsCount={
              projectCountNum !== undefined ? `${projectCountNum}+ Projects Listed` : undefined
            }
            locations={locationText}
            coverSrc={coverSrc}
            logoSrc={logoSrc}
            phone={phone}
            isVerified={sellerData ? sellerData.verificationStatus === "VERIFIED" : true}
          />

          {/* 4. Roofin Trust Score & Location Presence Stats */}
          <BuilderTrustAndStats
            locations={locationChips.length > 0 ? locationChips : undefined}
            projectsCount={projectCountNum}
            isReraVerified={sellerData ? Boolean(sellerData.reraNumber) : true}
          />

          {/* 5. Sticky Navigation Tabs Strip */}
          <BuilderNavTabs
            activeTab={activeTab}
            onTabChange={(tabId) => setActiveTab(tabId)}
          />

          {/* 6. Main 2-Column Content Layout */}
          <div className="w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Left Main Column */}
              <div id="builder-left-content-column" className="lg:col-span-8 w-full flex flex-col space-y-6">
                
                {/* 1. Overview Tab -> All sections stacked */}
                {activeTab === "overview" && (
                  <div className="w-full flex flex-col space-y-6">
                    <BuilderProjectsSection
                      liveProperties={builderProperties}
                      isLoadedFromApi={Boolean(sellerData && propertiesLoaded)}
                      phone={phone}
                    />
                    <BuilderTrackRecord />
                    <BuilderConstructionProgress />
                    <BuilderAboutDetails
                      name={builderName}
                      about={sellerData?.about || sellerData?.organization?.description}
                      email={sellerData?.contactEmail || sellerData?.user?.email}
                      website={sellerData?.organization?.website}
                    />
                    <BuilderReviewsSection />
                    <BuilderFaqSection liveFaqs={sellerFaqs} />
                  </div>
                )}

                {/* 2. Projects Tab */}
                {activeTab === "projects" && (
                  <div className="w-full">
                    <BuilderProjectsSection
                      liveProperties={builderProperties}
                      isLoadedFromApi={Boolean(sellerData && propertiesLoaded)}
                      phone={phone}
                    />
                  </div>
                )}

                {/* 3. Delivery Track Record Tab */}
                {activeTab === "delivery" && (
                  <div className="w-full space-y-3">
                    <h2 className="text-lg sm:text-xl font-black text-[#0B132B] px-1">
                      Delivery Track Record
                    </h2>
                    <BuilderTrackRecord />
                  </div>
                )}

                {/* 4. Construction Updates Tab */}
                {activeTab === "construction" && (
                  <div className="w-full space-y-3">
                    <h2 className="text-lg sm:text-xl font-black text-[#0B132B] px-1">
                      Construction Updates
                    </h2>
                    <BuilderConstructionProgress />
                  </div>
                )}

                {/* 5. About Tab */}
                {activeTab === "about" && (
                  <div className="w-full space-y-3">
                    <h2 className="text-lg sm:text-xl font-black text-[#0B132B] px-1">
                      About
                    </h2>
                    <BuilderAboutDetails
                      name={builderName}
                      about={sellerData?.about || sellerData?.organization?.description}
                      email={sellerData?.contactEmail || sellerData?.user?.email}
                      website={sellerData?.organization?.website}
                    />
                  </div>
                )}

                {/* 6. Reviews Tab */}
                {activeTab === "reviews" && (
                  <div className="w-full space-y-3">
                    <h2 className="text-lg sm:text-xl font-black text-[#0B132B] px-1">
                      Reviews
                    </h2>
                    <BuilderReviewsSection />
                  </div>
                )}

                {/* 7. Q&A / FAQs Tab */}
                {activeTab === "qa" && (
                  <div className="w-full space-y-3">
                    <h2 className="text-lg sm:text-xl font-black text-[#0B132B] px-1">
                      FAQS & Inquiries
                    </h2>
                    <BuilderFaqSection liveFaqs={sellerFaqs} />
                  </div>
                )}

              </div>

              {/* Right Column (Col 4): Sticky Sidebar */}
              <div id="builder-right-sticky-sidebar" className="lg:col-span-4 sticky top-4 self-start space-y-4">
                <BuilderSidebarLeadForm
                  sellerId={sellerData?.id}
                  builderName={builderName}
                />
              </div>

            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
