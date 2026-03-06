"use client";

import { howItWorksSteps } from "@/lib/data";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

export function HowItWorks() {
  const containerRef = useScrollAnimation<HTMLElement>();

  return (
    <section ref={containerRef} className="py-20">
      <div className="mx-auto max-w-6xl px-6">
        <h2
          className="animate-on-scroll text-3xl font-bold text-center mb-4"
          style={{ color: "var(--color-text-primary)" }}
        >
          How It Works
        </h2>
        <p
          className="animate-on-scroll text-center mb-12 max-w-2xl mx-auto"
          style={{ color: "var(--color-text-secondary)" }}
        >
          Get started in three simple steps
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {howItWorksSteps.map((step, i) => (
            <div
              key={step.title}
              className={`animate-on-scroll stagger-${i + 1} relative rounded-xl p-6`}
              style={{
                backgroundColor: "var(--color-bg-card)",
                border: "1px solid var(--color-border)",
              }}
            >
              <div
                className="text-5xl font-extrabold mb-4 opacity-20"
                style={{ color: "var(--color-accent)" }}
              >
                0{step.step}
              </div>
              <h3
                className="text-xl font-semibold mb-2"
                style={{ color: "var(--color-text-primary)" }}
              >
                {step.title}
              </h3>
              <p
                className="leading-relaxed"
                style={{ color: "var(--color-text-secondary)" }}
              >
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
