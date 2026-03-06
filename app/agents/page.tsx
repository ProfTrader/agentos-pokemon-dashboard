"use client";

import { AgentList } from "@/components/agent-os/agent-list";
import { MetricCard } from "@/components/agent-os/metric-card";
import { PageIntro } from "@/components/agent-os/page-intro";
import { RetroVisualizer } from "@/components/agent-os/retro-visualizer";
import { useAgentOS } from "@/lib/store";

export default function AgentsPage() {
  const { agents } = useAgentOS();

  const workingCount = agents.filter((agent) => agent.status === "Working").length;
  const cronCount = agents.filter((agent) => agent.status === "Cron").length;
  const idleCount = agents.filter((agent) => agent.status === "Idle").length;

  return (
    <div className="space-y-4">
      <PageIntro
        eyebrow="Agents"
        title="Roster and room movement"
        description="Review the operator roster, model assignments, and the office-floor movement logic in one place. Working agents route to desks, cron agents dock to automation stations, and the lead agent moves through the center command desk."
        meta={`${agents.length} operators visible`}
      />

      <section className="grid gap-4 lg:grid-cols-3">
        <MetricCard
          label="Working"
          value={`${workingCount}`}
          note="Agents routed to desks when active on tasks."
          tone="emerald"
        />
        <MetricCard
          label="Cron"
          value={`${cronCount}`}
          note="Agents pinned to automation stations while jobs run."
          tone="amber"
        />
        <MetricCard
          label="Idle"
          value={`${idleCount}`}
          note="Only idle agents continue to roam inside the room."
        />
      </section>

      <div className="grid gap-4 xl:grid-cols-12">
        <RetroVisualizer className="xl:col-span-8" />

        <section className="panel-shell rounded-[32px] p-5 xl:col-span-4">
          <p className="text-xs uppercase tracking-[0.35em] text-zinc-500">Movement Rules</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Readable by state</h2>
          <div className="mt-5 space-y-3">
            <div className="rounded-[24px] border border-white/8 bg-black/20 p-4">
              <p className="text-sm font-semibold text-white">Desk routing</p>
              <p className="mt-2 text-sm leading-6 text-zinc-400">
                Working agents snap to visible desk stations so task ownership reads cleanly.
              </p>
            </div>
            <div className="rounded-[24px] border border-white/8 bg-black/20 p-4">
              <p className="text-sm font-semibold text-white">Lead command path</p>
              <p className="mt-2 text-sm leading-6 text-zinc-400">
                The main agent moves between labeled center-desk waypoints instead of random tiles.
              </p>
            </div>
            <div className="rounded-[24px] border border-white/8 bg-black/20 p-4">
              <p className="text-sm font-semibold text-white">Sprite priority</p>
              <p className="mt-2 text-sm leading-6 text-zinc-400">
                Agent sprites stay above desks, chairs, and room assets so no one disappears under scenery.
              </p>
            </div>
          </div>
        </section>
      </div>

      <AgentList />
    </div>
  );
}
