"use client";

import { CronJobsPanel } from "@/components/agent-os/cron-jobs-panel";
import { MetricCard } from "@/components/agent-os/metric-card";
import { PageIntro } from "@/components/agent-os/page-intro";
import { useAgentOS } from "@/lib/store";

export default function SchedulingPage() {
  const { cronJobs, agents } = useAgentOS();

  const cronAgents = agents.filter((agent) => agent.status === "Cron").length;
  const workingAgents = agents.filter((agent) => agent.status === "Working").length;
  const nextRun = cronJobs[0]?.nextRun ?? "No upcoming run";

  return (
    <div className="space-y-4">
      <PageIntro
        eyebrow="Scheduling"
        title="Cron jobs and timed automation"
        description="Use this page for scheduled work only. Job tables stay in one place, with quick status cards for cron coverage and the next automation window."
        meta={`${cronJobs.length} scheduled jobs`}
      />

      <section className="grid gap-4 lg:grid-cols-3">
        <MetricCard
          label="Active Jobs"
          value={`${cronJobs.length}`}
          note="Visible cron entries in the current snapshot."
          tone="amber"
        />
        <MetricCard
          label="Cron Agents"
          value={`${cronAgents}`}
          note={`${workingAgents} additional agents are on interactive tasks`}
        />
        <MetricCard
          label="Next Window"
          value={nextRun}
          note="Nearest scheduled run in the dashboard view."
          tone="emerald"
        />
      </section>

      <CronJobsPanel />
    </div>
  );
}
