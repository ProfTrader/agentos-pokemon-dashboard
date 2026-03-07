import {
  MODEL_OPTIONS,
  MOCK_AGENT_FIXTURES,
  buildAgentPresentations,
} from "@/lib/agent-os/catalog";
import type {
  AgentRecord,
  ChatMessage,
  CronJob,
  DashboardSnapshot,
  MemoryOverview,
  NodeRecord,
  PresenceEntry,
  QueueLane,
  SessionRecord,
} from "@/lib/agent-os/types";

const MOCK_BASE_TIME = Date.parse("2026-03-06T14:00:00.000Z");

function minutesAgo(minutes: number) {
  return new Date(MOCK_BASE_TIME - minutes * 60_000).toISOString();
}

export function makeMessageId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function createInitialMockCronJobs(): CronJob[] {
  return [
    {
      id: "cron-1",
      label: "Pre-market spread scan",
      schedule: "*/15 * * * *",
      nextRun: "03:45 PM",
      agentId: "beta",
      detail: "Routes fresh volatility spikes into the morning queue.",
    },
    {
      id: "cron-2",
      label: "PnL drift reconciliation",
      schedule: "0 * * * *",
      nextRun: "04:00 PM",
      agentId: "gamma",
      detail: "Checks ledger deltas against broker and internal marks.",
    },
    {
      id: "cron-3",
      label: "Research memo digest",
      schedule: "30 18 * * 1-5",
      nextRun: "06:30 PM",
      agentId: "delta",
      detail: "Bundles model notes into the nightly leadership brief.",
    },
    {
      id: "cron-4",
      label: "Compliance archive snapshot",
      schedule: "15 23 * * *",
      nextRun: "11:15 PM",
      agentId: "epsilon",
      detail: "Persists decision traces, prompts, and audit evidence.",
    },
  ];
}

export function createInitialMockMessages(): ChatMessage[] {
  return [
    {
      id: "msg-1",
      channel: "Conference",
      author: "Alpha",
      agentId: "alpha",
      content: "Opening sequence is live. Desk routing moved to the intraday lane.",
      createdAt: minutesAgo(20),
    },
    {
      id: "msg-2",
      channel: "Conference",
      author: "Epsilon",
      agentId: "epsilon",
      content: "Audit rails are clean. No policy drift in the latest runbook diff.",
      createdAt: minutesAgo(17),
    },
    {
      id: "msg-3",
      channel: "Direct",
      author: "You",
      agentId: "alpha",
      content: "Prioritize the London session anomaly queue first.",
      createdAt: minutesAgo(12),
    },
    {
      id: "msg-4",
      channel: "Direct",
      author: "Alpha",
      agentId: "alpha",
      content: "Acknowledged. I am moving the queue ahead of the macro recap.",
      createdAt: minutesAgo(11),
    },
    {
      id: "msg-5",
      channel: "Direct",
      author: "You",
      agentId: "zeta",
      content: "Pin the execution playbooks that were hot this morning.",
      createdAt: minutesAgo(10),
    },
    {
      id: "msg-6",
      channel: "Cron Logs",
      author: "System",
      agentId: "beta",
      content: "Cron job `Pre-market spread scan` completed in 4.2s with zero rejects.",
      createdAt: minutesAgo(14),
    },
    {
      id: "msg-7",
      channel: "Cron Logs",
      author: "System",
      agentId: "epsilon",
      content: "Compliance archive snapshot wrote 64 artifacts to cold storage.",
      createdAt: minutesAgo(9),
    },
  ];
}

