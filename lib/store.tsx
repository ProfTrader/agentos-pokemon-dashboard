"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { MODEL_OPTIONS, getPokemonSpriteUrl } from "@/lib/agent-os/catalog";
import { createInitialMockSnapshot, makeMessageId } from "@/lib/agent-os/mock-snapshot";
import type {
  Agent,
  AgentRecord,
  ChatMessage,
  ChatTab,
  CronJob,
  DashboardSnapshot,
  GatewayStatus,
  MemoryOverview,
  NodeRecord,
  PresenceEntry,
  QueueLane,
  SessionRecord,
} from "@/lib/agent-os/types";

export type {
  AgentStatus,
  Agent,
  ChatMessage,
  ChatTab,
  CronJob,
  MemoryOverview,
  NodeRecord,
  PresenceEntry,
  QueueLane,
  SessionRecord,
} from "@/lib/agent-os/types";
export { MODEL_OPTIONS, getPokemonSpriteUrl } from "@/lib/agent-os/catalog";

type AgentOSContextValue = {
  agents: Agent[];
  chatMessages: ChatMessage[];
  cronJobs: CronJob[];
  sessions: SessionRecord[];
  queue: QueueLane[];
  presence: PresenceEntry[];
  nodes: NodeRecord[];
  memory: MemoryOverview;
  gateway: GatewayStatus;
  isLoading: boolean;
  error: string | null;
  updateAgentModel: (agentId: string, model: string) => Promise<void>;
  sendMessage: (input: {
    channel: ChatTab;
    content: string;
    agentId?: string;
  }) => Promise<void>;
  getAgentById: (agentId: string) => Agent | undefined;
  refresh: () => Promise<void>;
};

type Point = {
  x: number;
  y: number;
};

const DESK_STATIONS: Point[] = [
  { x: 2.4, y: 5.4 },
  { x: 3.2, y: 5.4 },
  { x: 8.8, y: 5.4 },
  { x: 9.6, y: 5.4 },
  { x: 2.4, y: 9.1 },
  { x: 3.2, y: 9.1 },
  { x: 8.8, y: 9.1 },
  { x: 9.6, y: 9.1 },
];

const CRON_STATIONS: Point[] = [
  { x: 1.9, y: 5.8 },
  { x: 9.1, y: 5.8 },
  { x: 1.9, y: 8.7 },
  { x: 9.1, y: 8.7 },
];

const LEAD_COMMAND_STATIONS: Point[] = [
  { x: 5.5, y: 5.3 },
  { x: 5.5, y: 6.2 },
  { x: 4.6, y: 5.75 },
  { x: 6.4, y: 5.75 },
];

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

const spawnTiles: Point[] = [
  { x: 1.4, y: 2.2 },
  { x: 8.2, y: 2.2 },
  { x: 2.1, y: 6.1 },
  { x: 7.4, y: 6.1 },
  { x: 4.2, y: 8.2 },
  { x: 6.1, y: 8.2 },
  { x: 3.6, y: 2.7 },
  { x: 6.8, y: 2.7 },
] as const;

const initialSnapshot = createInitialMockSnapshot();
const AgentOSContext = createContext<AgentOSContextValue | null>(null);

function assignSpawnTile(index: number) {
  return spawnTiles[index % spawnTiles.length];
}

function hydrateAgents(records: AgentRecord[]): Agent[] {
  return records.map((record, index) => {
    const spawn = assignSpawnTile(index);

    return {
      ...record,
      x: spawn.x,
      y: spawn.y,
      targetX: spawn.x,
      targetY: spawn.y,
      isMoving: false,
    };
  });
}

function reconcileAgents(currentAgents: Agent[], nextRecords: AgentRecord[]) {
  return nextRecords.map((record, index) => {
    const current = currentAgents.find((agent) => agent.id === record.id);
    const spawn = assignSpawnTile(index);

    return {
      ...record,
      x: current?.x ?? spawn.x,
      y: current?.y ?? spawn.y,
      targetX: current?.targetX ?? spawn.x,
      targetY: current?.targetY ?? spawn.y,
      isMoving: current?.isMoving ?? false,
    };
  });
}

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

