import React from "react";

interface GradientMeshHeroProps {
  children: React.ReactNode;
  compact?: boolean;
}

export function GradientMeshHero({
  children,
  compact = false,
}: GradientMeshHeroProps) {
  return (
    <section
      className={`relative overflow-hidden border-b border-[#e3e8ee] bg-white ${
        compact ? "py-10 sm:py-14" : "py-12 sm:py-16"
      }`}
    >
      {/* Organic layered SVG gradient mesh inspired by DESIGN.md */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 520"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <filter id="meshBlur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="68" />
          </filter>
          <linearGradient id="meshFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="78%" stopColor="#ffffff" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
          </linearGradient>
        </defs>

        <rect width="1440" height="520" fill="#f6f9fc" />

        <g filter="url(#meshBlur)" opacity="0.82">
          <ellipse cx="180" cy="110" rx="340" ry="200" fill="#f5e9d4" />
          <ellipse cx="470" cy="80" rx="280" ry="180" fill="#f7b97e" opacity="0.65" />
          <ellipse cx="810" cy="100" rx="330" ry="210" fill="#b9b9f9" />
          <ellipse cx="1090" cy="70" rx="300" ry="190" fill="#533afd" opacity="0.52" />
          <ellipse cx="1290" cy="150" rx="260" ry="180" fill="#ea2261" opacity="0.48" />
          <ellipse cx="960" cy="210" rx="240" ry="150" fill="#f96bee" opacity="0.38" />
          <ellipse cx="340" cy="220" rx="260" ry="140" fill="#665efd" opacity="0.32" />
        </g>

        <rect width="1440" height="520" fill="url(#meshFade)" />
      </svg>

      <div className="relative mx-auto max-w-[1200px] px-4 sm:px-6">{children}</div>
    </section>
  );
}
