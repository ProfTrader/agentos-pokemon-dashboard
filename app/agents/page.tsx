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
        description="Review the operator roster, model assignments, and the office-floor simulator in one place. Agents now route between Waiting Desk, On-Demand Desk, Working Desk, and Reporting Desk instead of drifting through random tiles."
        meta={`${agents.length} operators visible`}
      />

      <section className="grid gap-4 lg:grid-cols-3">
        <MetricCard
          label="Working"
          value={`${workingCount}`}
          note="Active work routes through the On-Demand, Working, and Reporting desks."
          tone="emerald"
        />
        <MetricCard
          label="Cron"
          value={`${cronCount}`}
          note="Cron operators use the same work loop while their jobs are executing."
          tone="amber"
        />
        <MetricCard
          label="Idle"
          value={`${idleCount}`}
          note="Idle agents hold the Waiting Desk and rotate through coffee, water, plant, and handoff stops."
        />
      </section>

      <div className="grid gap-4 xl:grid-cols-12">
        <RetroVisualizer className="xl:col-span-8" />

        <section className="panel-shell rounded-[32px] p-5 xl:col-span-4">
          <p className="text-xs uppercase tracking-[0.35em] text-zinc-500">Movement Rules</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Readable by state</h2>
          <div className="mt-5 space-y-3">
            <div className="rounded-[24px] border border-white/8 bg-black/20 p-4">
              <p className="text-sm font-semibold text-white">Waiting loop</p>
              <p className="mt-2 text-sm leading-6 text-zinc-400">
                Waiting Desk is now the home base. Idle agents stage there, then branch to coffee,
                water, plant patrols, or the On-Demand Desk when the orchestrator needs them.
              </p>
            </div>
            <div className="rounded-[24px] border border-white/8 bg-black/20 p-4">
              <p className="text-sm font-semibold text-white">Work handoff loop</p>
              <p className="mt-2 text-sm leading-6 text-zinc-400">
                Active agents cycle through On-Demand Desk, Working Desk, and Reporting Desk so
                the room reads like a real dispatch-to-completion route.
              </p>
            </div>
            <div className="rounded-[24px] border border-white/8 bg-black/20 p-4">
              <p className="text-sm font-semibold text-white">Unique sprites</p>
              <p className="mt-2 text-sm leading-6 text-zinc-400">
                Sprite assignment is now collision-aware, so agents stop sharing the same Pokemon
                art until the pool is actually exhausted.
              </p>
            </div>
          </div>
        </section>
      </div>

      <AgentList />
    </div>
  );
}
