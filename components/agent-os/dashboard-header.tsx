"use client";

import { motion } from "motion/react";
import { useAgentOS } from "@/lib/store";

export function DashboardHeader() {
  const { agents, cronJobs, gateway, isLoading } = useAgentOS();
  const activeRuns = agents.filter((agent) => agent.status !== "Idle").length;

  return (
    <motion.header
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="panel-shell rounded-[32px] px-5 py-5 sm:px-6"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-zinc-500">
            Firm Command Center
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h1 className="text-4xl font-semibold tracking-[-0.06em] text-white sm:text-5xl">
              AgentOS
            </h1>
            <div className="flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-sm text-emerald-200">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-300" />
              </span>
              System Online
            </div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
            <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">Data Source</p>
            <p className="mt-2 text-lg font-semibold text-white">{gateway.label}</p>
            <p className="mt-1 text-xs text-zinc-500">
              {gateway.connected ? "Connected" : "Fallback active"}
            </p>
          </div>
          <div className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
            <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">Active Runs</p>
            <p className="mt-2 text-lg font-semibold text-white">{activeRuns} agents</p>
            <p className="mt-1 text-xs text-zinc-500">{cronJobs.length} cron jobs visible</p>
          </div>
          <div className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
            <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">Sync State</p>
            <p className="mt-2 text-lg font-semibold text-white">
              {isLoading ? "Syncing" : "Ready"}
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              {new Date(gateway.lastSync).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
        </div>
      </div>
    </motion.header>
  );
}
