"use client";

import { motion } from "motion/react";
import { useAgentOS } from "@/lib/store";

export function QueuePanel({ className = "" }: { className?: string }) {
  const { queue } = useAgentOS();
  const totalDepth = queue.reduce((total, lane) => total + lane.depth, 0);

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut", delay: 0.12 }}
      className={`panel-shell rounded-[32px] p-5 ${className}`}
    >
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-zinc-500">Queue</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Lane health</h2>
        </div>
        <p className="text-sm text-zinc-400">{totalDepth} total queued items</p>
      </div>

      <div className="mt-5 space-y-3">
        {queue.map((lane) => (
          <div key={lane.id} className="rounded-[26px] border border-white/8 bg-black/20 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-medium text-white">{lane.label}</p>
                <p className="mt-1 text-xs uppercase tracking-[0.2em] text-zinc-500">
                  {lane.scope}
                </p>
              </div>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                  lane.state === "Flowing"
                    ? "bg-emerald-400/12 text-emerald-200 ring-1 ring-emerald-300/15"
                    : lane.state === "Queued"
                      ? "bg-amber-300/12 text-amber-100 ring-1 ring-amber-200/15"
                      : "bg-zinc-700/40 text-zinc-200 ring-1 ring-white/8"
                }`}
              >
                {lane.state}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="rounded-2xl border border-white/8 bg-zinc-900/70 px-3 py-2">
                <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">Mode</p>
                <p className="mt-1 font-medium text-zinc-100">{lane.mode}</p>
              </div>
              <div className="rounded-2xl border border-white/8 bg-zinc-900/70 px-3 py-2">
                <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">Depth</p>
                <p className="mt-1 font-medium text-zinc-100">{lane.depth}</p>
              </div>
              <div className="rounded-2xl border border-white/8 bg-zinc-900/70 px-3 py-2">
                <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">Concurrency</p>
                <p className="mt-1 font-medium text-zinc-100">{lane.concurrency}</p>
              </div>
            </div>

            <p className="mt-4 text-sm leading-6 text-zinc-400">{lane.note}</p>
          </div>
        ))}
      </div>
    </motion.section>
  );
}
