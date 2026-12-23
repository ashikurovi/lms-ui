"use client";

import React from "react";
import ScrollReveal from "@/components/common/ScrollReveal";

export default function SoftwareExpertiseSection() {
  const softwares = [
    {
      name: "Autodesk Revit",
      label: "Revit",
      sub: "BIM Modeling",
      logo: "/logos/software/Autodesk_Revit_Logo.png",
    },
    {
      name: "AutoCAD",
      label: "AutoCAD",
      sub: "2D & 3D Drafting",
      logo: "/logos/software/Autodesk_AutoCAD_Logo.png",
    },
    {
      name: "SketchUp",
      label: "SketchUp",
      sub: "3D Visualization",
      logo: "/logos/software/SketchUp_Logo_.png",
    },
    {
      name: "Navisworks",
      label: "Navisworks",
      sub: "Clash Detection",
      logo: "/logos/software/navisworks-.png",
    },
    {
      name: "Tekla Structures",
      label: "Tekla",
      sub: "Steel & Rebar Detailing",
      logo: "/logos/software/Tekla-logo.png",
    },
  ];

  return (
    <div className="relative z-30 -mt-16 sm:-mt-20 lg:-mt-24 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 font-sans pointer-events-auto">
      <ScrollReveal direction="up" duration={600}>
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-2xl p-6 sm:p-8 lg:p-9 hover:border-sky-300 transition-all duration-300">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80 gap-6 sm:gap-0">
            {softwares.map((sw, idx) => (
              <div
                key={idx}
                className="flex flex-col items-center justify-center text-center px-4 py-3 sm:py-0 space-y-2 group cursor-default"
              >
                <div className="transition-transform duration-300 group-hover:scale-110 drop-shadow-md flex items-center justify-center h-12 sm:h-13">
                  <img
                    src={sw.logo}
                    alt={sw.name}
                    className="w-12 h-12 sm:w-13 sm:h-13 object-contain"
                  />
                </div>
                <div className="pt-1">
                  <h4 className="text-sm sm:text-base font-extrabold text-[#0B2B56] group-hover:text-[#0077b6] transition-colors">
                    {sw.label}
                  </h4>
                  <span className="text-xs text-slate-500 font-medium block">
                    {sw.sub}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
}