function pickStation(
  stations: Point[],
  occupiedTiles: Set<string>,
  fallback: Point,
  preferredIndex = 0,
) {
  const normalizedIndex = preferredIndex % stations.length;
  const orderedStations = [
    stations[normalizedIndex],
    ...stations.filter((_, index) => index !== normalizedIndex),
  ];

  return (
    orderedStations.find((station) => !occupiedTiles.has(`${station.x},${station.y}`)) ?? fallback
  );
}

function resolveTargetForStatus(agent: Agent, agents: Agent[], conferenceAgentId: string) {
  const occupiedTargets = new Set(
    agents
      .filter((peer) => peer.id !== agent.id)
      .map((peer) => `${peer.targetX},${peer.targetY}`),
  );
  const agentIndex = agents.findIndex((candidate) => candidate.id === agent.id);

  if (agent.id === conferenceAgentId) {
    const leadStationIndex =
      agent.status === "Cron"
        ? 1
        : agent.status === "Working"
          ? 0
          : Math.floor(Math.random() * LEAD_COMMAND_STATIONS.length);

    return pickStation(
      LEAD_COMMAND_STATIONS,
      occupiedTargets,
      LEAD_COMMAND_STATIONS[0],
      leadStationIndex,
    );
  }

  if (agent.status === "Working") {
    return pickStation(
      DESK_STATIONS,
      occupiedTargets,
      DESK_STATIONS[agentIndex % DESK_STATIONS.length],
      agentIndex,
    );
  }

  if (agent.status === "Cron") {
    return pickStation(
      CRON_STATIONS,
      occupiedTargets,
      CRON_STATIONS[agentIndex % CRON_STATIONS.length],
      agentIndex,
    );
  }

  return pickRandomTile(agent, agents);
}

function buildStatusSignature(snapshot: DashboardSnapshot) {
  return snapshot.agents
    .map((agent) => `${agent.id}:${agent.status}:${agent.model}`)
    .join("|");
}

async function postJson<T>(url: string, body: Record<string, unknown>) {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const payload = (await response.json().catch(() => null)) as T | null;

  if (!response.ok) {
    throw new Error(
      (payload &&
        typeof payload === "object" &&
        "error" in payload &&
        typeof payload.error === "string" &&
        payload.error) ||
        "Request failed.",
    );
  }

  return payload;
}

