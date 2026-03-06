"use client";

import { useEffect, useRef, useState } from "react";
import { stats } from "@/lib/data";
import { useCounterAnimation } from "@/hooks/useCounterAnimation";

function StatItem({
  label,
  value,
  suffix,
}: {
  label: string;
  value: number;
  suffix: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.5 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const isFloat = value % 1 !== 0;
  const displayValue = useCounterAnimation(value, isVisible, isFloat);

  return (
    <div ref={ref} className="text-center">
      <div
        className="text-4xl sm:text-5xl font-extrabold"
        style={{ color: "var(--color-accent)" }}
      >
        {isFloat
          ? displayValue.toFixed(1)
          : displayValue.toLocaleString()}
        {suffix}
      </div>
      <div
        className="mt-2 text-sm"
        style={{ color: "var(--color-text-secondary)" }}
      >
        {label}
      </div>
    </div>
  );
}

export function StatsSection() {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-6xl px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
        {stats.map((stat) => (
          <StatItem key={stat.label} {...stat} />
        ))}
      </div>
    </section>
  );
}
