import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Icon } from "../common/Icon";
import { sampleUsers, DEFAULT_AVATAR } from "../../data/mockData";

export function Auth3DScene({ mode = "signin" }: { mode?: "signin" | "signup" }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Mouse parallax state
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      const x = (e.clientX / (innerWidth || 1) - 0.5) * 2;
      const y = (e.clientY / (innerHeight || 1) - 0.5) * 2;
      setMousePos({ x, y });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let animationFrameId: number;

    try {
      const width = canvas.clientWidth || 520;
      const height = canvas.clientHeight || 520;

      // Three.js scene setup
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
      camera.position.z = 7;

      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);

      // Glowing core mesh (Icosahedron + Wireframe ring)
      const geometry = new THREE.IcosahedronGeometry(1.8, 1);
      const material = new THREE.MeshStandardMaterial({
        color: 0x6e7dff,
        wireframe: true,
        emissive: 0x4422bb,
        emissiveIntensity: 0.8,
        roughness: 0.3,
        metalness: 0.9,
      });
      const icosahedron = new THREE.Mesh(geometry, material);
      scene.add(icosahedron);

      // Outer orbiting ring
      const ringGeo = new THREE.TorusGeometry(2.6, 0.04, 16, 100);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xa06cff,
        wireframe: true,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 3;
      scene.add(ring);

      // Second inclined ring
      const ring2Geo = new THREE.TorusGeometry(3.1, 0.03, 16, 100);
      const ring2Mat = new THREE.MeshBasicMaterial({
        color: 0x6bd8e6,
        transparent: true,
        opacity: 0.6,
      });
      const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
      ring2.rotation.y = Math.PI / 4;
      scene.add(ring2);

      // 3D Particles Constellation (1200 glowing star points)
      const particleCount = 1200;
      const posArray = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount * 3; i++) {
        posArray[i] = (Math.random() - 0.5) * 16;
      }
      const particlesGeo = new THREE.BufferGeometry();
      particlesGeo.setAttribute("position", new THREE.BufferAttribute(posArray, 3));
      const particlesMat = new THREE.PointsMaterial({
        size: 0.035,
        color: 0xc8a8ff,
        transparent: true,
        opacity: 0.75,
        blending: THREE.AdditiveBlending,
      });
      const particleMesh = new THREE.Points(particlesGeo, particlesMat);
      scene.add(particleMesh);

      // Ambient & Point Lighting
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
      scene.add(ambientLight);

      const pointLight = new THREE.PointLight(0xa06cff, 2.5, 50);
      pointLight.position.set(5, 5, 5);
      scene.add(pointLight);

      const blueLight = new THREE.PointLight(0x6e7dff, 2, 50);
      blueLight.position.set(-5, -5, 3);
      scene.add(blueLight);

      let targetX = 0;
      let targetY = 0;

      const animate = () => {
        // Rotation
        icosahedron.rotation.x += 0.003;
        icosahedron.rotation.y += 0.005;

        ring.rotation.z += 0.004;
        ring.rotation.x += 0.002;

        ring2.rotation.y += 0.003;
        ring2.rotation.z -= 0.002;

        particleMesh.rotation.y = -icosahedron.rotation.y * 0.2;

        // Smooth camera interpolation towards mouse position
        targetX += (mousePos.x * 0.8 - targetX) * 0.05;
        targetY += (-mousePos.y * 0.8 - targetY) * 0.05;

        camera.position.x = targetX;
        camera.position.y = targetY;
        camera.lookAt(scene.position);

        renderer?.render(scene, camera);
        animationFrameId = requestAnimationFrame(animate);
      };

      animate();

      // Resize handler
      const handleResize = () => {
        if (!canvas || !renderer) return;
        const w = canvas.clientWidth || 520;
        const h = canvas.clientHeight || 520;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };

      window.addEventListener("resize", handleResize);

      return () => {
        cancelAnimationFrame(animationFrameId);
        window.removeEventListener("resize", handleResize);
        geometry.dispose();
        material.dispose();
        ringGeo.dispose();
        ringMat.dispose();
        ring2Geo.dispose();
        ring2Mat.dispose();
        particlesGeo.dispose();
        particlesMat.dispose();
        renderer?.dispose();
      };
    } catch (err) {
      console.warn("WebGL initialization note:", err);
    }
  }, [mousePos.x, mousePos.y]);

  // CSS 3D Tilt calculation for overlay floating cards
  const tiltX = -mousePos.y * 14;
  const tiltY = mousePos.x * 14;

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full min-h-[500px] flex items-center justify-center overflow-hidden select-none"
      style={{ perspective: "1200px" }}
    >
      {/* Background ambient light orb */}
      <div className="absolute w-80 h-80 bg-gradient-to-tr from-[rgba(110,125,255,0.25)] to-[rgba(160,108,255,0.2)] rounded-full blur-3xl pointer-events-none" />

      {/* Three.js 3D WebGL Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-0"
      />

      {/* Layered Floating 3D Glass Cards */}
      <div
        className="relative z-10 w-full max-w-lg p-6 pointer-events-none transition-transform duration-200 ease-out"
        style={{
          transform: `rotateX(${tiltX}deg) rotateY(${tiltY}deg)`,
          transformStyle: "preserve-3d",
        }}
      >
        {/* Floating Story Preview Card */}
        <div
          className="glass rounded-3xl p-6 border border-[rgba(255,255,255,0.18)] shadow-[0_30px_90px_rgba(0,0,0,0.7)] backdrop-blur-2xl animate-float-card1 relative overflow-hidden pointer-events-auto"
          style={{ transform: "translateZ(60px)" }}
        >
          <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-[rgba(110,125,255,0.2)] to-transparent rounded-full blur-2xl pointer-events-none" />

          <div className="flex items-center justify-between mb-3.5">
            <div className="flex items-center gap-3">
              <img
                src={sampleUsers.aisha?.avatar || DEFAULT_AVATAR}
                alt="Aisha"
                className="w-10 h-10 rounded-full object-cover ring-2 ring-[var(--violet)]"
              />
              <div>
                <strong className="text-white text-sm flex items-center gap-1">
                  Aisha Jordan
                  <span className="verified">
                    <Icon name="check" size={10} />
                  </span>
                </strong>
                <span className="text-[11px] text-[var(--muted)]">@aishaj · Just now</span>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[rgba(160,108,255,0.18)] text-[#c8a8ff] border border-[rgba(160,108,255,0.3)]">
              {mode === "signin" ? "COMMUNITY STORY" : "NEW VOICES"}
            </span>
          </div>

          <div className="space-y-1.5 mb-3.5">
            <span className="eyebrow !text-[10px]">PERSONAL EXPERIENCE</span>
            <h4 className="text-lg font-serif text-white font-medium">
              “I almost turned back at sunrise”
            </h4>
            <p className="text-xs text-[var(--muted)] line-clamp-2 leading-relaxed">
              The trail was steeper than I remembered. Then the light broke over the ridge, and
              suddenly the difficult parts made sense...
            </p>
          </div>

          <div className="rounded-xl overflow-hidden aspect-[16/9] max-h-44 relative mb-3.5">
            <img
              src="https://images.unsplash.com/photo-1631285007201-315592ada85c?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=85&w=800"
              alt="Mountain peak"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[var(--line)] text-xs text-[var(--muted)]">
            <span className="flex items-center gap-1.5 text-[#ff6e96]">
              <Icon name="heart" size={14} /> 1.2k likes
            </span>
            <span className="flex items-center gap-1.5">
              <Icon name="comment" size={14} /> 84 comments
            </span>
            <span className="flex items-center gap-1.5 text-[#6bd8e6]">
              <Icon name="spark" size={14} /> Tellora Original
            </span>
          </div>
        </div>

        {/* Floating 3D Profile Card (Theo Martin) */}
        <div
          className="glass px-4 py-3 rounded-2xl border border-[rgba(134,122,255,0.35)] shadow-[0_20px_50px_rgba(0,0,0,0.6)] backdrop-blur-xl absolute -bottom-5 -left-4 z-20 animate-float-card2 flex items-center gap-3 pointer-events-auto"
          style={{ transform: "translateZ(100px)" }}
        >
          <img
            src={sampleUsers.theo?.avatar || DEFAULT_AVATAR}
            alt="Theo"
            className="w-10 h-10 rounded-full object-cover ring-2 ring-[var(--cyan)]"
          />
          <div>
            <strong className="text-xs text-white block">Theo Martin</strong>
            <small className="text-[10px] text-[#6bd8e6]">“The afternoon I learned to slow down”</small>
          </div>
        </div>

        {/* Floating 3D Message Bubble */}
        <div
          className="glass px-4 py-2.5 rounded-2xl border border-[rgba(255,255,255,0.15)] shadow-[0_15px_40px_rgba(0,0,0,0.5)] backdrop-blur-xl absolute -top-5 -right-2 z-20 animate-float-slow flex items-center gap-2 pointer-events-auto"
          style={{ transform: "translateZ(120px)" }}
        >
          <span className="w-2.5 h-2.5 rounded-full bg-[#10b981] animate-pulse" />
          <span className="text-xs font-semibold text-white">
            {mode === "signin" ? "Maya Chen is online" : "Every Story Deserves to Be Heard ✨"}
          </span>
        </div>
      </div>
    </div>
  );
}
