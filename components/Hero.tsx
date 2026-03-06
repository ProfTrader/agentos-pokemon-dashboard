"use client";

import { useScrollAnimation } from "@/hooks/useScrollAnimation";

export function Hero() {
  const containerRef = useScrollAnimation<HTMLElement>();

  return (
    <section
      ref={containerRef}
      className="relative flex min-h-screen flex-col items-center justify-center px-6 pt-24 text-center"
    >
      <div className="animate-on-scroll max-w-3xl">
        <h1
          className="text-5xl font-extrabold leading-tight tracking-tight sm:text-6xl lg:text-7xl"
          style={{ color: "var(--color-text-primary)" }}
        >
          The premium marketplace for{" "}
          <span style={{ color: "var(--color-accent)" }}>
            AI agent skills
          </span>
        </h1>

        <p
          className="mt-6 text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed"
          style={{ color: "var(--color-text-secondary)" }}
        >
          Browse, install, and monetize curated skills for your AI agents.
          Every skill is verified, secure, and ready to use.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            className="rounded-xl px-8 py-3.5 text-base font-semibold text-white transition-all duration-200 hover:scale-105 active:scale-95"
            style={{ backgroundColor: "var(--color-accent)" }}
          >
            Join Waitlist
          </button>
          <button
            className="rounded-xl px-8 py-3.5 text-base font-semibold transition-all duration-200 hover:scale-105 active:scale-95"
            style={{
              color: "var(--color-text-primary)",
              border: "1px solid var(--color-border)",
            }}
          >
            Browse Skills
          </button>
        </div>
      </div>
    </section>
  );
}
