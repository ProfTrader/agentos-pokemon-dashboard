"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "Overview" },
  { href: "/agents", label: "Agents" },
  { href: "/sessions", label: "Sessions" },
  { href: "/scheduling", label: "Scheduling" },
  { href: "/presence", label: "Presence" },
  { href: "/memory", label: "Memory" },
  { href: "/communications", label: "Communications" },
] as const;

export function TopNavigation() {
  const pathname = usePathname();

  return (
    <nav className="hide-scrollbar overflow-x-auto">
      <div className="flex min-w-max items-center gap-2">
        {navItems.map((item) => {
          const isActive =
            item.href === "/" ? pathname === item.href : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`rounded-full px-4 py-2.5 text-sm font-medium transition ${
                isActive
                  ? "bg-emerald-400 text-zinc-950"
                  : "border border-white/10 bg-black/20 text-zinc-300 hover:bg-white/8"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