export function AgentOSProvider({ children }: { children: React.ReactNode }) {
  const [snapshot, setSnapshot] = useState<DashboardSnapshot>(initialSnapshot);
  const [agents, setAgents] = useState<Agent[]>(() => hydrateAgents(initialSnapshot.agents));
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const applySnapshot = useCallback((nextSnapshot: DashboardSnapshot) => {
    setSnapshot(nextSnapshot);
    setAgents((currentAgents) => reconcileAgents(currentAgents, nextSnapshot.agents));
    setError(nextSnapshot.gateway.error);
  }, []);

  const refresh = useCallback(
    async (silent = false) => {
      if (!silent) {
        setIsLoading(true);
      }

      try {
        const response = await fetch("/api/agent-os/dashboard", {
          cache: "no-store",
        });
        const payload = (await response.json()) as DashboardSnapshot;

        if (!response.ok) {
          throw new Error("AgentOS refresh failed.");
        }

        applySnapshot(payload);
      } catch (refreshError) {
        setError(
          refreshError instanceof Error ? refreshError.message : "AgentOS refresh failed.",
        );
      } finally {
        if (!silent) {
          setIsLoading(false);
        }
      }
    },
    [applySnapshot],
  );

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      void refresh(true);
    }, snapshot.gateway.pollMs || 8000);

    return () => {
      window.clearInterval(interval);
    };
  }, [refresh, snapshot.gateway.pollMs]);

  const statusSignature = useMemo(() => buildStatusSignature(snapshot), [snapshot]);

  useEffect(() => {
    const clearMovement = () => {
      setAgents((currentAgents) =>
        currentAgents.map((agent) => ({
          ...agent,
          isMoving: false,
        })),
      );
    };

    const moveAgents = () => {
      setAgents((currentAgents) =>
        currentAgents.map((agent) => {
          if (agent.status === "Idle" && Math.random() < 0.3) {
            return {
              ...agent,
              isMoving: false,
            };
          }

          const nextTile = resolveTargetForStatus(
            agent,
            currentAgents,
            snapshot.conferenceAgentId,
          );
          const didMove = agent.x !== nextTile.x || agent.y !== nextTile.y;

          return {
            ...agent,
            x: nextTile.x,
            y: nextTile.y,
            targetX: nextTile.x,
            targetY: nextTile.y,
            isMoving: didMove,
          };
        }),
      );

      window.setTimeout(clearMovement, 2200);
    };

    const kickoff = window.setTimeout(moveAgents, 120);
    const interval = window.setInterval(moveAgents, 3600);

    return () => {
      window.clearTimeout(kickoff);
      window.clearInterval(interval);
    };
  }, [snapshot.conferenceAgentId, statusSignature]);

  const updateAgentModel = useCallback(
    async (agentId: string, model: string) => {
      applySnapshot({
        ...snapshot,
        agents: snapshot.agents.map((agent) =>
          agent.id === agentId
            ? {
                ...agent,
                model,
              }
            : agent,
        ),
      });

      try {
        const payload = await postJson<{
          ok: boolean;
          error: string | null;
          snapshot: DashboardSnapshot;
        }>("/api/agent-os/model", {
          agentId,
          model,
        });

        if (payload?.snapshot) {
          applySnapshot(payload.snapshot);
        }

        if (payload?.error) {
          setError(payload.error);
        }
      } catch (updateError) {
        setError(updateError instanceof Error ? updateError.message : "Model update failed.");
        void refresh(true);
      }
    },
    [applySnapshot, refresh, snapshot],
  );

  const sendMessage = useCallback(
    async ({ channel, content, agentId }: { channel: ChatTab; content: string; agentId?: string }) => {
      const trimmedContent = content.trim();

      if (!trimmedContent || channel === "Cron Logs") {
        return;
      }

      applySnapshot({
        ...snapshot,
        chatMessages: [
          ...snapshot.chatMessages,
          {
            id: makeMessageId("optimistic"),
            channel,
            author: "You",
            agentId,
            content: trimmedContent,
            createdAt: new Date().toISOString(),
          },
        ],
      });

      try {
        const payload = await postJson<{
          ok: boolean;
          error: string | null;
          snapshot: DashboardSnapshot;
        }>("/api/agent-os/message", {
          channel,
          content: trimmedContent,
          agentId,
        });

        if (payload?.snapshot) {
          applySnapshot(payload.snapshot);
        }

        if (payload?.error) {
          setError(payload.error);
        }
      } catch (sendError) {
        setError(sendError instanceof Error ? sendError.message : "Message send failed.");
        void refresh(true);
      }
    },
    [applySnapshot, refresh, snapshot],
  );

  const getAgentById = useCallback(
    (agentId: string) => agents.find((agent) => agent.id === agentId),
    [agents],
  );

  const value = useMemo(
    () => ({
      agents,
      chatMessages: snapshot.chatMessages,
      cronJobs: snapshot.cronJobs,
      sessions: snapshot.sessions,
      queue: snapshot.queue,
      presence: snapshot.presence,
      nodes: snapshot.nodes,
      memory: snapshot.memory,
      gateway: snapshot.gateway,
      isLoading,
      error,
      updateAgentModel,
      sendMessage,
      getAgentById,
      refresh: async () => refresh(),
    }),
    [
      agents,
      snapshot.chatMessages,
      snapshot.cronJobs,
      snapshot.sessions,
      snapshot.queue,
      snapshot.presence,
      snapshot.nodes,
      snapshot.memory,
      snapshot.gateway,
      isLoading,
      error,
      updateAgentModel,
      sendMessage,
      getAgentById,
      refresh,
    ],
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
