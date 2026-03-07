"use client";

import { useEffect, useState } from "react";
import { AgentList } from "@/components/agent-os/agent-list";
import { MetricCard } from "@/components/agent-os/metric-card";
import { OperationsHud } from "@/components/agent-os/operations-hud";
import { PageIntro } from "@/components/agent-os/page-intro";
import { RetroVisualizer } from "@/components/agent-os/retro-visualizer";
import { useAgentOS } from "@/lib/store";

export default function AgentsPage() {
  const { agents, conferenceAgentId } = useAgentOS();
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);

  const workingCount = agents.filter((agent) => agent.status === "Working").length;
  const cronCount = agents.filter((agent) => agent.status === "Cron").length;
  const idleCount = agents.filter((agent) => agent.status === "Idle").length;

  useEffect(() => {
    if (!agents.length) {
      return;
    }

    const nextSelectedAgentId =
      selectedAgentId && agents.some((agent) => agent.id === selectedAgentId)
        ? selectedAgentId
        : conferenceAgentId;

    if (nextSelectedAgentId !== selectedAgentId) {
      setSelectedAgentId(nextSelectedAgentId);
    }
  }, [agents, conferenceAgentId, selectedAgentId]);

  return (
    <div className="space-y-4">
      <PageIntro
        eyebrow="Agents"
        title="Roster and room movement"
        description="Review the operator roster, model assignments, and the office-floor simulator in one place. The room now behaves like a scene-driven operations stage with focused agent selection, anchored labels, and live dispatch HUD context."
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
        <RetroVisualizer
          className="xl:col-span-8"
          selectedAgentId={selectedAgentId ?? undefined}
          onSelectAgent={setSelectedAgentId}
        />

        <OperationsHud
          className="xl:col-span-4"
          selectedAgentId={selectedAgentId}
          onSelectAgent={setSelectedAgentId}
        />
      </div>

      <AgentList />
    </div>
  );
}
