"use client";

import { problems } from "@/lib/data";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

export function ProblemStatement() {
  const containerRef = useScrollAnimation<HTMLElement>();

  return (
    <section
      ref={containerRef}
      className="py-20"
      style={{ backgroundColor: "var(--color-bg-secondary)" }}
    >
      <div className="mx-auto max-w-6xl px-6">
        <h2
          className="animate-on-scroll text-3xl font-bold text-center mb-4"
          style={{ color: "var(--color-text-primary)" }}
        >
          The Problem
        </h2>
        <p
          className="animate-on-scroll text-center mb-12 max-w-2xl mx-auto"
          style={{ color: "var(--color-text-secondary)" }}
        >
          The AI agent ecosystem is fragmented. Builders deserve better.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {problems.map((problem, i) => (
            <div
              key={problem.title}
              className={`animate-on-scroll stagger-${i + 1} rounded-xl p-6`}
              style={{
                backgroundColor: "var(--color-bg-card)",
                border: "1px solid var(--color-border)",
              }}
            >
              <div className="text-3xl mb-4">{problem.icon}</div>
              <h3
                className="text-xl font-semibold mb-2"
                style={{ color: "var(--color-text-primary)" }}
              >
                {problem.title}
              </h3>
              <p
                className="leading-relaxed"
                style={{ color: "var(--color-text-secondary)" }}
              >
                {problem.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
