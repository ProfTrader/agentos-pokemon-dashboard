"use client";

import { motion } from "motion/react";
import { useAgentOS } from "@/lib/store";

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function SessionsPanel({ className = "" }: { className?: string }) {
  const { sessions, getAgentById } = useAgentOS();

  return (
    <motion.section
      id="sessions"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }}
      className={`panel-shell scroll-mt-28 rounded-[32px] p-5 ${className}`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-zinc-500">Sessions</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Live session registry</h2>
        </div>
        <p className="text-sm text-zinc-400">
          Main, cron, group, hook, and node contexts in one table
        </p>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="min-w-full text-left text-sm text-zinc-300">
          <thead className="text-xs uppercase tracking-[0.24em] text-zinc-500">
            <tr className="border-b border-white/8">
              <th className="px-3 py-3 font-medium">Key</th>
              <th className="px-3 py-3 font-medium">Kind</th>
              <th className="px-3 py-3 font-medium">Agent</th>
              <th className="px-3 py-3 font-medium">Queue Mode</th>
              <th className="px-3 py-3 font-medium">Model</th>
              <th className="px-3 py-3 font-medium">Messages</th>
              <th className="px-3 py-3 font-medium">Updated</th>
              <th className="px-3 py-3 font-medium">Preview</th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((session) => {
              const agent = session.agentId ? getAgentById(session.agentId) : undefined;

              return (
                <tr key={session.id} className="border-b border-white/6 align-top last:border-b-0">
                  <td className="px-3 py-4">
                    <p className="font-medium text-white">{session.key}</p>
                    <p className="mt-1 text-xs text-zinc-500">{session.runState}</p>
                  </td>
                  <td className="px-3 py-4 capitalize text-zinc-300">{session.kind}</td>
                  <td className="px-3 py-4">
                    {agent ? (
                      <div>
                        <p className="font-medium text-white">{agent.name}</p>
                        <p className="text-xs text-zinc-500">{agent.role}</p>
                      </div>
                    ) : (
                      <span className="text-zinc-500">System</span>
                    )}
                  </td>
                  <td className="px-3 py-4 capitalize text-zinc-300">{session.queueMode}</td>
                  <td className="px-3 py-4 text-zinc-300">{session.model || "Default"}</td>
                  <td className="px-3 py-4 text-zinc-300">{session.messageCount}</td>
                  <td className="px-3 py-4 text-zinc-400">{formatTime(session.updatedAt)}</td>
                  <td className="px-3 py-4 text-zinc-400">
                    <p className="max-w-[26rem] truncate">{session.preview}</p>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </motion.section>
  );
}
