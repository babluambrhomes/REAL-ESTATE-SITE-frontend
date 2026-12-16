"use client";

import { ShieldCheck, Clock, Users, Award, Mail, Globe } from "lucide-react";

interface BuilderAboutDetailsProps {
  name?: string;
  about?: string | null;
  email?: string | null;
  website?: string | null;
}

export const BuilderAboutDetails = ({
  name = "ReverseEXP Pvt. Ltd.",
  about,
  email = "Sales@Reverseexp.Com",
  website = "https://www.Reverseexp.com",
}: BuilderAboutDetailsProps) => {
  const highlights = [
    {
      title: "RERA Verified",
      sub: "All listed Projects Are Legally Verified",
      icon: ShieldCheck,
      color: "text-[#00D1FF] bg-[#E6FAFE]",
    },
    {
      title: "Timely Delivery",
      sub: "All listed Projects Are Legally Verified",
      icon: Clock,
      color: "text-[#00B368] bg-[#E6F9F0]",
    },
    {
      title: "Customer First",
      sub: "All listed Projects Are Legally Verified",
      icon: Users,
      color: "text-[#F59E0B] bg-[#FEF3C7]",
    },
    {
      title: "Quality Construction",
      sub: "All listed Projects Are Legally Verified",
      icon: Award,
      color: "text-[#8B5CF6] bg-[#F3E8FF]",
    },
  ];

  return (
    <div className="w-full bg-white rounded-[24px] border border-slate-200/90 p-5 sm:p-6 shadow-[0_6px_25px_rgba(0,0,0,0.04)] font-poppins">
      <h3 className="text-base sm:text-lg font-black text-[#1865F2] mb-3 tracking-tight">
        About
      </h3>

      <p className="text-xs sm:text-[13px] text-slate-600 font-medium leading-relaxed whitespace-pre-line">
        {about ||
          `${name} is a RERA-verified real estate developer known for quality construction, transparent dealings, and timely project delivery. The company delivers residential and commercial projects across prime locations with a strong focus on customer satisfaction and long-term value.`}
      </p>

      {/* 4 Feature Grid Boxes (Figma 1:1: 3 cards top row, 1 card centered below) */}
      <div className="my-5 space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
          {highlights.slice(0, 3).map((h) => {
            const IconComp = h.icon;
            return (
              <div
                key={h.title}
                className="p-3.5 rounded-2xl border border-slate-200/80 bg-white flex items-center gap-3 shadow-2xs"
              >
                <div className={`w-9 h-9 rounded-xl ${h.color} flex items-center justify-center shrink-0`}>
                  <IconComp className="w-4.5 h-4.5 stroke-[2.5]" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-black text-[#0B132B]">{h.title}</h4>
                  <p className="text-[10px] text-slate-400 font-medium mt-0.5 truncate">
                    {h.sub}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* 4th Card Centered */}
        <div className="flex justify-center">
          {highlights.slice(3, 4).map((h) => {
            const IconComp = h.icon;
            return (
              <div
                key={h.title}
                className="w-full sm:w-[350px] p-3.5 rounded-2xl border border-slate-200/80 bg-white flex items-center gap-3 shadow-2xs"
              >
                <div className={`w-9 h-9 rounded-xl ${h.color} flex items-center justify-center shrink-0`}>
                  <IconComp className="w-4.5 h-4.5 stroke-[2.5]" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-black text-[#0B132B]">{h.title}</h4>
                  <p className="text-[10px] text-slate-400 font-medium mt-0.5 truncate">
                    {h.sub}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Contact Links */}
      <div className="flex flex-wrap items-center gap-8 pt-3 border-t border-slate-100 text-xs font-bold text-[#1865F2]">
        {email && (
          <a
            href={`mailto:${email}`}
            className="hover:underline flex items-center gap-1.5"
          >
            <span>{email}</span>
          </a>
        )}
        {website && (
          <a
            href={website.startsWith("http") ? website : `https://${website}`}
            target="_blank"
            rel="noreferrer"
            className="hover:underline flex items-center gap-1.5"
          >
            <span>{website.replace(/^https?:\/\//i, "")}</span>
          </a>
        )}
      </div>
    </div>
  );
};
