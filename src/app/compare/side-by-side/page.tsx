"use client";

import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { propertyApi } from "@/lib/features/property/propertyApi";

interface CompareSlotProperty {
  title: string;
  location: string;
  status: string;
  image: string;
  beds?: string;
  type?: string;
  area?: string;
  floor?: string;
  builder?: string;
}

const DEFAULT_PROP1: CompareSlotProperty = {
  title: "The Terraces at Max Estate 361",
  location: "Sector 124, Noida",
  status: "Ready To Move",
  image: "/images/properties/villa-popular-figma.jpg",
  beds: "3 BHK",
  type: "Apartment",
  area: "1,621 sq.ft",
  floor: "3rd Floor",
  builder: "ATS Group",
};

const DEFAULT_PROP2: CompareSlotProperty = {
  title: "ATS Knightsbridge",
  location: "Sector 124, Noida",
  status: "Ready To Move",
  image: "/images/properties/tower-popular-figma.jpg",
  beds: "4 BHK",
  type: "Apartment",
  area: "2,450 sq.ft",
  floor: "2nd Floor",
  builder: "M3M India",
};
import { SearchHeader } from "@/components/layout/SearchHeader";
import { PostPropertyTopAnnouncement } from "@/components/post-property/PostPropertyTopAnnouncement";
import { CompareResultsHeader } from "@/components/compare/results/CompareResultsHeader";
import { CompareSeeDifferenceBar } from "@/components/compare/results/CompareSeeDifferenceBar";
import { CompareHighlightsTable } from "@/components/compare/results/CompareHighlightsTable";
import { ComparePriceTrendChart } from "@/components/compare/results/ComparePriceTrendChart";
import { ComparePricingTable } from "@/components/compare/results/ComparePricingTable";
import { CompareLocationMap } from "@/components/compare/results/CompareLocationMap";
import { CompareFacilitiesTable } from "@/components/compare/results/CompareFacilitiesTable";
import { CompareSectorPairs } from "@/components/compare/results/CompareSectorPairs";
import { ComparePropertyPickerModal } from "@/components/compare/ComparePropertyPickerModal";
import { properties as allProperties } from "@/data/properties";
import { Property } from "@/types";
import { useCompare } from "@/lib/compare";

