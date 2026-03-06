"use client";

import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const statuses = [
  {
    status: "PASS",
    label: "Security scan passed",
    detail: "No vulnerabilities detected",
    color: "#10b981",
    icon: "\u2713",
  },
  {
    status: "WARN",
    label: "Review needed",
    detail: "Minor issues found, manual review recommended",
    color: "#f59e0b",
    icon: "\u26A0",
  },
  {
    status: "BLOCK",
    label: "Rejected",
    detail: "Critical vulnerabilities detected, blocked from marketplace",
    color: "#ef4444",
    icon: "\u2717",
  },
];

export function SecuritySection() {
  const containerRef = useScrollAnimation<HTMLElement>();

  return (
    <section ref={containerRef} className="py-20">
      <div className="mx-auto max-w-6xl px-6">
        <h2
          className="animate-on-scroll text-3xl font-bold text-center mb-4"
          style={{ color: "var(--color-text-primary)" }}
        >
          Trust Framework
        </h2>
        <p
          className="animate-on-scroll text-center mb-12 max-w-2xl mx-auto"
          style={{ color: "var(--color-text-secondary)" }}
        >
          Every skill goes through automated security scanning before it
          reaches the marketplace
        </p>

        <div className="max-w-2xl mx-auto space-y-4">
          {statuses.map((s, i) => (
            <div
              key={s.status}
              className={`animate-on-scroll stagger-${i + 1} rounded-xl p-5 flex items-center gap-4`}
              style={{
                backgroundColor: "var(--color-bg-card)",
                border: "1px solid var(--color-border)",
                borderLeft: `4px solid ${s.color}`,
              }}
            >
              <div
                className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                style={{ backgroundColor: s.color }}
              >
                {s.icon}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className="text-xs font-bold tracking-wider uppercase"
                    style={{ color: s.color }}
                  >
                    {s.status}
                  </span>
                  <span
                    className="font-semibold"
                    style={{ color: "var(--color-text-primary)" }}
                  >
                    {s.label}
                  </span>
                </div>
                <p
                  className="text-sm"
                  style={{ color: "var(--color-text-secondary)" }}
                >
                  {s.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
