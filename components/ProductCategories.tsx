"use client";

import { productCategories } from "@/lib/data";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { useMagneticHover } from "@/hooks/useMagneticHover";

function CategoryCard({
  category,
}: {
  category: (typeof productCategories)[number];
}) {
  const { ref, handleMouseMove, handleMouseLeave } =
    useMagneticHover<HTMLDivElement>();

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="rounded-xl p-6 cursor-pointer"
      style={{
        backgroundColor: "var(--color-bg-card)",
        border: "1px solid var(--color-border)",
        boxShadow: "var(--shadow-card)",
        willChange: "transform",
        transition: "transform 0.15s ease-out, box-shadow 0.2s ease",
      }}
    >
      <div className="text-3xl mb-3">{category.icon}</div>
      <h3
        className="text-lg font-semibold mb-1"
        style={{ color: "var(--color-text-primary)" }}
      >
        {category.name}
      </h3>
      <p
        className="text-sm mb-3 leading-relaxed"
        style={{ color: "var(--color-text-secondary)" }}
      >
        {category.description}
      </p>
      <span
        className="text-sm font-medium"
        style={{ color: "var(--color-accent)" }}
      >
        {category.count} available
      </span>
    </div>
  );
}

export function ProductCategories() {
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
          Product Categories
        </h2>
        <p
          className="animate-on-scroll text-center mb-12 max-w-2xl mx-auto"
          style={{ color: "var(--color-text-secondary)" }}
        >
          Four types of skills to supercharge your AI agents
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {productCategories.map((category, i) => (
            <div
              key={category.name}
              className={`animate-on-scroll stagger-${i + 1}`}
            >
              <CategoryCard category={category} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
