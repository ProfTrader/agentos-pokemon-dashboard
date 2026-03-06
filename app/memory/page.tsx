"use client";

import { MemoryPanel } from "@/components/agent-os/memory-panel";
import { MetricCard } from "@/components/agent-os/metric-card";
import { PageIntro } from "@/components/agent-os/page-intro";
import { useAgentOS } from "@/lib/store";

export default function MemoryPage() {
  const { memory } = useAgentOS();

  return (
    <div className="space-y-4">
      <PageIntro
        eyebrow="Memory"
        title="Search, compaction, and recall"
        description="Keep memory-specific operations on a dedicated route. This page focuses on indexed sources, compaction checkpoints, and the records that support long-term context."
        meta={`Last compaction ${new Date(memory.lastCompaction).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })}`}
      />

      <section className="grid gap-4 lg:grid-cols-3">
        <MetricCard
          label="Daily Files"
          value={`${memory.dailyFiles}`}
          note="Fresh working memory captured in the current window."
        />
        <MetricCard
          label="Indexed Sources"
          value={`${memory.indexedSources}`}
          note={`${memory.longTermFiles} long-term files available`}
          tone="sky"
        />
        <MetricCard
          label="Search Status"
          value={memory.searchStatus}
          note="Current memory search availability."
          tone="emerald"
        />
      </section>

      <MemoryPanel />
    </div>
  );
}