function createInitialMockPresence(): PresenceEntry[] {
  return [
    {
      id: "presence-gateway",
      host: "Gateway / Control UI",
      mode: "gateway",
      roles: ["router", "sessions", "cron"],
      state: "Active",
      lastSeenSeconds: 6,
      ip: "127.0.0.1",
      version: "0.9.x",
      deviceFamily: "Server",
      reason: "Primary OpenClaw entrypoint",
    },
    {
      id: "presence-browser",
      host: "Dashboard Browser",
      mode: "operator",
      roles: ["ui", "review"],
      state: "Active",
      lastSeenSeconds: 11,
      ip: "127.0.0.1",
      version: "Next.js",
      deviceFamily: "Desktop",
      reason: "Human control surface",
    },
    {
      id: "presence-mac-node",
      host: "Mac node",
      mode: "node",
      roles: ["canvas", "notifications", "screen"],
      state: "Idle",
      lastSeenSeconds: 84,
      ip: "10.5.0.4",
      version: "macOS app",
      deviceFamily: "macOS",
      reason: "Available for operator actions",
    },
    {
      id: "presence-ios-node",
      host: "Pocket node",
      mode: "node",
      roles: ["camera", "audio", "push"],
      state: "Stale",
      lastSeenSeconds: 612,
      ip: "10.5.0.8",
      version: "iOS app",
      deviceFamily: "iPhone",
      reason: "Needs foreground wake-up",
    },
  ];
}

function createInitialMockNodes(): NodeRecord[] {
  return [
    {
      id: "node-mac",
      name: "Studio Mac",
      connected: true,
      paired: true,
      deviceFamily: "macOS",
      caps: ["Canvas", "Shell", "Notifications"],
      commands: 14,
      status: "Ready",
    },
    {
      id: "node-iphone",
      name: "Pocket iPhone",
      connected: false,
      paired: true,
      deviceFamily: "iOS",
      caps: ["Camera", "Audio", "Push"],
      commands: 2,
      status: "Offline",
    },
    {
      id: "node-browser",
      name: "Review Browser",
      connected: true,
      paired: true,
      deviceFamily: "Web",
      caps: ["Chat", "Control UI"],
      commands: 7,
      status: "Ready",
    },
  ];
}

function createInitialMockMemory(): MemoryOverview {
  return {
    dailyFiles: 18,
    longTermFiles: 126,
    indexedSources: 7,
    searchStatus: "Indexed",
    lastCompaction: minutesAgo(42),
    records: [
      {
        id: "memory-daily",
        label: "Daily memory rollup",
        scope: "workspace",
        status: "Healthy",
        lastUpdated: minutesAgo(12),
        entries: 18,
        note: "Recent room decisions and task summaries.",
      },
      {
        id: "memory-longterm",
        label: "Long-term memory",
        scope: "global",
        status: "Healthy",
        lastUpdated: minutesAgo(28),
        entries: 126,
        note: "Cross-session durable notes and retrieved patterns.",
      },
      {
        id: "memory-index",
        label: "Workspace embeddings",
        scope: "repo",
        status: "Indexed",
        lastUpdated: minutesAgo(34),
        entries: 7,
        note: "Searchable sources for dashboard and operator files.",
      },
      {
        id: "memory-compaction",
        label: "Compaction ledger",
        scope: "ops",
        status: "Pending review",
        lastUpdated: minutesAgo(55),
        entries: 3,
        note: "Recent memory compaction candidates waiting for commit.",
      },
    ],
  };
}

function sortMessages(messages: ChatMessage[]) {
  return [...messages].sort(
    (left, right) => new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime(),
  );
}

function queueModeForAgent(agent: AgentRecord): SessionRecord["queueMode"] {
  if (agent.status === "Cron") {
    return "followup";
  }

  if (agent.id === "alpha") {
    return "steer";
  }

  return agent.status === "Working" ? "collect" : "steer-backlog";
}

