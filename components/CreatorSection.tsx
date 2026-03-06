"use client";

import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { TerminalDemo } from "./TerminalDemo";

const benefits = [
  "Set your own price for every skill",
  "Only 10% commission vs 30% on other platforms",
  "Real-time analytics and install tracking",
  "Automatic security scanning on publish",
  "Direct payouts to your account",
];

export function CreatorSection() {
  const containerRef = useScrollAnimation<HTMLElement>();

  return (
    <section
      ref={containerRef}
      className="py-20"
      style={{ backgroundColor: "var(--color-bg-secondary)" }}
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2
              className="animate-on-scroll text-3xl font-bold mb-4"
              style={{ color: "var(--color-text-primary)" }}
            >
              Built for Creators
            </h2>
            <p
              className="animate-on-scroll mb-8 leading-relaxed"
              style={{ color: "var(--color-text-secondary)" }}
            >
              Publish your skills in seconds. Set your price, and start
              earning from every install. We handle security, payments, and
              distribution.
            </p>

            <ul className="space-y-3">
              {benefits.map((benefit, i) => (
                <li
                  key={i}
                  className={`animate-on-scroll stagger-${i + 1} flex items-center gap-3`}
                >
                  <span
                    className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-xs text-white"
                    style={{ backgroundColor: "var(--color-badge-devops)" }}
                  >
                    {"\u2713"}
                  </span>
                  <span style={{ color: "var(--color-text-primary)" }}>
                    {benefit}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="animate-on-scroll">
            <TerminalDemo />
          </div>
        </div>
      </div>
    </section>
  );
}
