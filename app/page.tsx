"use client";

import Link from "next/link";
import { MetricCard } from "@/components/agent-os/metric-card";
import { PageIntro } from "@/components/agent-os/page-intro";
import { QueuePanel } from "@/components/agent-os/queue-panel";
import { RetroVisualizer } from "@/components/agent-os/retro-visualizer";
import { useAgentOS } from "@/lib/store";

const workspaceDescriptions = [
  {
    href: "/agents",
    label: "Agents",
    description: "Roster, model routing, and movement state.",
  },
  {
    href: "/sessions",
    label: "Sessions",
    description: "Session registry and queue lanes for live work.",
  },
  {
    href: "/scheduling",
    label: "Scheduling",
    description: "Cron jobs, automation windows, and next runs.",
  },
  {
    href: "/presence",
    label: "Presence",
    description: "Operators, nodes, pairings, and connectivity.",
  },
  {
    href: "/memory",
    label: "Memory",
    description: "Compaction, search, and indexed records.",
  },
  {
    href: "/communications",
    label: "Communications",
    description: "Conference chat, direct dispatch, and cron logs.",
  },
] as const;

export default function Home() {
  const { agents, cronJobs, sessions, queue, presence, nodes, memory, gateway } = useAgentOS();

  const workingCount = agents.filter((agent) => agent.status === "Working").length;
  const cronCount = agents.filter((agent) => agent.status === "Cron").length;
  const activePresence = presence.filter((entry) => entry.state === "Active").length;
  const queueDepth = queue.reduce((total, lane) => total + lane.depth, 0);

  return (
    <div className="space-y-4">
      <PageIntro
        eyebrow="Overview"
        title="Command surface"
        description="Start from the live room, then jump into a focused workspace from the top menu. Each category now loads as its own page so operators can scan the system without one long scroll."
        meta={gateway.mode === "live" ? "OpenClaw live mode" : "Mock data mode"}
      />

      <section className="grid gap-4 lg:grid-cols-4">
        <MetricCard
          label="Roster"
          value={`${agents.length} agents`}
          note={`${workingCount} on task, ${cronCount} on cron duty`}
        />
        <MetricCard
          label="Sessions"
          value={`${sessions.length} indexed`}
          note={`${queueDepth} queued items across visible lanes`}
          tone="emerald"
        />
        <MetricCard
          label="Presence"
          value={`${activePresence} active`}
          note={`${nodes.length} nodes visible in the fleet`}
          tone="sky"
        />
        <MetricCard
          label="Memory"
          value={memory.searchStatus}
          note={`${memory.indexedSources} indexed sources and ${cronJobs.length} scheduled jobs`}
          tone="amber"
        />
      </section>

      <section className="panel-shell rounded-[32px] p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-zinc-500">Workspaces</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">Jump straight to a category</h2>
          </div>
          <p className="text-sm text-zinc-400">
            Top menu routes the same sections into dedicated pages.
          </p>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {workspaceDescriptions.map((workspace) => (
            <Link
              key={workspace.href}
              href={workspace.href}
              className="rounded-[26px] border border-white/8 bg-black/20 p-4 transition hover:border-emerald-300/20 hover:bg-white/6"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-lg font-semibold text-white">{workspace.label}</p>
                <span className="rounded-full border border-white/8 px-2.5 py-1 text-xs uppercase tracking-[0.18em] text-zinc-400">
                  Open
                </span>
              </div>
              <p className="mt-3 text-sm leading-6 text-zinc-400">{workspace.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-12">
        <RetroVisualizer className="xl:col-span-8" />
        <QueuePanel className="xl:col-span-4" />
      </div>
    </div>
  );
}
