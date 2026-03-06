"use client";

import { MetricCard } from "@/components/agent-os/metric-card";
import { PageIntro } from "@/components/agent-os/page-intro";
import { PresencePanel } from "@/components/agent-os/presence-panel";
import { useAgentOS } from "@/lib/store";

export default function PresencePage() {
  const { presence, nodes } = useAgentOS();

  const activePresence = presence.filter((entry) => entry.state === "Active").length;
  const stalePresence = presence.filter((entry) => entry.state === "Stale").length;
  const pairedNodes = nodes.filter((node) => node.paired).length;

  return (
    <div className="space-y-4">
      <PageIntro
        eyebrow="Presence"
        title="Operators, devices, and links"
        description="Track who is connected, which runtimes are paired, and whether endpoints are active, idle, or stale. This page keeps presence and node inventory isolated from the rest of the dashboard."
        meta={`${presence.length} endpoints and ${nodes.length} nodes`}
      />

      <section className="grid gap-4 lg:grid-cols-3">
        <MetricCard
          label="Active Endpoints"
          value={`${activePresence}`}
          note="Hosts currently reporting healthy presence."
          tone="sky"
        />
        <MetricCard
          label="Paired Nodes"
          value={`${pairedNodes}`}
          note="Nodes already approved for command routing."
        />
        <MetricCard
          label="Stale"
          value={`${stalePresence}`}
          note="Endpoints that need operator attention."
          tone="amber"
        />
      </section>

      <PresencePanel />
    </div>
  );
}
