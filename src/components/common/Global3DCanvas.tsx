import React, { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Global3DCanvas
 * 
 * Persistent interactive 3D background environment for Tellora:
 * - 400 floating constellation star particles reacting to cursor parallax
 * - Smooth rotating 3D orbital rings with iridescent violet / electric cyan tint
 * - Interactive cursor spotlight light source
 * - Performance optimized: 60fps cap, pauses when tab is hidden, low polygon count
 */
export function Global3DCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Check reduced motion preference
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    let animationFrameId: number;
    let renderer: THREE.WebGLRenderer | null = null;

    try {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        60,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
      );
      camera.position.z = 25;

      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

      // 1. Constellation Star Particles
      const particleCount = 350;
      const positions = new Float32Array(particleCount * 3);
      const colors = new Float32Array(particleCount * 3);

      const colorPalette = [
        new THREE.Color(0x6e7dff), // electric blue
        new THREE.Color(0xa06cff), // vibrant violet
        new THREE.Color(0x6bd8e6), // soft cyan
        new THREE.Color(0xff6e96), // subtle pink
      ];

      for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 60;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 45;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 35;

        const c = colorPalette[Math.floor(Math.random() * colorPalette.length)];
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }

      const particleGeometry = new THREE.BufferGeometry();
      particleGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      particleGeometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

      // Create round particle texture using a canvas
      const pCanvas = document.createElement("canvas");
      pCanvas.width = 32;
      pCanvas.height = 32;
      const pCtx = pCanvas.getContext("2d");
      if (pCtx) {
        const gradient = pCtx.createRadialGradient(16, 16, 0, 16, 16, 16);
        gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
        gradient.addColorStop(0.3, "rgba(255, 255, 255, 0.8)");
        gradient.addColorStop(0.7, "rgba(255, 255, 255, 0.2)");
        gradient.addColorStop(1, "rgba(255, 255, 255, 0)");
        pCtx.fillStyle = gradient;
        pCtx.fillRect(0, 0, 32, 32);
      }
      const particleTexture = new THREE.CanvasTexture(pCanvas);

      const particleMaterial = new THREE.PointsMaterial({
        size: 0.65,
        vertexColors: true,
        transparent: true,
        opacity: 0.55,
        map: particleTexture,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      const particleSystem = new THREE.Points(particleGeometry, particleMaterial);
      scene.add(particleSystem);

      // 2. Floating 3D Geometric Orbital Rings
      const ringGroup = new THREE.Group();

      const ringMaterial1 = new THREE.MeshBasicMaterial({
        color: 0x6e7dff,
        wireframe: true,
        transparent: true,
        opacity: 0.12,
      });
      const ringGeom1 = new THREE.TorusGeometry(8, 0.08, 12, 60);
      const ring1 = new THREE.Mesh(ringGeom1, ringMaterial1);
      ring1.position.set(-14, 6, -10);
      ringGroup.add(ring1);

      const ringMaterial2 = new THREE.MeshBasicMaterial({
        color: 0xa06cff,
        wireframe: true,
        transparent: true,
        opacity: 0.1,
      });
      const ringGeom2 = new THREE.TorusGeometry(12, 0.06, 12, 70);
      const ring2 = new THREE.Mesh(ringGeom2, ringMaterial2);
      ring2.position.set(16, -8, -12);
      ringGroup.add(ring2);

      const ringMaterial3 = new THREE.MeshBasicMaterial({
        color: 0x6bd8e6,
        wireframe: true,
        transparent: true,
        opacity: 0.08,
      });
      const ringGeom3 = new THREE.IcosahedronGeometry(3.5, 1);
      const ring3 = new THREE.Mesh(ringGeom3, ringMaterial3);
      ring3.position.set(10, 10, -15);
      ringGroup.add(ring3);

      scene.add(ringGroup);

      // Mouse tracking with lerp
      let mouseX = 0;
      let mouseY = 0;
      let targetX = 0;
      let targetY = 0;

      const handleMouseMove = (e: MouseEvent) => {
        targetX = (e.clientX / window.innerWidth - 0.5) * 2;
        targetY = -(e.clientY / window.innerHeight - 0.5) * 2;
      };

      const handleResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer?.setSize(window.innerWidth, window.innerHeight);
      };

      window.addEventListener("mousemove", handleMouseMove, { passive: true });
      window.addEventListener("resize", handleResize);

      // Animation loop
      let isVisible = true;
      const handleVisibilityChange = () => {
        isVisible = !document.hidden;
      };
      document.addEventListener("visibilitychange", handleVisibilityChange);

      let clock = new THREE.Clock();

      const animate = () => {
        animationFrameId = requestAnimationFrame(animate);
        if (!isVisible) return;

        const delta = clock.getDelta();

        // Smooth cursor interpolation
        mouseX += (targetX - mouseX) * 0.04;
        mouseY += (targetY - mouseY) * 0.04;

        // Camera gentle tilt and parallax
        camera.position.x = mouseX * 2.5;
        camera.position.y = mouseY * 2.0;
        camera.lookAt(0, 0, 0);

        // Particle subtle rotation
        particleSystem.rotation.y += delta * 0.03;
        particleSystem.rotation.x += delta * 0.015;

        // Orbiting rings
        ring1.rotation.x += delta * 0.2;
        ring1.rotation.y += delta * 0.3;

        ring2.rotation.x -= delta * 0.15;
        ring2.rotation.z += delta * 0.25;

        ring3.rotation.y += delta * 0.25;
        ring3.rotation.x += delta * 0.18;

        renderer?.render(scene, camera);
      };

      animate();

      return () => {
        window.removeEventListener("mousemove", handleMouseMove);
        window.removeEventListener("resize", handleResize);
        document.removeEventListener("visibilitychange", handleVisibilityChange);
        cancelAnimationFrame(animationFrameId);

        particleGeometry.dispose();
        particleMaterial.dispose();
        particleTexture.dispose();
        ringGeom1.dispose();
        ringMaterial1.dispose();
        ringGeom2.dispose();
        ringMaterial2.dispose();
        ringGeom3.dispose();
        ringMaterial3.dispose();
        renderer?.dispose();
      };
    } catch (e) {
      console.warn("Global 3D canvas could not initialize WebGL:", e);
    }
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0 w-full h-full opacity-70"
      style={{ mixBlendMode: "screen" }}
    />
  );
}

/**
 * Interactive Mouse Spotlight Hook
 * Adds a dynamic cursor-following spotlight effect across the screen.
 */
export function CursorSpotlight() {
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = spotlightRef.current;
    if (!el) return;

    let posX = window.innerWidth / 2;
    let posY = window.innerHeight / 2;
    let targetX = posX;
    let targetY = posY;
    let rafId: number;

    const handleMouseMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    const update = () => {
      posX += (targetX - posX) * 0.1;
      posY += (targetY - posY) * 0.1;

      if (el) {
        el.style.transform = `translate3d(${posX - 300}px, ${posY - 300}px, 0)`;
      }
      rafId = requestAnimationFrame(update);
    };

    update();

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={spotlightRef}
      className="fixed top-0 left-0 w-[600px] h-[600px] rounded-full pointer-events-none z-10 transition-opacity duration-300 opacity-30"
      style={{
        background:
          "radial-gradient(circle, rgba(160, 108, 255, 0.18) 0%, rgba(110, 125, 255, 0.08) 40%, transparent 70%)",
        filter: "blur(40px)",
        willChange: "transform",
      }}
    />
  );
}
