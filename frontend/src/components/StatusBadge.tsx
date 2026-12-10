import React from "react";

type BadgeTone = "indigo" | "emerald" | "amber" | "ruby" | "neutral";

const toneClasses: Record<BadgeTone, string> = {
  indigo: "bg-[#b9b9f9]/45 text-[#4434d4]",
  emerald: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  amber: "bg-[#f5e9d4] text-[#9b6829]",
  ruby: "bg-[#ea2261]/10 text-[#ea2261]",
  neutral: "bg-[#f6f9fc] text-[#64748d] border border-[#e3e8ee]",
};

export function StatusBadge({
  tone = "indigo",
  children,
}: {
  tone?: BadgeTone;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-normal uppercase tracking-[0.06em] ${toneClasses[tone]}`}
    >
      {children}
    </span>
  );
}
