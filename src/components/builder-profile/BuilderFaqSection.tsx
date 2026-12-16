"use client";

import { useState } from "react";
import type { PublicSellerFaq } from "@/lib/features/seller/sellerApi";

interface BuilderFaqSectionProps {
  liveFaqs?: PublicSellerFaq[];
}

export const BuilderFaqSection = ({ liveFaqs = [] }: BuilderFaqSectionProps) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const defaultFaqs = [
    {
      q: "What documents should I check before buying a 3 BHK property?",
      a: "Verify the RERA registration, title deed, approvals, occupancy certificate (if ready), and builder documents.",
    },
    {
      q: "Can I get a home loan for a 3 BHK property?",
      a: "Yes, leading banks like SBI, HDFC, ICICI and Axis Bank offer home loans up to 80-90% of the property value subject to eligibility and verification.",
    },
    {
      q: "How do I choose the right 3 BHK apartment?",
      a: "Evaluate factors such as carpet area vs super area, floor layout, ventilation, construction status, builder track record, and social infrastructure nearby.",
    },
    {
      q: "Is a 3 BHK suitable for rental income?",
      a: "Yes, 3 BHK units in prime IT and residential hubs generate strong rental yields and attract high-profile families and corporate tenants.",
    },
    {
      q: "What should I look for during a site visit?",
      a: "Check construction quality, room dimensions, natural light, distance from key transit hubs, maintenance standards, and clubhouse amenities.",
    },
  ];

  const faqs =
    liveFaqs.length > 0
      ? liveFaqs.map((item) => ({ q: item.question, a: item.answer }))
      : defaultFaqs;

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <div className="w-full bg-white rounded-[22px] border border-slate-200/90 p-5 sm:p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)] font-poppins">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base sm:text-lg font-black text-[#1865F2] tracking-tight">
          FAQS
        </h3>
        <button
          type="button"
          className="text-xs font-bold text-[#1865F2] hover:underline cursor-pointer"
        >
          View All
        </button>
      </div>

      {/* Accordion List */}
      <div className="space-y-3">
        {faqs.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={faq.q}
              className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden transition-all shadow-2xs"
            >
              <button
                type="button"
                onClick={() => toggle(idx)}
                className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-slate-50/50 transition-colors"
              >
                <span className="text-xs sm:text-[13px] font-bold text-[#0B132B]">
                  {faq.q}
                </span>
                <span className="text-xl font-light text-slate-400 shrink-0 leading-none">
                  {isOpen ? "−" : "+"}
                </span>
              </button>

              {isOpen && (
                <div className="px-4 sm:px-5 pb-5 pt-0 text-xs text-slate-500 font-medium leading-relaxed bg-white">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
