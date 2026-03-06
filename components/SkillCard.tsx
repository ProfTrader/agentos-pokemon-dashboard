"use client";

import { useMagneticHover } from "@/hooks/useMagneticHover";
import type { Skill } from "@/lib/data";

interface SkillCardProps {
  skill: Skill;
}

export function SkillCard({ skill }: SkillCardProps) {
  const { ref, handleMouseMove, handleMouseLeave } =
    useMagneticHover<HTMLDivElement>();

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="flex-shrink-0 w-72 rounded-xl p-5 cursor-pointer"
      style={{
        backgroundColor: "var(--color-bg-card)",
        border: "1px solid var(--color-border)",
        boxShadow: "var(--shadow-card)",
        willChange: "transform",
        transition: "transform 0.15s ease-out, box-shadow 0.2s ease",
      }}
    >
      <div className="flex items-center justify-between mb-3">
        <span
          className="rounded-md px-2.5 py-1 text-xs font-semibold text-white"
          style={{ backgroundColor: skill.categoryColor }}
        >
          {skill.category}
        </span>
        <span
          className="text-lg font-bold"
          style={{ color: "var(--color-text-primary)" }}
        >
          ${skill.price}
        </span>
      </div>

      <h3
        className="text-base font-semibold mb-1"
        style={{ color: "var(--color-text-primary)" }}
      >
        {skill.name}
      </h3>

      <p
        className="text-sm mb-4 leading-relaxed"
        style={{ color: "var(--color-text-secondary)" }}
      >
        {skill.description}
      </p>

      <div
        className="flex items-center gap-3 text-sm"
        style={{ color: "var(--color-text-tertiary)" }}
      >
        <span className="flex items-center gap-1">
          <span style={{ color: "#f59e0b" }}>{"\u2605"}</span>
          {skill.rating}
        </span>
        <span>{skill.installs} installs</span>
        {skill.verified && (
          <span
            className="ml-auto text-xs font-medium"
            style={{ color: "var(--color-badge-devops)" }}
          >
            {"\u2713"} Verified
          </span>
        )}
      </div>
    </div>
  );
}
