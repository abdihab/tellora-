import { useState, useRef, useCallback } from "react";

export interface CardTilt3DOptions {
  maxTilt?: number; // Maximum rotation in degrees (default: 8)
  scale?: number; // Scale factor on hover (default: 1.015)
  speed?: number; // Transition speed in ms (default: 400)
  glare?: boolean; // Enable moving glare highlight (default: true)
}

export function useCardTilt3D(options: CardTilt3DOptions = {}) {
  const { maxTilt = 7, scale = 1.015, speed = 350, glare = true } = options;

  const [tiltStyle, setTiltStyle] = useState<React.CSSProperties>({});
  const [glarePosition, setGlarePosition] = useState({ x: 50, y: 50, opacity: 0 });
  const cardRef = useRef<HTMLDivElement | null>(null);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!cardRef.current) return;

      const rect = cardRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left; // x position within the element
      const y = e.clientY - rect.top; // y position within the element

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      // Calculate tilt angles (-maxTilt to +maxTilt)
      const rotateX = -((y - centerY) / centerY) * maxTilt;
      const rotateY = ((x - centerX) / centerX) * maxTilt;

      // Glare coordinates in percentages
      const glareX = (x / rect.width) * 100;
      const glareY = (y / rect.height) * 100;

      setTiltStyle({
        transform: `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(${scale}, ${scale}, ${scale})`,
        transition: "transform 100ms ease-out",
        transformStyle: "preserve-3d",
      });

      if (glare) {
        setGlarePosition({
          x: glareX,
          y: glareY,
          opacity: 0.18,
        });
      }
    },
    [maxTilt, scale, glare]
  );

  const handleMouseEnter = useCallback(() => {
    if (glare) {
      setGlarePosition((prev) => ({ ...prev, opacity: 0.18 }));
    }
  }, [glare]);

  const handleMouseLeave = useCallback(() => {
    setTiltStyle({
      transform: "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)",
      transition: `transform ${speed}ms cubic-bezier(0.16, 1, 0.3, 1)`,
      transformStyle: "preserve-3d",
    });

    if (glare) {
      setGlarePosition((prev) => ({ ...prev, opacity: 0 }));
    }
  }, [speed, glare]);

  return {
    cardRef,
    tiltStyle,
    glarePosition,
    cardProps: {
      ref: cardRef,
      onMouseMove: handleMouseMove,
      onMouseEnter: handleMouseEnter,
      onMouseLeave: handleMouseLeave,
      style: tiltStyle,
    },
  };
}
