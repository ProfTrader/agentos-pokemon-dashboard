"use client";

import { motion } from "motion/react";
import { useAgentOS } from "@/lib/store";

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function MemoryPanel({ className = "" }: { className?: string }) {
  const { memory } = useAgentOS();

  return (
    <motion.section
      id="memory"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut", delay: 0.18 }}
      className={`panel-shell scroll-mt-28 rounded-[32px] p-5 ${className}`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-zinc-500">Memory</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Search and compaction</h2>
        </div>
        <p className="text-sm text-zinc-400">
          Last compaction checkpoint {formatTime(memory.lastCompaction)}
        </p>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-4">
        <div className="rounded-[24px] border border-white/8 bg-black/20 p-4">
          <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Daily Files</p>
          <p className="mt-2 text-2xl font-semibold text-white">{memory.dailyFiles}</p>
        </div>
        <div className="rounded-[24px] border border-white/8 bg-black/20 p-4">
          <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Long-Term</p>
          <p className="mt-2 text-2xl font-semibold text-white">{memory.longTermFiles}</p>
        </div>
        <div className="rounded-[24px] border border-white/8 bg-black/20 p-4">
          <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Indexed Sources</p>
          <p className="mt-2 text-2xl font-semibold text-white">{memory.indexedSources}</p>
        </div>
        <div className="rounded-[24px] border border-white/8 bg-black/20 p-4">
          <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Search Status</p>
          <p className="mt-2 text-2xl font-semibold text-white">{memory.searchStatus}</p>
        </div>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="min-w-full text-left text-sm text-zinc-300">
          <thead className="text-xs uppercase tracking-[0.24em] text-zinc-500">
            <tr className="border-b border-white/8">
              <th className="px-3 py-3 font-medium">Record</th>
              <th className="px-3 py-3 font-medium">Scope</th>
              <th className="px-3 py-3 font-medium">Status</th>
              <th className="px-3 py-3 font-medium">Entries</th>
              <th className="px-3 py-3 font-medium">Updated</th>
              <th className="px-3 py-3 font-medium">Note</th>
            </tr>
          </thead>
          <tbody>
            {memory.records.map((record) => (
              <tr key={record.id} className="border-b border-white/6 align-top last:border-b-0">
                <td className="px-3 py-4">
                  <p className="font-medium text-white">{record.label}</p>
                </td>
                <td className="px-3 py-4 text-zinc-300">{record.scope}</td>
                <td className="px-3 py-4 text-zinc-300">{record.status}</td>
                <td className="px-3 py-4 text-zinc-300">{record.entries}</td>
                <td className="px-3 py-4 text-zinc-400">{formatTime(record.lastUpdated)}</td>
                <td className="px-3 py-4 text-zinc-400">
                  <p className="max-w-[30rem] leading-6">{record.note}</p>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.section>
  );
}
