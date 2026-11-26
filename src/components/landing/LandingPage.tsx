import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { LogoMark } from "../common/Logo";
import { Page, Story } from "../../types";

export interface LandingPageProps {
  onEnterApp?: (targetPage?: Page, storyToView?: Story) => void;
  onSearch?: (query: string) => void;
}

/**
 * Tellora Official Landing Experience
 * 
 * Accurately implements the user's Figma reference (media_1794081886027_48df00e6.png):
 * - Displays the official dark badge with white 3D gyro rings knot and bold serif "tellora" wordmark.
 * - Displays for exactly 3 seconds with a smooth "searching" / connecting animation.
 * - Automatically transitions to the Login (Sign In) page after 3 seconds.
 * - Allows instant one-click or keypress skip to login.
 */
export function LandingPage({ onEnterApp }: LandingPageProps) {
  const durationSeconds = 3;
  const [secondsRemaining, setSecondsRemaining] = useState(durationSeconds);
  const [progress, setProgress] = useState(0);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [statusText, setStatusText] = useState("Searching stories...");

  const handleComplete = () => {
    if (onEnterApp) {
      onEnterApp("signin");
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const { innerWidth, innerHeight } = window;
    const x = (e.clientX / innerWidth - 0.5) * 14;
    const y = (e.clientY / innerHeight - 0.5) * 14;
    setMousePos({ x, y });
  };

  useEffect(() => {
    const startTime = Date.now();
    const totalDurationMs = durationSeconds * 1000;

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const currentProgress = Math.min(100, (elapsed / totalDurationMs) * 100);
      setProgress(currentProgress);

      const remaining = Math.max(0, Math.ceil((totalDurationMs - elapsed) / 1000));
      setSecondsRemaining(remaining);

      if (elapsed < 1100) {
        setStatusText("Searching stories...");
      } else if (elapsed < 2100) {
        setStatusText("Connecting to community...");
      } else {
        setStatusText("Entering Tellora...");
      }

      if (elapsed >= totalDurationMs) {
        clearInterval(interval);
        handleComplete();
      }
    }, 40);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
        clearInterval(interval);
        handleComplete();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      clearInterval(interval);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div
      onClick={handleComplete}
      onMouseMove={handleMouseMove}
      className="fixed inset-0 z-50 bg-[#07080c] text-white flex flex-col items-center justify-center select-none cursor-pointer overflow-hidden"
      title="Click anywhere to enter login"
    >
      {/* Ambient background soft glow */}
      <div
        className="absolute w-[600px] h-[600px] rounded-full pointer-events-none transition-transform duration-700 ease-out"
        style={{
          background:
            "radial-gradient(circle, rgba(160, 108, 255, 0.12) 0%, rgba(110, 125, 255, 0.06) 40%, transparent 70%)",
          transform: `translate(${mousePos.x * 2.5}px, ${mousePos.y * 2.5}px)`,
        }}
      />

      {/* Searching radar concentric rings */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <motion.div
          animate={{ scale: [1, 2.3], opacity: [0.3, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
          className="w-48 h-48 rounded-full border border-[rgba(160,108,255,0.35)]"
        />
        <motion.div
          animate={{ scale: [1, 2.9], opacity: [0.2, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut", delay: 0.7 }}
          className="w-48 h-48 rounded-full border border-[rgba(107,216,230,0.25)]"
        />
      </div>

      {/* Main Center Brand Lockup Matching User Reference */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 1.05 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        style={{
          transform: `perspective(1000px) rotateY(${mousePos.x}deg) rotateX(${-mousePos.y}deg)`,
        }}
        className="relative z-10 flex flex-col items-center gap-7 px-6"
      >
        {/* Exact Logo: Rounded dark Badge + Serif "tellora" text */}
        <div className="flex items-center gap-4 sm:gap-5">
          <div className="relative group">
            <div className="absolute -inset-2 bg-gradient-to-r from-[#6e7dff]/25 to-[#a06cff]/25 rounded-2xl blur-lg opacity-75 group-hover:opacity-100 transition duration-500" />
            <LogoMark size={68} className="relative drop-shadow-[0_12px_28px_rgba(0,0,0,0.8)]" />
          </div>

          <span className="font-serif text-4xl sm:text-5xl font-bold tracking-tight text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.6)]">
            tellora
          </span>
        </div>

        {/* Dynamic 3-Second Searching Indicator */}
        <div className="flex flex-col items-center gap-3 mt-4 w-64 max-w-xs">
          <div className="w-full h-1 bg-[rgba(255,255,255,0.08)] rounded-full overflow-hidden p-0">
            <div
              className="h-full bg-gradient-to-r from-[#6e7dff] via-[#a06cff] to-[#6bd8e6] transition-all duration-75 rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="flex items-center justify-between w-full text-[11px] text-[var(--muted)] font-medium">
            <span className="flex items-center gap-1.5 text-white/70">
              <span className="w-1.5 h-1.5 rounded-full bg-[#6bd8e6] animate-pulse" />
              {statusText}
            </span>
            <span className="text-white/40 tabular-nums">
              {secondsRemaining}s
            </span>
          </div>
        </div>
      </motion.div>

      {/* Bottom Hint */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.5 }}
        transition={{ delay: 0.6, duration: 0.4 }}
        className="absolute bottom-10 text-[11px] text-white/40 tracking-wider uppercase font-medium"
      >
        Click anywhere to continue to login
      </motion.div>
    </div>
  );
}
