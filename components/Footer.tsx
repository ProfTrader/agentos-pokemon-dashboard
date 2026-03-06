"use client";

import { useScrollAnimation } from "@/hooks/useScrollAnimation";

export function Footer() {
  const containerRef = useScrollAnimation<HTMLElement>();

  return (
    <footer
      ref={containerRef}
      className="py-20"
      style={{
        backgroundColor: "var(--color-bg-secondary)",
        borderTop: "1px solid var(--color-border)",
      }}
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="animate-on-scroll text-center mb-12">
          <h2
            className="text-3xl font-bold mb-4"
            style={{ color: "var(--color-text-primary)" }}
          >
            Get Early Access
          </h2>
          <p
            className="mb-8 max-w-lg mx-auto"
            style={{ color: "var(--color-text-secondary)" }}
          >
            Join the waitlist to be the first to browse, install, and sell AI
            agent skills.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md mx-auto">
            <input
              type="email"
              placeholder="you@example.com"
              className="w-full sm:flex-1 rounded-lg px-4 py-3 text-sm outline-none transition-colors"
              style={{
                backgroundColor: "var(--color-bg-card)",
                border: "1px solid var(--color-border)",
                color: "var(--color-text-primary)",
              }}
            />
            <button
              className="w-full sm:w-auto rounded-lg px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:scale-105 active:scale-95"
              style={{ backgroundColor: "var(--color-accent)" }}
            >
              Join Waitlist
            </button>
          </div>
        </div>

        <div
          className="animate-on-scroll flex flex-col sm:flex-row items-center justify-between gap-4 pt-8"
          style={{ borderTop: "1px solid var(--color-border)" }}
        >
          <div className="flex items-center gap-2 font-bold">
            <span style={{ color: "var(--color-accent)" }}>{"\u26A1"}</span>
            <span>AgentPowers</span>
          </div>

          <div
            className="flex items-center gap-6 text-sm"
            style={{ color: "var(--color-text-tertiary)" }}
          >
            <span>Claude Code</span>
            <span>Claude Desktop</span>
            <span
              className="opacity-60"
              title="Coming soon"
            >
              OpenAI Soon
            </span>
          </div>

          <div
            className="text-sm"
            style={{ color: "var(--color-text-tertiary)" }}
          >
            &copy; 2026 AgentPowers
          </div>
        </div>
      </div>
    </footer>
  );
}