export default function CompareSideBySidePage() {
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [activeTab, setActiveTab] = useState("highlights");
  const [isPickerModalOpen, setIsPickerModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [highlightDifferencesOnly, setHighlightDifferencesOnly] = useState(false);

  const { comparedList, toggle } = useCompare();

  const uuidCompareItems = useMemo(
    () =>
      comparedList
        .filter((p) => typeof p.id === "string" && propertyApi.isUUID(p.id))
        .slice(0, 3)
        .map((p) => {
          const firstVar = p.variants?.[0] as { id?: string } | undefined;
          return {
            listingId: String(p.id),
            variantId: firstVar?.id && propertyApi.isUUID(firstVar.id) ? firstVar.id : undefined,
          };
        })
        .filter((item): item is { listingId: string; variantId: string } => Boolean(item.variantId)),
    [comparedList]
  );

  const { data: compareMatrix = [] } = useQuery<Array<Record<string, unknown>>>({
    queryKey: ["compare-properties", uuidCompareItems],
    enabled: uuidCompareItems.length >= 2,
    retry: false,
    queryFn: async () => {
      try {
        const res = await propertyApi.compareProperties(uuidCompareItems);
        const raw = res?.data;
        if (Array.isArray(raw)) return raw;
        if (raw && Array.isArray(raw.data)) return raw.data;
        if (raw && Array.isArray(raw.listings)) return raw.listings;
        if (raw && Array.isArray(raw.properties)) return raw.properties;
        return [];
      } catch {
        return [];
      }
    },
  });

  const [manualProp1, setManualProp1] = useState<CompareSlotProperty | null>(null);
  const [manualProp2, setManualProp2] = useState<CompareSlotProperty | null>(null);

  const mapComparedToSlot = (item: Property | undefined, apiItem: Record<string, unknown> | undefined, fallback: CompareSlotProperty): CompareSlotProperty => {
    if (!item && !apiItem) return fallback;
    const propTitle = (apiItem?.title as string) || item?.title || fallback.title;
    const propCity = (apiItem?.city as string) || item?.city;
    const propLoc = item?.location || propCity || fallback.location;
    return {
      title: propTitle,
      location: propLoc,
      status: item?.verifiedText || "Ready To Move",
      image: item?.images?.[0] || fallback.image,
      beds: item?.beds || fallback.beds,
      type: (apiItem?.propertyType as string) || item?.type || fallback.type,
      area: item?.area || fallback.area,
      floor: item?.floor || fallback.floor,
      builder: item?.dealerName || fallback.builder,
    };
  };

  const prop1: CompareSlotProperty =
    manualProp1 ??
    mapComparedToSlot(comparedList[0], compareMatrix[0], DEFAULT_PROP1);

  const prop2: CompareSlotProperty =
    manualProp2 ??
    mapComparedToSlot(comparedList[1], compareMatrix[1], DEFAULT_PROP2);

  const [targetSlot, setTargetSlot] = useState<number>(1);

  const handleSelectProperty = (newProp: Property) => {
    const updated: CompareSlotProperty = {
      title: newProp.title,
      location: newProp.location,
      status: "Ready To Move",
      image: newProp.images?.[0] || "/images/properties/tower-popular-figma.jpg",
      beds: newProp.beds || "3 BHK",
      type: newProp.type || "Apartment",
      area: "2,100 sq.ft",
      floor: "6th Floor",
      builder: "Roofin Verified",
    };
    if (targetSlot === 0) {
      setManualProp1(updated);
    } else {
      setManualProp2(updated);
    }
    toggle(newProp);
    setIsPickerModalOpen(false);
  };

  return (
    <main className="min-h-screen bg-[#FDFEFE] font-poppins pb-16">
      {/* 1. Top Announcement Header Bar */}
      {showAnnouncement && (
        <PostPropertyTopAnnouncement onClose={() => setShowAnnouncement(false)} />
      )}

      {/* 2. Unified SearchHeader with Compare Variant matching Figma */}
      <SearchHeader variant="compare" hasAnnouncement={showAnnouncement} />

      {/* 3. Main Compare Title & 3 Comparison Slots (Property 1 = Property 2 = Add Another Property) */}
      <CompareResultsHeader
        properties={[prop1, prop2]}
        onAddProperty={() => {
          setTargetSlot(1);
          setIsPickerModalOpen(true);
        }}
        onChangeProperty={(idx) => {
          setTargetSlot(idx);
          setIsPickerModalOpen(true);
        }}
        onRemoveProperty={(idx) => {
          if (idx === 1) {
            setManualProp2({
              title: "Godrej Woods",
              location: "Sector 43, Noida",
              status: "Ready To Move",
              image: "/images/properties/modern-white-penthouse.jpg",
            });
          }
        }}
      />

      {/* 4. See The Difference Search Input + 3 Quick Filter Tabs */}
      <CompareSeeDifferenceBar
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          const element = document.getElementById(tab);
          if (element) {
            element.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }}
        onSearch={(query) => {
          setSearchQuery(query);
          if (query.trim()) {
            const facilitiesEl = document.getElementById("facilities");
            if (facilitiesEl) {
              facilitiesEl.scrollIntoView({ behavior: "smooth", block: "start" });
            }
          }
        }}
        highlightDifferencesOnly={highlightDifferencesOnly}
        onToggleDifferences={() => setHighlightDifferencesOnly((prev) => !prev)}
      />

      {/* 5. Section 1: Highlights Table Matrix */}
      <div id="highlights">
        <CompareHighlightsTable
          prop1={prop1}
          prop2={prop2}
          highlightDifferencesOnly={highlightDifferencesOnly}
        />
      </div>

      {/* 6. Section 2: AVG. PROPERTY RATE Price Trend Chart */}
      <div id="price">
        <ComparePriceTrendChart />
      </div>

      {/* 7. Section 3: Pricings Com Matrix */}
      <ComparePricingTable prop1={prop1} prop2={prop2} />

      {/* 8. Section 4: Interactive Location Map with Pins & Amenities Legend */}
      <CompareLocationMap />

      {/* 9. Section 5: Facilities 22-Checklist with Sky Blue Column Highlight */}
      <div id="facilities">
        <CompareFacilitiesTable prop1={prop1} prop2={prop2} searchQuery={searchQuery} />
      </div>

      {/* 10. Section 6: COMPARE SECTOR 124 & 120 Grid */}
      <CompareSectorPairs
        onComparePair={(pair) => {
          setManualProp1({
            title: pair.prop1.title,
            location: pair.prop1.location,
            status: pair.prop1.status,
            image: pair.prop1.image,
          });
          setManualProp2({
            title: pair.prop2.title,
            location: pair.prop2.location,
            status: pair.prop2.status,
            image: pair.prop2.image,
          });
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />

      {/* Property Picker Modal */}
      <ComparePropertyPickerModal
        isOpen={isPickerModalOpen}
        onClose={() => setIsPickerModalOpen(false)}
        properties={allProperties}
        onSelectProperty={handleSelectProperty}
        selectedIds={[prop1.title, prop2.title]}
      />
    </main>
  );
}
