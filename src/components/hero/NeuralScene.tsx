"use client";

import { useEffect, useRef } from "react";
import { createNeuralGlobe, type GlobeHandle } from "./neural-globe";

export interface NeuralSceneProps {
  quality: "high" | "low";
  animate: boolean;
  active: boolean;
  onReady?: () => void;
}

/** Thin React wrapper: mounts the plain-Three.js globe and forwards visibility. */
export default function NeuralScene({ quality, animate, active, onReady }: NeuralSceneProps) {
  const ref = useRef<HTMLDivElement>(null);
  const handle = useRef<GlobeHandle | null>(null);
  const readyRef = useRef(onReady);

  useEffect(() => {
    readyRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const globe = createNeuralGlobe(el, { quality, animate, onReady: () => readyRef.current?.() });
    handle.current = globe;
    return () => {
      globe.dispose();
      handle.current = null;
    };
  }, [quality, animate]);

  useEffect(() => {
    handle.current?.setActive(active);
  }, [active, quality, animate]);

  return <div ref={ref} className="absolute inset-0" aria-hidden />;
}
