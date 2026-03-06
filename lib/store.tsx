"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type AgentStatus = "Working" | "Idle" | "Cron";
export type ChatTab = "Conference" | "Direct" | "Cron Logs";

export type Agent = {
  id: string;
  name: string;
  pokemonId: string;
  role: string;
  status: AgentStatus;
  model: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  isMoving: boolean;
};

export type ChatMessage = {
  id: string;
  channel: ChatTab;
  author: string;
  agentId?: string;
  content: string;
  createdAt: string;
};

export type CronJob = {
  id: string;
  label: string;
  schedule: string;
  nextRun: string;
  agentId: string;
  detail: string;
};

type AgentOSContextValue = {
  agents: Agent[];
  chatMessages: ChatMessage[];
  cronJobs: CronJob[];
  updateAgentModel: (agentId: string, model: string) => void;
  sendMessage: (input: {
    channel: ChatTab;
    content: string;
    agentId?: string;
  }) => void;
  getAgentById: (agentId: string) => Agent | undefined;
};

export const MODEL_OPTIONS = [
  "GPT-5",
  "GPT-4.1",
  "o4-mini",
  "Claude Sonnet 4",
  "Gemini 2.0 Flash",
] as const;

const INITIAL_AGENTS: Agent[] = [
  {
    id: "alpha",
    name: "Alpha",
    pokemonId: "pikachu",
    role: "Lead Strategist",
    status: "Working",
    model: "GPT-5",
    x: 1,
    y: 2,
    targetX: 1,
    targetY: 2,
    isMoving: false,
  },
  {
    id: "beta",
    name: "Beta",
    pokemonId: "charizard",
    role: "Execution Pilot",
    status: "Cron",
    model: "Claude Sonnet 4",
    x: 8,
    y: 2,
    targetX: 8,
    targetY: 2,
    isMoving: false,
  },
  {
    id: "gamma",
    name: "Gamma",
    pokemonId: "blastoise",
    role: "Risk Sentinel",
    status: "Working",
    model: "GPT-4.1",
    x: 2,
    y: 6,
    targetX: 2,
    targetY: 6,
    isMoving: false,
  },
  {
    id: "delta",
    name: "Delta",
    pokemonId: "venusaur",
    role: "Research Ops",
    status: "Idle",
    model: "Gemini 2.0 Flash",
    x: 7,
    y: 6,
    targetX: 7,
    targetY: 6,
    isMoving: false,
  },
  {
    id: "epsilon",
    name: "Epsilon",
    pokemonId: "mewtwo",
    role: "Model Auditor",
    status: "Working",
    model: "GPT-5",
    x: 4,
    y: 8,
    targetX: 4,
    targetY: 8,
    isMoving: false,
  },
  {
    id: "zeta",
    name: "Zeta",
    pokemonId: "gengar",
    role: "Memory Curator",
    status: "Idle",
    model: "o4-mini",
    x: 6,
    y: 8,
    targetX: 6,
    targetY: 8,
    isMoving: false,
  },
];

const INITIAL_CRON_JOBS: CronJob[] = [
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

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "msg-1",
    channel: "Conference",
    author: "Alpha",
    agentId: "alpha",
    content: "Opening sequence is live. Desk routing moved to the intraday lane.",
    createdAt: "2026-03-06T15:32:00+05:30",
  },
  {
    id: "msg-2",
    channel: "Conference",
    author: "Epsilon",
    agentId: "epsilon",
    content: "Audit rails are clean. No policy drift in the latest runbook diff.",
    createdAt: "2026-03-06T15:35:00+05:30",
  },
  {
    id: "msg-3",
    channel: "Direct",
    author: "You",
    agentId: "alpha",
    content: "Prioritize the London session anomaly queue first.",
    createdAt: "2026-03-06T15:40:00+05:30",
  },
  {
    id: "msg-4",
    channel: "Direct",
    author: "Alpha",
    agentId: "alpha",
    content: "Acknowledged. I am moving the queue ahead of the macro recap.",
    createdAt: "2026-03-06T15:41:00+05:30",
  },
  {
    id: "msg-5",
    channel: "Direct",
    author: "You",
    agentId: "zeta",
    content: "Pin the execution playbooks that were hot this morning.",
    createdAt: "2026-03-06T15:42:00+05:30",
  },
  {
    id: "msg-6",
    channel: "Cron Logs",
    author: "System",
    agentId: "beta",
    content: "Cron job `Pre-market spread scan` completed in 4.2s with zero rejects.",
    createdAt: "2026-03-06T15:30:00+05:30",
  },
  {
    id: "msg-7",
    channel: "Cron Logs",
    author: "System",
    agentId: "epsilon",
    content: "Compliance archive snapshot wrote 64 artifacts to cold storage.",
    createdAt: "2026-03-06T15:33:00+05:30",
  },
];

const STATUS_POOL: AgentStatus[] = ["Working", "Working", "Idle", "Cron"];

const blockedTiles = new Set([
  "8,1",
  "1,3",
  "2,3",
  "7,3",
  "8,3",
  "3,4",
  "4,4",
  "5,4",
  "6,4",
  "3,5",
  "4,5",
  "5,5",
  "6,5",
  "1,7",
  "2,7",
  "7,7",
  "8,7",
  "0,9",
  "9,9",
]);

