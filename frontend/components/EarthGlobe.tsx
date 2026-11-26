"use client";

import React, { useEffect, useRef } from "react";
import createGlobe from "cobe";

export default function EarthGlobe() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerDownRef = useRef(false);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const velocityRef = useRef({ phi: 0, theta: 0 });
  const anglesRef = useRef({ phi: 4.3, theta: 0.25 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let size = canvas.offsetWidth || 620;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const handleResize = () => {
      if (!canvas) return;
      size = canvas.offsetWidth || 620;
    };
    window.addEventListener("resize", handleResize);

    const globe = createGlobe(canvas, {
      devicePixelRatio: dpr,
      width: size * dpr,
      height: size * dpr,
      phi: anglesRef.current.phi,
      theta: anglesRef.current.theta,
      dark: 1,
      diffuse: 1.4,
      mapSamples: 20000,
      mapBrightness: 6.5,
      mapBaseBrightness: 0.08,
      baseColor: [0.08, 0.25, 0.52],
      markerColor: [0.98, 0.72, 0.2],
      glowColor: [0.16, 0.52, 0.98],
      arcColor: [0.35, 0.82, 1],
      arcWidth: 0.5,
      arcHeight: 0.28,
      markers: [
        { location: [21.0285, 105.8542], size: 0.08 }, // Hà Nội
        { location: [10.8231, 106.6297], size: 0.07 }, // TP.HCM
        { location: [35.6762, 139.6503], size: 0.05 }, // Tokyo
        { location: [1.3521, 103.8198], size: 0.05 }, // Singapore
        { location: [37.7749, -122.4194], size: 0.05 }, // San Francisco
        { location: [51.5074, -0.1278], size: 0.05 }, // London
      ],
      arcs: [
        { from: [21.0285, 105.8542], to: [35.6762, 139.6503] },
        { from: [21.0285, 105.8542], to: [1.3521, 103.8198] },
        { from: [21.0285, 105.8542], to: [37.7749, -122.4194] },
        { from: [21.0285, 105.8542], to: [51.5074, -0.1278] },
      ],
    });

    let rafId = 0;
    const animate = () => {
      if (!pointerDownRef.current) {
        anglesRef.current.phi += 0.0028 + velocityRef.current.phi;
        anglesRef.current.theta = Math.max(
          -Math.PI / 2.4,
          Math.min(
            Math.PI / 2.4,
            anglesRef.current.theta + velocityRef.current.theta
          )
        );
        velocityRef.current.phi *= 0.94;
        velocityRef.current.theta *= 0.94;
      }

      globe.update({
        phi: anglesRef.current.phi,
        theta: anglesRef.current.theta,
        width: size * dpr,
        height: size * dpr,
      });

      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      globe.destroy();
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    pointerDownRef.current = true;
    lastPosRef.current = { x: e.clientX, y: e.clientY };
    velocityRef.current = { phi: 0, theta: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!pointerDownRef.current || !lastPosRef.current) return;
    const dx = e.clientX - lastPosRef.current.x;
    const dy = e.clientY - lastPosRef.current.y;
    lastPosRef.current = { x: e.clientX, y: e.clientY };

    const dPhi = dx * 0.0075;
    const dTheta = dy * 0.006;

    anglesRef.current.phi += dPhi;
    anglesRef.current.theta = Math.max(
      -Math.PI / 2.4,
      Math.min(Math.PI / 2.4, anglesRef.current.theta + dTheta)
    );
    velocityRef.current = { phi: dPhi * 0.45, theta: dTheta * 0.45 };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    pointerDownRef.current = false;
    lastPosRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <div className="relative w-[330px] h-[330px] sm:w-[520px] sm:h-[520px] md:w-[640px] md:h-[640px] flex items-center justify-center">
      {/* Atmospheric space halo */}
      <div className="pointer-events-none absolute inset-6 rounded-full bg-radial from-sky-500/20 via-blue-600/10 to-transparent blur-3xl" />

      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="w-full h-full cursor-grab active:cursor-grabbing touch-none select-none"
        aria-label="Mô hình Trái Đất 3D tương tác — kéo chuột để xoay"
      />
    </div>
  );
}
