"use client";

import { MetricCard } from "@/components/agent-os/metric-card";
import { PageIntro } from "@/components/agent-os/page-intro";
import { QueuePanel } from "@/components/agent-os/queue-panel";
import { SessionsPanel } from "@/components/agent-os/sessions-panel";
import { useAgentOS } from "@/lib/store";

export default function SessionsPage() {
  const { sessions, queue } = useAgentOS();

  const mainSessions = sessions.filter((session) => session.kind === "main").length;
  const automationSessions = sessions.filter((session) => session.kind === "cron").length;
  const queueDepth = queue.reduce((total, lane) => total + lane.depth, 0);

  return (
    <div className="space-y-4">
      <PageIntro
        eyebrow="Sessions"
        title="Session registry and queue lanes"
        description="Keep all main, cron, group, hook, and node contexts on one route. Session tables stay primary, with queue state beside them so operators can inspect workload without losing context."
        meta={`${sessions.length} sessions in view`}
      />

      <section className="grid gap-4 lg:grid-cols-3">
        <MetricCard
          label="Main Sessions"
          value={`${mainSessions}`}
          note="Primary conversation and task loops."
        />
        <MetricCard
          label="Cron Sessions"
          value={`${automationSessions}`}
          note="Isolated runs created for scheduled work."
          tone="amber"
        />
        <MetricCard
          label="Queue Depth"
          value={`${queueDepth}`}
          note={`${queue.length} lanes currently tracked`}
          tone="emerald"
        />
      </section>

      <div className="grid gap-4 xl:grid-cols-12">
        <SessionsPanel className="xl:col-span-8" />
        <QueuePanel className="xl:col-span-4" />
      </div>
    </div>
  );
}
