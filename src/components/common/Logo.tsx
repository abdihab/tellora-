import React from "react";

export interface LogoProps {
  compact?: boolean;
  size?: "sm" | "md" | "lg" | "xl";
  showWord?: boolean;
  onClick?: () => void;
  className?: string;
}

/**
 * Tellora Official Brand Mark
 * 
 * Accurately reproduces the 3D intertwined orthogonal rings / gyroscope knot
 * from the user's reference screenshot (media_1794081886027_48df00e6.png).
 */
export function LogoMark({
  size = 40,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 transition-transform duration-300 hover:scale-105 ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-[0_4px_14px_rgba(0,0,0,0.5)]"
      >
        <defs>
          {/* Badge Background Gradient */}
          <linearGradient id="badgeBg" x1="6" y1="4" x2="38" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#282933" />
            <stop offset="50%" stopColor="#1e1f27" />
            <stop offset="100%" stopColor="#14151b" />
          </linearGradient>

          {/* Knot Silver/White Gradient */}
          <linearGradient id="knotStroke" x1="12" y1="8" x2="32" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="60%" stopColor="#f8f9fe" />
            <stop offset="100%" stopColor="#e2e6f5" />
          </linearGradient>

          {/* Subtle Ambient Specular Glow */}
          <filter id="knotGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="0" stdDeviation="0.8" floodColor="rgba(255,255,255,0.4)" />
          </filter>
        </defs>

        {/* 1. Rounded dark badge container matching user reference */}
        <rect
          x="2"
          y="2"
          width="40"
          height="40"
          rx="12"
          fill="url(#badgeBg)"
          stroke="rgba(255, 255, 255, 0.12)"
          strokeWidth="1.2"
        />

        {/* Top subtle highlight reflection on badge */}
        <path
          d="M 6 6 Q 22 4 38 6"
          stroke="rgba(255, 255, 255, 0.2)"
          strokeWidth="1"
          strokeLinecap="round"
          fill="none"
        />

        {/* 2. 3D Interlocking Orthogonal Rings Knot */}
        <g filter="url(#knotGlow)">
          {/* Back half of horizontal ring (passes BEHIND vertical ring's top) */}
          <path
            d="M 11 22 C 11 16.5 33 16.5 33 22"
            stroke="url(#knotStroke)"
            strokeWidth="2.8"
            strokeLinecap="round"
            fill="none"
            opacity="0.9"
          />

          {/* Complete Vertical Ring (passes through center: rx=5.2, ry=11.5) */}
          <path
            d="M 22 10.5 C 25.2 10.5 27.2 16.5 27.2 22 C 27.2 27.5 25.2 33.5 22 33.5 C 18.8 33.5 16.8 27.5 16.8 22 C 16.8 16.5 18.8 10.5 22 10.5 Z"
            stroke="url(#knotStroke)"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />

          {/* Front half of horizontal ring: passes in FRONT on left side */}
          <path
            d="M 11 22 C 11 27.5 20.5 28.2 24.5 26.5"
            stroke="url(#knotStroke)"
            strokeWidth="2.8"
            strokeLinecap="round"
            fill="none"
          />

          {/* Right continuation of horizontal ring */}
          <path
            d="M 28 25 C 31 24 33 22.8 33 22"
            stroke="url(#knotStroke)"
            strokeWidth="2.8"
            strokeLinecap="round"
            fill="none"
          />

          {/* Front right segment of vertical ring (creates true 3D over-under weave) */}
          <path
            d="M 27.2 18 C 27.2 21.5 26.5 24.8 25.5 26.8"
            stroke="url(#knotStroke)"
            strokeWidth="2.8"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      </svg>
    </div>
  );
}

export function Logo({
  compact = false,
  size = "md",
  showWord,
  onClick,
  className = "",
}: LogoProps) {
  const pixelSizes = {
    sm: 30,
    md: 40,
    lg: 48,
    xl: 64,
  };

  const markSize = pixelSizes[size] || 40;
  const shouldShowWord = showWord !== undefined ? showWord : !compact;

  return (
    <div
      className={`logo-lockup inline-flex items-center gap-3 ${
        onClick ? "cursor-pointer select-none group" : ""
      } ${className}`}
      aria-label="Tellora"
      onClick={onClick}
    >
      <LogoMark size={markSize} />
      {shouldShowWord && (
        <span
          className={`logo-word font-serif tracking-tight text-white transition-colors duration-200 leading-none ${
            onClick ? "group-hover:text-[#c8a8ff]" : ""
          } ${
            size === "sm"
              ? "text-xl"
              : size === "lg"
              ? "text-3xl"
              : size === "xl"
              ? "text-4xl"
              : "text-[27px]"
          }`}
        >
          tellora
        </span>
      )}
    </div>
  );
}
