"use client";

import { useCallback, useRef } from "react";
import { ANIMATION } from "@/lib/constants";

export function useMagneticHover<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  const handleMouseMove = useCallback((e: React.MouseEvent<T>) => {
    const el = ref.current;
    if (!el) return;
    if ("ontouchstart" in window) return;

    const rect = el.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const normalizedX = (e.clientX - centerX) / (rect.width / 2);
    const normalizedY = (e.clientY - centerY) / (rect.height / 2);

    const rotateY = normalizedX * ANIMATION.MAX_ROTATION;
    const rotateX = -normalizedY * ANIMATION.MAX_ROTATION;

    el.style.transform = `perspective(${ANIMATION.PERSPECTIVE}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(${ANIMATION.HOVER_SCALE}, ${ANIMATION.HOVER_SCALE}, ${ANIMATION.HOVER_SCALE})`;
  }, []);

  const handleMouseLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.transform =
      "perspective(800px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
  }, []);

  return { ref, handleMouseMove, handleMouseLeave };
}
