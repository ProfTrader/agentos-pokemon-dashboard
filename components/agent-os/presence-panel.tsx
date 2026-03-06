"use client";

import { motion } from "motion/react";
import { useAgentOS } from "@/lib/store";

export function PresencePanel({ className = "" }: { className?: string }) {
  const { presence, nodes } = useAgentOS();

  return (
    <motion.section
      id="presence"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut", delay: 0.16 }}
      className={`panel-shell scroll-mt-28 rounded-[32px] p-5 ${className}`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-zinc-500">Presence</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">People, nodes, and links</h2>
        </div>
        <p className="text-sm text-zinc-400">
          {presence.length} presence entries / {nodes.length} nodes
        </p>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="min-w-full text-left text-sm text-zinc-300">
          <thead className="text-xs uppercase tracking-[0.24em] text-zinc-500">
            <tr className="border-b border-white/8">
              <th className="px-3 py-3 font-medium">Host</th>
              <th className="px-3 py-3 font-medium">Mode</th>
              <th className="px-3 py-3 font-medium">State</th>
              <th className="px-3 py-3 font-medium">Roles</th>
              <th className="px-3 py-3 font-medium">Device</th>
              <th className="px-3 py-3 font-medium">Last Seen</th>
            </tr>
          </thead>
          <tbody>
            {presence.map((entry) => (
              <tr key={entry.id} className="border-b border-white/6 align-top last:border-b-0">
                <td className="px-3 py-4">
                  <p className="font-medium text-white">{entry.host}</p>
                  <p className="mt-1 text-xs text-zinc-500">{entry.ip ?? "internal"}</p>
                </td>
                <td className="px-3 py-4 text-zinc-300">{entry.mode}</td>
                <td className="px-3 py-4">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      entry.state === "Active"
                        ? "bg-emerald-400/12 text-emerald-200 ring-1 ring-emerald-300/15"
                        : entry.state === "Idle"
                          ? "bg-amber-300/12 text-amber-100 ring-1 ring-amber-200/15"
                          : "bg-zinc-700/40 text-zinc-200 ring-1 ring-white/8"
                    }`}
                  >
                    {entry.state}
                  </span>
                </td>
                <td className="px-3 py-4 text-zinc-400">{entry.roles.join(", ") || "None"}</td>
                <td className="px-3 py-4 text-zinc-400">{entry.deviceFamily ?? "Unknown"}</td>
                <td className="px-3 py-4 text-zinc-400">{entry.lastSeenSeconds}s ago</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-zinc-500">Nodes</p>
            <h3 className="mt-2 text-lg font-semibold text-white">Connected runtimes</h3>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm text-zinc-300">
            <thead className="text-xs uppercase tracking-[0.24em] text-zinc-500">
              <tr className="border-b border-white/8">
                <th className="px-3 py-3 font-medium">Node</th>
                <th className="px-3 py-3 font-medium">Device</th>
                <th className="px-3 py-3 font-medium">Status</th>
                <th className="px-3 py-3 font-medium">Paired</th>
                <th className="px-3 py-3 font-medium">Capabilities</th>
                <th className="px-3 py-3 font-medium">Commands</th>
              </tr>
            </thead>
            <tbody>
              {nodes.map((node) => (
                <tr key={node.id} className="border-b border-white/6 align-top last:border-b-0">
                  <td className="px-3 py-4">
                    <p className="font-medium text-white">{node.name}</p>
                    <p className="mt-1 text-xs text-zinc-500">{node.id}</p>
                  </td>
                  <td className="px-3 py-4 text-zinc-400">{node.deviceFamily}</td>
                  <td className="px-3 py-4 text-zinc-300">{node.status}</td>
                  <td className="px-3 py-4 text-zinc-400">{node.paired ? "Yes" : "No"}</td>
                  <td className="px-3 py-4 text-zinc-400">{node.caps.join(", ") || "None"}</td>
                  <td className="px-3 py-4 text-zinc-400">{node.commands}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.section>
  );
}
