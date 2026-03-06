"use client";

import { useEffect, useRef, useState } from "react";
import { ANIMATION } from "@/lib/constants";

export function useCounterAnimation(
  targetValue: number,
  isVisible: boolean,
  isFloat: boolean = false
) {
  const [displayValue, setDisplayValue] = useState(0);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!isVisible || hasAnimated.current) return;
    hasAnimated.current = true;

    const startTime = performance.now();

    function animate(currentTime: number) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / ANIMATION.COUNTER_DURATION, 1);
      const eased = 1 - Math.pow(2, -10 * progress);

      const currentValue = eased * targetValue;
      setDisplayValue(
        isFloat ? parseFloat(currentValue.toFixed(1)) : Math.floor(currentValue)
      );

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setDisplayValue(targetValue);
      }
    }

    requestAnimationFrame(animate);
  }, [isVisible, targetValue, isFloat]);

  return displayValue;
}