const walkableTiles = Array.from({ length: 10 }).flatMap((_, y) =>
  Array.from({ length: 10 }).flatMap((__, x) => {
    if (y === 0 || blockedTiles.has(`${x},${y}`)) {
      return [];
    }

    return [{ x, y }];
  }),
);

const AgentOSContext = createContext<AgentOSContextValue | null>(null);

function pickRandomTile(current: Pick<Agent, "id" | "x" | "y">, agents: Agent[]) {
  const occupiedTiles = new Set(
    agents
      .filter((agent) => agent.id !== current.id)
      .map((agent) => `${agent.targetX},${agent.targetY}`),
  );

  let nextTile = walkableTiles[Math.floor(Math.random() * walkableTiles.length)];
  let attempts = 0;

  while (
    attempts < 32 &&
    (occupiedTiles.has(`${nextTile.x},${nextTile.y}`) ||
      (nextTile.x === current.x && nextTile.y === current.y))
  ) {
    nextTile = walkableTiles[Math.floor(Math.random() * walkableTiles.length)];
    attempts += 1;
  }

  return nextTile;
}

function makeMessageId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function getPokemonSpriteUrl(pokemonId: string) {
  return `https://img.pokemondb.net/sprites/heartgold-soulsilver/normal/${pokemonId}.png`;
}

export function AgentOSProvider({ children }: { children: React.ReactNode }) {
  const [agents, setAgents] = useState(INITIAL_AGENTS);
  const [chatMessages, setChatMessages] = useState(INITIAL_MESSAGES);
  const [cronJobs] = useState(INITIAL_CRON_JOBS);

  useEffect(() => {
    const clearMovement = () => {
      setAgents((currentAgents) =>
        currentAgents.map((agent) => ({
          ...agent,
          isMoving: false,
        })),
      );
    };

    const interval = window.setInterval(() => {
      setAgents((currentAgents) =>
        currentAgents.map((agent) => {
          if (Math.random() < 0.25) {
            return {
              ...agent,
              isMoving: false,
            };
          }

          const nextTile = pickRandomTile(agent, currentAgents);

          return {
            ...agent,
            x: nextTile.x,
            y: nextTile.y,
            targetX: nextTile.x,
            targetY: nextTile.y,
            status: STATUS_POOL[Math.floor(Math.random() * STATUS_POOL.length)],
            isMoving: true,
          };
        }),
      );

      window.setTimeout(clearMovement, 2200);
    }, 3600);

    return () => {
      window.clearInterval(interval);
    };
  }, []);

  const updateAgentModel = useCallback((agentId: string, model: string) => {
    setAgents((currentAgents) =>
      currentAgents.map((agent) =>
        agent.id === agentId
          ? {
              ...agent,
              model,
            }
          : agent,
      ),
    );
  }, []);

  const getAgentById = useCallback(
    (agentId: string) => agents.find((agent) => agent.id === agentId),
    [agents],
  );

  const sendMessage = useCallback(
    ({ channel, content, agentId }: { channel: ChatTab; content: string; agentId?: string }) => {
      const trimmedContent = content.trim();

      if (!trimmedContent) {
        return;
      }

      const now = new Date().toISOString();

      setChatMessages((currentMessages) => [
        ...currentMessages,
        {
          id: makeMessageId("msg"),
          channel,
          author: "You",
          agentId,
          content: trimmedContent,
          createdAt: now,
        },
      ]);

      if (channel === "Cron Logs") {
        return;
      }

      const respondingAgent =
        channel === "Direct" && agentId
          ? agents.find((agent) => agent.id === agentId)
          : agents.find((agent) => agent.status === "Working") ?? agents[0];

      if (!respondingAgent) {
        return;
      }

      const replyPool =
        channel === "Direct"
          ? [
              "Routing confirmed. I will keep the result pinned in your direct queue.",
              "On it. I am reordering the task graph and publishing the next checkpoint.",
              "Understood. I will keep the run quiet unless confidence slips.",
            ]
          : [
              "Conference note accepted. I am syncing the wider team context now.",
              "The room has the update. I pushed it to the shared execution thread.",
              "Broadcast registered. Any downstream exceptions will surface in cron logs.",
            ];

      window.setTimeout(() => {
        setChatMessages((currentMessages) => [
          ...currentMessages,
          {
            id: makeMessageId("reply"),
            channel,
            author: respondingAgent.name,
            agentId: respondingAgent.id,
            content: replyPool[Math.floor(Math.random() * replyPool.length)],
            createdAt: new Date().toISOString(),
          },
        ]);
      }, 900);
    },
    [agents],
  );

  const value = useMemo(
    () => ({
      agents,
      chatMessages,
      cronJobs,
      updateAgentModel,
      sendMessage,
      getAgentById,
    }),
    [agents, chatMessages, cronJobs, updateAgentModel, sendMessage, getAgentById],
  );

  return <AgentOSContext.Provider value={value}>{children}</AgentOSContext.Provider>;
}

export function useAgentOS() {
  const context = useContext(AgentOSContext);

  if (!context) {
    throw new Error("useAgentOS must be used inside AgentOSProvider");
  }

  return context;
}