function buildMockSessions(snapshot: DashboardSnapshot): SessionRecord[] {
  const messages = sortMessages(snapshot.chatMessages);

  const mainSessions = snapshot.agents.map((agent) => {
    const relevantMessages = messages.filter((message) => {
      if (snapshot.conferenceAgentId === agent.id) {
        return (
          message.channel === "Conference" ||
          (message.channel === "Direct" && message.agentId === agent.id)
        );
      }

      return message.channel === "Direct" && message.agentId === agent.id;
    });
    const lastMessage = relevantMessages.at(-1);

    return {
      id: `session-${agent.id}-main`,
      key: `agent:${agent.id}:main`,
      agentId: agent.id,
      kind: "main",
      runState: agent.status,
      queueMode: queueModeForAgent(agent),
      model: agent.model,
      updatedAt: lastMessage?.createdAt ?? minutesAgo(60 + relevantMessages.length),
      messageCount: relevantMessages.length,
      lastAuthor: lastMessage?.author ?? agent.name,
      preview:
        lastMessage?.content ??
        `${agent.name} session is provisioned and waiting for instructions.`,
    } satisfies SessionRecord;
  });

  const cronSessions: SessionRecord[] = snapshot.cronJobs.map((job, index) => ({
    id: `session-${job.id}`,
    key: `agent:${job.agentId}:cron:${job.id}`,
    agentId: job.agentId,
    kind: "cron",
    runState: "Cron",
    queueMode: "followup",
    model:
      snapshot.agents.find((agent) => agent.id === job.agentId)?.model ??
      MODEL_OPTIONS[index % MODEL_OPTIONS.length],
    updatedAt: minutesAgo(8 + index * 3),
    messageCount: 1 + (index % 3),
    lastAuthor: "System",
    preview: job.detail,
  }));

  return [...mainSessions, ...cronSessions].sort(
    (left, right) => new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime(),
  );
}

function buildMockQueue(snapshot: DashboardSnapshot): QueueLane[] {
  const workingCount = snapshot.agents.filter((agent) => agent.status === "Working").length;
  const idleCount = snapshot.agents.filter((agent) => agent.status === "Idle").length;
  const cronCount = snapshot.agents.filter((agent) => agent.status === "Cron").length;

  return [
    {
      id: "lane-main",
      label: "Main steering lane",
      scope: "conference",
      mode: "steer",
      depth: Math.max(1, workingCount - 1),
      concurrency: 1,
      state: "Flowing",
      note: "Lead session routing and operator broadcasts.",
    },
    {
      id: "lane-direct",
      label: "Direct sessions",
      scope: "per-agent",
      mode: "collect",
      depth: snapshot.sessions.filter((session) => session.kind === "main").length,
      concurrency: 4,
      state: workingCount > 0 ? "Flowing" : "Idle",
      note: "User-to-agent instructions entering dedicated rooms.",
    },
    {
      id: "lane-cron",
      label: "Cron followups",
      scope: "scheduled",
      mode: "followup",
      depth: snapshot.cronJobs.length,
      concurrency: 2,
      state: cronCount > 0 ? "Queued" : "Idle",
      note: "Scheduled outputs writing into downstream sessions.",
    },
    {
      id: "lane-subagent",
      label: "Subagent backlog",
      scope: "spawned work",
      mode: "steer-backlog",
      depth: Math.max(0, idleCount + cronCount - 1),
      concurrency: 3,
      state: idleCount > 1 ? "Queued" : "Idle",
      note: "Fan-out work reserved for later group and node sessions.",
    },
  ];
}

function decorateSnapshot(snapshot: DashboardSnapshot): DashboardSnapshot {
  const sessions = buildMockSessions(snapshot);

  return {
    ...snapshot,
    sessions,
    queue: buildMockQueue({
      ...snapshot,
      sessions,
    }),
  };
}

export function createInitialMockSnapshot(): DashboardSnapshot {
  const presentations = buildAgentPresentations(MOCK_AGENT_FIXTURES.map((fixture) => fixture.id));
  const baseSnapshot: DashboardSnapshot = {
    gateway: {
      mode: "mock",
      connected: true,
      endpoint: null,
      error: null,
      label: "Mock command room",
      pollMs: 8000,
      lastSync: new Date(MOCK_BASE_TIME).toISOString(),
    },
    conferenceAgentId: "alpha",
    agents: MOCK_AGENT_FIXTURES.map((fixture, index) => ({
      ...presentations[index],
      status: fixture.status,
      model: fixture.model,
    })),
    chatMessages: createInitialMockMessages(),
    cronJobs: createInitialMockCronJobs(),
    sessions: [],
    queue: [],
    presence: createInitialMockPresence(),
    nodes: createInitialMockNodes(),
    memory: createInitialMockMemory(),
  };

  return decorateSnapshot(baseSnapshot);
}

export function decorateMockSnapshot(snapshot: DashboardSnapshot) {
  return decorateSnapshot(snapshot);
}

export function pickFallbackModel(index: number) {
  return MODEL_OPTIONS[index % MODEL_OPTIONS.length];
}
