"use client";

import { motion } from "motion/react";
import { AgentList } from "@/components/agent-os/agent-list";
import { ChatPanel } from "@/components/agent-os/chat-panel";
import { CronJobsPanel } from "@/components/agent-os/cron-jobs-panel";
import { DashboardHeader } from "@/components/agent-os/dashboard-header";
import { RetroVisualizer } from "@/components/agent-os/retro-visualizer";
import { useAgentOS } from "@/lib/store";

export function AgentOSDashboard() {
  const { agents, cronJobs } = useAgentOS();

  const workingCount = agents.filter((agent) => agent.status === "Working").length;
  const cronCount = agents.filter((agent) => agent.status === "Cron").length;

  return (
    <div className="relative min-h-screen overflow-hidden bg-zinc-950">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[-14rem] top-[-12rem] h-[28rem] w-[28rem] rounded-full bg-amber-500/10 blur-3xl" />
        <div className="absolute right-[-10rem] top-[4rem] h-[24rem] w-[24rem] rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute bottom-[-10rem] left-1/2 h-[30rem] w-[30rem] -translate-x-1/2 rounded-full bg-indigo-500/10 blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-screen w-full max-w-[1680px] flex-col gap-4 p-4 sm:p-6 lg:p-8">
        <DashboardHeader />

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="grid gap-4 lg:grid-cols-12"
        >
          <div className="panel-shell rounded-[28px] p-5 lg:col-span-4">
            <p className="text-xs uppercase tracking-[0.35em] text-zinc-500">
              Live Firm Snapshot
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/8 bg-white/4 p-4">
                <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Roster</p>
                <p className="mt-3 text-3xl font-semibold text-white">{agents.length}</p>
                <p className="mt-1 text-sm text-zinc-400">Agents in the room</p>
              </div>
              <div className="rounded-2xl border border-emerald-400/15 bg-emerald-400/6 p-4">
                <p className="text-xs uppercase tracking-[0.3em] text-emerald-300/70">
                  Working
                </p>
                <p className="mt-3 text-3xl font-semibold text-emerald-300">
                  {workingCount}
                </p>
                <p className="mt-1 text-sm text-emerald-100/70">Hands on active flow</p>
              </div>
              <div className="rounded-2xl border border-amber-300/15 bg-amber-300/6 p-4">
                <p className="text-xs uppercase tracking-[0.3em] text-amber-200/70">Cron</p>
                <p className="mt-3 text-3xl font-semibold text-amber-200">{cronCount}</p>
                <p className="mt-1 text-sm text-amber-100/70">{cronJobs.length} tasks queued</p>
              </div>
            </div>
          </div>

          <div className="panel-shell rounded-[28px] p-5 lg:col-span-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.35em] text-zinc-500">
                  Room Status
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-white">
                  Retro visualizer and control panels wrapped into a single command surface.
                </h2>
              </div>
              <div className="grid grid-cols-3 gap-3 text-sm text-zinc-300 sm:w-[24rem]">
                <div className="rounded-2xl border border-white/8 bg-black/20 p-3">
                  <p className="text-zinc-500">Movement</p>
                  <p className="mt-1 font-medium text-white">Spring driven</p>
                </div>
                <div className="rounded-2xl border border-white/8 bg-black/20 p-3">
                  <p className="text-zinc-500">Sprites</p>
                  <p className="mt-1 font-medium text-white">HeartGold era</p>
                </div>
                <div className="rounded-2xl border border-white/8 bg-black/20 p-3">
                  <p className="text-zinc-500">Theme</p>
                  <p className="mt-1 font-medium text-white">Dark Bento Grid</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid flex-1 gap-4 lg:grid-cols-12 lg:auto-rows-[minmax(220px,auto)]">
          <AgentList className="lg:col-span-3 lg:row-span-2" />
          <RetroVisualizer className="lg:col-span-6 lg:row-span-2" />
          <CronJobsPanel className="lg:col-span-3" />
          <ChatPanel className="lg:col-span-9" />
        </div>
      </div>
    </div>
  );
}
