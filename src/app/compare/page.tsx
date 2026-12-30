"use client";

import { useMemo, useState } from "react";
import { SearchHeader } from "@/components/layout/SearchHeader";
import { PostPropertyTopAnnouncement } from "@/components/post-property/PostPropertyTopAnnouncement";
import { CompareHero } from "@/components/compare/CompareHero";
import { CompareCtaBanner } from "@/components/compare/CompareCtaBanner";
import { CompareFeatureStrip } from "@/components/compare/CompareFeatureStrip";
import { CompareHowItWorks } from "@/components/compare/CompareHowItWorks";
import { CompareWhySection } from "@/components/compare/CompareWhySection";
import { CompareByBuilder } from "@/components/compare/CompareByBuilder";
import { CompareLikedPairs, ComparePair } from "@/components/compare/CompareLikedPairs";
import { CompareModal } from "@/components/compare/CompareModal";
import { ComparePropertyPickerModal } from "@/components/compare/ComparePropertyPickerModal";
import { FloatingCompareBar } from "@/components/compare/FloatingCompareBar";
import { useCompare, setComparedProperties } from "@/lib/compare";
import { usePropertiesQuery } from "@/lib/features/property/propertyHooks";
import { mapApiPropertyToUi } from "@/lib/features/property/propertyAdapter";
import { properties as allProperties } from "@/data/properties";
import { Property } from "@/types";

import { useRouter } from "next/navigation";

