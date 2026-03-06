"use client";

import { useRef } from "react";
import { SkillCard } from "./SkillCard";
import { skills } from "@/lib/data";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

export function SkillCarousel() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const containerRef = useScrollAnimation<HTMLElement>();

  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({
      left: direction === "left" ? -300 : 300,
      behavior: "smooth",
    });
  };

  return (
    <section ref={containerRef} className="py-20 overflow-hidden">
      <div className="mx-auto max-w-6xl px-6 mb-8 animate-on-scroll">
        <h2
          className="text-3xl font-bold"
          style={{ color: "var(--color-text-primary)" }}
        >
          Featured Skills
        </h2>
        <p
          className="mt-2"
          style={{ color: "var(--color-text-secondary)" }}
        >
          Curated tools trusted by thousands of developers
        </p>
      </div>

      <div className="relative">
        <button
          onClick={() => scroll("left")}
          className="absolute left-2 top-1/2 -translate-y-1/2 z-10 h-10 w-10 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-110"
          style={{
            backgroundColor: "var(--color-bg-header)",
            border: "1px solid var(--color-border)",
            backdropFilter: "blur(8px)",
          }}
          aria-label="Scroll left"
        >
          {"\u2190"}
        </button>
        <button
          onClick={() => scroll("right")}
          className="absolute right-2 top-1/2 -translate-y-1/2 z-10 h-10 w-10 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-110"
          style={{
            backgroundColor: "var(--color-bg-header)",
            border: "1px solid var(--color-border)",
            backdropFilter: "blur(8px)",
          }}
          aria-label="Scroll right"
        >
          {"\u2192"}
        </button>

        <div
          ref={scrollRef}
          className="flex gap-5 overflow-x-auto px-6 pb-4 hide-scrollbar snap-x snap-mandatory"
        >
          {[...skills, ...skills].map((skill, i) => (
            <div
              key={`${skill.id}-${i}`}
              className="snap-start animate-on-scroll"
            >
              <SkillCard skill={skill} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
