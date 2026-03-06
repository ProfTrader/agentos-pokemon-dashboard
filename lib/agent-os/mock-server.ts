import "server-only";

import {
  createInitialMockSnapshot,
  decorateMockSnapshot,
  makeMessageId,
} from "@/lib/agent-os/mock-snapshot";
import type { ChatTab, DashboardSnapshot } from "@/lib/agent-os/types";

let mockSnapshot = createInitialMockSnapshot();

const directReplyPool = [
  "Routing confirmed. I will keep the result pinned in your direct queue.",
  "On it. I am reordering the task graph and publishing the next checkpoint.",
  "Understood. I will keep the run quiet unless confidence slips.",
];

const conferenceReplyPool = [
  "Conference note accepted. I am syncing the wider team context now.",
  "The room has the update. I pushed it to the shared execution thread.",
  "Broadcast registered. Any downstream exceptions will surface in cron logs.",
];

function cloneSnapshot(snapshot: DashboardSnapshot) {
  return structuredClone(snapshot);
}

function pickReply(channel: ChatTab) {
  const pool = channel === "Direct" ? directReplyPool : conferenceReplyPool;
  return pool[Math.floor(Math.random() * pool.length)];
}

function commitMockSnapshot(snapshot: DashboardSnapshot) {
  mockSnapshot = decorateMockSnapshot({
    ...snapshot,
    gateway: {
      ...snapshot.gateway,
      lastSync: new Date().toISOString(),
    },
  });

  return getMockDashboardSnapshot();
}

export function getMockDashboardSnapshot(modeOverride?: Partial<DashboardSnapshot["gateway"]>) {
  const snapshot = cloneSnapshot(mockSnapshot);

  if (modeOverride) {
    snapshot.gateway = {
      ...snapshot.gateway,
      ...modeOverride,
    };
  }

  snapshot.gateway.lastSync = new Date().toISOString();

  return snapshot;
}

export function updateMockAgentModel(agentId: string, model: string) {
  return commitMockSnapshot({
    ...mockSnapshot,
    agents: mockSnapshot.agents.map((agent) =>
      agent.id === agentId
        ? {
            ...agent,
            model,
          }
        : agent,
    ),
  });
}

export function sendMockMessage(input: {
  channel: ChatTab;
  content: string;
  agentId?: string;
}) {
  const trimmedContent = input.content.trim();

  if (!trimmedContent || input.channel === "Cron Logs") {
    return getMockDashboardSnapshot();
  }

  const now = new Date().toISOString();

  const nextSnapshot = commitMockSnapshot({
    ...mockSnapshot,
    chatMessages: [
      ...mockSnapshot.chatMessages,
      {
        id: makeMessageId("msg"),
        channel: input.channel,
        author: "You",
        agentId: input.agentId,
        content: trimmedContent,
        createdAt: now,
      },
    ],
  });

  const replyingAgent =
    input.channel === "Direct" && input.agentId
      ? mockSnapshot.agents.find((agent) => agent.id === input.agentId)
      : mockSnapshot.agents.find((agent) => agent.id === mockSnapshot.conferenceAgentId) ??
        mockSnapshot.agents[0];

  if (replyingAgent) {
    setTimeout(() => {
      commitMockSnapshot({
        ...mockSnapshot,
        chatMessages: [
          ...mockSnapshot.chatMessages,
          {
            id: makeMessageId("reply"),
            channel: input.channel,
            author: replyingAgent.name,
            agentId: replyingAgent.id,
            content: pickReply(input.channel),
            createdAt: new Date().toISOString(),
          },
        ],
      });
    }, 900);
  }

  return nextSnapshot;
}