export default function ComparePage() {
  const router = useRouter();
  const { comparedList, toggle: toggleCompare, remove: removeCompared, clearAll } = useCompare();
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [isPickerModalOpen, setIsPickerModalOpen] = useState(false);
  const { data: apiListRes } = usePropertiesQuery({ limit: 12 });
  const liveProperties = useMemo(() => {
    const mapped = (apiListRes?.data?.data ?? []).map(mapApiPropertyToUi);
    return mapped.length > 0 ? mapped : allProperties;
  }, [apiListRes]);

  const defaultComparedProperties: Property[] = [
    allProperties[0] || {
      images: ["/images/properties/villa-popular-figma.jpg"],
      verifiedText: "Verified Deal",
      chips: ["3 BHK Apartments"],
      infoChips: [
        { value: "3,200", label: "Sq. Ft", Icon: "/icon/location.png" },
        { value: "60%", label: "Amenities", Icon: "/icon/Frame.png" },
        { value: "Ready", label: "To Move", Icon: "/icon/Group.png" },
      ],
      title: "The Terraces at Max Estate 361",
      phone: "+91 98765 43210",
      location: "Sector 124, Noida",
      price: "₹1.25 Cr",
      originalPrice: "₹1.58 Cr",
      city: "Noida",
      type: "Apartment",
      beds: "3",
    },
    allProperties[1] || {
      images: ["/images/properties/tower-popular-figma.jpg"],
      verifiedText: "Verified Deal",
      chips: ["4 BHK Apartments"],
      infoChips: [
        { value: "4,500", label: "Sq. Ft", Icon: "/icon/location.png" },
        { value: "60%", label: "Amenities", Icon: "/icon/Frame.png" },
        { value: "Ready", label: "To Move", Icon: "/icon/Group.png" },
      ],
      title: "ATS Knightsbridge",
      phone: "+91 98765 43210",
      location: "Sector 124, Noida",
      price: "₹1.58 Cr",
      originalPrice: "₹1.95 Cr",
      city: "Noida",
      type: "Apartment",
      beds: "4",
    },
  ];

  const [manualComparedProperties, setManualComparedProperties] = useState<Property[] | null>(null);
  const comparedProperties =
    manualComparedProperties ?? (comparedList.length > 0 ? comparedList : defaultComparedProperties);

  const handleAddProperty = () => {
    setIsPickerModalOpen(true);
  };

  const handleSelectProperty = (newProp: Property) => {
    toggleCompare(newProp);
    setManualComparedProperties((prev) => {
      const current = prev ?? comparedProperties;
      if (current.some((p) => p.title === newProp.title)) return current;
      if (current.length >= 3) {
        return [...current.slice(0, 2), newProp];
      }
      return [...current, newProp];
    });
    setIsCompareModalOpen(true);
  };

  const handleRemoveProperty = (indexToRemove: number) => {
    const target = comparedProperties[indexToRemove];
    if (target) {
      removeCompared(target.id || target.title);
    }
    setManualComparedProperties((prev) =>
      (prev ?? comparedProperties).filter((_, idx) => idx !== indexToRemove)
    );
  };

  const handleComparePair = (pair: ComparePair) => {
    const prop1Obj: Property = {
      id: pair.prop1.id,
      images: [pair.prop1.image],
      verifiedText: "Verified Deal",
      chips: [pair.prop1.bhk],
      infoChips: [
        { value: pair.prop1.area, label: "Sq. Ft", Icon: "/icon/location.png" },
        { value: "60%", label: "Amenities", Icon: "/icon/Frame.png" },
        { value: pair.prop1.status, label: "Status", Icon: "/icon/Group.png" },
      ],
      title: pair.prop1.title,
      phone: "+91 98765 43210",
      location: pair.prop1.location,
      price: pair.prop1.price,
      city: "Noida",
      type: "Apartment",
      beds: pair.prop1.bhk,
      ...(pair.prop1.variantId ? { variants: [{ id: pair.prop1.variantId }] as Property["variants"] } : {}),
    };

    const prop2Obj: Property = {
      id: pair.prop2.id,
      images: [pair.prop2.image],
      verifiedText: "Verified Deal",
      chips: [pair.prop2.bhk],
      infoChips: [
        { value: pair.prop2.area, label: "Sq. Ft", Icon: "/icon/location.png" },
        { value: "60%", label: "Amenities", Icon: "/icon/Frame.png" },
        { value: pair.prop2.status, label: "Status", Icon: "/icon/Group.png" },
      ],
      title: pair.prop2.title,
      phone: "+91 98765 43210",
      location: pair.prop2.location,
      price: pair.prop2.price,
      city: "Noida",
      type: "Apartment",
      beds: pair.prop2.bhk,
      ...(pair.prop2.variantId ? { variants: [{ id: pair.prop2.variantId }] as Property["variants"] } : {}),
    };

    setComparedProperties([prop1Obj, prop2Obj]);
    setManualComparedProperties([prop1Obj, prop2Obj]);
    router.push("/compare/side-by-side");
  };

  const [showAnnouncement, setShowAnnouncement] = useState(true);

  return (
    <main className="min-h-screen bg-white font-poppins">
      {/* 1. Top Announcement Bar */}
      {showAnnouncement && (
        <PostPropertyTopAnnouncement onClose={() => setShowAnnouncement(false)} />
      )}

      {/* 2. Top Header Navigation */}
      <SearchHeader hasAnnouncement={showAnnouncement} />

      {/* 3. Hero Section (Heading, Description, ADD PROPERTY, Experts, Overlapping Property Cards) */}
      <CompareHero onAddProperty={() => setIsPickerModalOpen(true)} />

      {/* 4. Ready To Explore Dark Navy CTA Banner */}
      <CompareCtaBanner onStartComparing={() => router.push("/compare/side-by-side")} />

      {/* 5. 4-Feature Icons Strip (Compare Details, Save Time, Confident Decisions, Share with Family) */}
      <CompareFeatureStrip />

      {/* 6. How It Works Section (4 Simple Steps + Highlighted Card Visual) */}
      <CompareHowItWorks onStartComparing={() => router.push("/compare/side-by-side")} />

      {/* 7. Why Compare on Roofin (See The Biggest Picture 4 Cards Grid) */}
      <CompareWhySection />

      {/* 8. Compare By Builder (DLF, Godrej, Tata, ATS, Sobha) */}
      <CompareByBuilder />

      {/* 9. Compare What You Have Liked (2x2 Dual Property Cards with Compare ↗ Action) */}
      <CompareLikedPairs onComparePair={handleComparePair} />

      {/* 10. Interactive Side-By-Side Comparison Modal */}
      <CompareModal
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
        selectedProperties={comparedProperties}
        onAddProperty={() => setIsPickerModalOpen(true)}
        onRemoveProperty={handleRemoveProperty}
      />

      {/* 11. Property Selection Picker Modal (Matching Figma 1:1) */}
      <ComparePropertyPickerModal
        isOpen={isPickerModalOpen}
        onClose={() => setIsPickerModalOpen(false)}
        properties={liveProperties}
        onSelectProperty={handleSelectProperty}
        selectedIds={comparedProperties.map((p) => p.title)}
        selectedProperties={comparedProperties}
        onRemoveProperty={handleRemoveProperty}
        onReset={() => {
          clearAll();
          setManualComparedProperties([]);
        }}
      />

      {/* 12. Floating Compare Dock Bar */}
      <FloatingCompareBar onOpenCompareModal={() => setIsCompareModalOpen(true)} />
    </main>
  );
}
