"use client";

import { ChatPanel } from "@/components/agent-os/chat-panel";
import { MetricCard } from "@/components/agent-os/metric-card";
import { PageIntro } from "@/components/agent-os/page-intro";
import { useAgentOS } from "@/lib/store";

export default function CommunicationsPage() {
  const { agents, chatMessages, gateway } = useAgentOS();

  const conferenceMessages = chatMessages.filter(
    (message) => message.channel === "Conference",
  ).length;
  const directMessages = chatMessages.filter((message) => message.channel === "Direct").length;
  const cronMessages = chatMessages.filter(
    (message) => message.channel === "Cron Logs",
  ).length;

  return (
    <div className="space-y-4">
      <PageIntro
        eyebrow="Communications"
        title="Chat and operator dispatch"
        description="Keep conference traffic, direct instructions, and cron logs on their own route. Operators can focus on messaging without scrolling through sessions, memory, and presence in the same view."
        meta={gateway.mode === "live" ? "Gateway-backed messaging" : "Mock room messaging"}
      />

      <section className="grid gap-4 lg:grid-cols-4">
        <MetricCard
          label="Conference"
          value={`${conferenceMessages}`}
          note="Messages broadcast across the room."
        />
        <MetricCard
          label="Direct"
          value={`${directMessages}`}
          note={`${agents.length} agents available for dispatch`}
          tone="emerald"
        />
        <MetricCard
          label="Cron Logs"
          value={`${cronMessages}`}
          note="Read-only automation updates."
          tone="amber"
        />
        <MetricCard
          label="Data Source"
          value={gateway.label}
          note={gateway.connected ? "Connected and syncing" : "Fallback snapshot active"}
          tone="sky"
        />
      </section>

      <ChatPanel />
    </div>
  );
}
