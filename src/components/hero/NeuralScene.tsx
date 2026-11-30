"use client";

import { useEffect, useRef } from "react";
import { createNeuralGlobe, type GlobeHandle } from "./neural-globe";

export interface NeuralSceneProps {
  quality: "high" | "low";
  animate: boolean;
  active: boolean;
  theme: "dark" | "light";
  onReady?: () => void;
}

/** Thin React wrapper: mounts the plain-Three.js globe and forwards visibility. */
export default function NeuralScene({ quality, animate, active, theme, onReady }: NeuralSceneProps) {
  const ref = useRef<HTMLDivElement>(null);
  const handle = useRef<GlobeHandle | null>(null);
  const readyRef = useRef(onReady);

  useEffect(() => {
    readyRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const globe = createNeuralGlobe(el, { quality, animate, theme, onReady: () => readyRef.current?.() });
    handle.current = globe;
    return () => {
      globe.dispose();
      handle.current = null;
    };
  }, [quality, animate, theme]);

  useEffect(() => {
    handle.current?.setActive(active);
  }, [active, quality, animate, theme]);

  return <div ref={ref} className="absolute inset-0" aria-hidden />;
}
