"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  OFFICE_DESKS,
  OFFICE_ROUTE_STOPS,
  getDeskMovementBounds,
  type DeskAssignment,
  type Point,
  type RouteStop,
} from "@/lib/agent-os/office-layout";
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
  conferenceAgentId: string;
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
const DEFAULT_DESK: DeskAssignment = "Waiting Desk";
const DEFAULT_ROUTE_STOP: RouteStop = "Waiting Desk";
const ACTIVE_ROUTE: RouteStop[] = [
  "On-Demand Desk",
  "Working Desk",
  "Working Desk",
  "Reporting Desk",
  "On-Demand Desk",
];
const LEAD_ROUTE: RouteStop[] = [
  "On-Demand Desk",
  "On-Demand Desk",
  "Reporting Desk",
  "Working Desk",
];
const STANDBY_ROUTE: RouteStop[] = [
  "Waiting Desk",
  "On-Demand Desk",
  "Waiting Desk",
  "Coffee Station",
  "Plant Walk",
];
const WAITING_ROUTE: RouteStop[] = [
  "Waiting Desk",
  "Coffee Station",
  "Waiting Desk",
  "Water Station",
  "Plant Walk",
];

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
      desk: DEFAULT_DESK,
      routeStop: DEFAULT_ROUTE_STOP,
      activity: "Standing by at the waiting desk.",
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
      desk: current?.desk ?? DEFAULT_DESK,
      routeStop: current?.routeStop ?? DEFAULT_ROUTE_STOP,
      activity: current?.activity ?? "Standing by at the waiting desk.",
    };
  });
}

function clamp(value: number, minimum: number, maximum: number) {
  return Math.min(Math.max(value, minimum), maximum);
}

function constrainPointToDesk(point: Point, deskId: DeskAssignment): Point {
  const bounds = getDeskMovementBounds(deskId);

  return {
    x: clamp(point.x, bounds.xMin, bounds.xMax),
    y: clamp(point.y, bounds.yMin, bounds.yMax),
  };
}

function resolveOverflowPoint(
  base: Point,
  overflowIndex: number,
  deskId: DeskAssignment,
): Point {
  const bounds = getDeskMovementBounds(deskId);
  const ring = Math.floor(overflowIndex / 4) + 1;
  const direction = overflowIndex % 4;
  const distance = 0.22 * ring;
  const offset =
    direction === 0
      ? { x: distance, y: 0 }
      : direction === 1
        ? { x: -distance, y: 0 }
        : direction === 2
          ? { x: 0, y: distance }
          : { x: 0, y: -distance };

  return {
    x: clamp(base.x + offset.x, bounds.xMin, bounds.xMax),
    y: clamp(base.y + offset.y, bounds.yMin, bounds.yMax),
  };
}

function getDirectiveActivity(
  agent: AgentRecord,
  stop: RouteStop,
  conferenceAgentId: string,
): string {
  if (agent.id === conferenceAgentId) {
    if (stop === "On-Demand Desk") {
      return "Dispatching the next assignment.";
    }

    if (stop === "Reporting Desk") {
      return "Receiving completions and reporting back to chat.";
    }

    if (stop === "Working Desk") {
      return "Reviewing the active work lane.";
    }
  }

  if (stop === "Working Desk") {
    return agent.status === "Cron"
      ? "Executing a cron-driven work block."
      : "Working the current assignment.";
  }

  if (stop === "On-Demand Desk") {
    return agent.status === "Idle"
      ? "Queued for the orchestrator handoff."
      : "Collecting the next routed task.";
  }

  if (stop === "Reporting Desk") {
    return "Reporting the completed task back to chat.";
  }

  if (stop === "Coffee Station") {
    return "Coffee run from the waiting desk lane.";
  }

  if (stop === "Water Station") {
    return "Water break before the next handoff.";
  }

  if (stop === "Plant Walk") {
    return "Short patrol near the plants.";
  }

  return "Holding at the waiting desk.";
}

function pickRouteStop(sequence: RouteStop[], routeTick: number, offset: number) {
  return sequence[(routeTick + offset) % sequence.length];
}

function buildStandbyAgentSet(agents: AgentRecord[], conferenceAgentId: string, queue: QueueLane[]) {
  const idleAgents = agents.filter(
    (agent) => agent.status === "Idle" && agent.id !== conferenceAgentId,
  );

  if (idleAgents.length === 0) {
    return new Set<string>();
  }

  const totalQueueDepth = queue.reduce((sum, lane) => sum + lane.depth, 0);
  const activeAgents = agents.filter((agent) => agent.status !== "Idle").length;
  const standbySeats = Math.max(
    1,
    Math.min(
      OFFICE_DESKS["On-Demand Desk"].stations.length - 1,
      Math.ceil(Math.max(totalQueueDepth, activeAgents) / 3),
    ),
  );

  return new Set(idleAgents.slice(0, standbySeats).map((agent) => agent.id));
}

function resolveRouteDirective(input: {
  agent: AgentRecord;
  agentIndex: number;
  conferenceAgentId: string;
  routeTick: number;
  standbyAgents: Set<string>;
}) {
  const { agent, agentIndex, conferenceAgentId, routeTick, standbyAgents } = input;

  const stop =
    agent.id === conferenceAgentId
      ? pickRouteStop(LEAD_ROUTE, routeTick, agentIndex)
      : agent.status === "Working" || agent.status === "Cron"
        ? pickRouteStop(ACTIVE_ROUTE, routeTick, agentIndex)
        : standbyAgents.has(agent.id)
          ? pickRouteStop(STANDBY_ROUTE, routeTick, agentIndex)
          : pickRouteStop(WAITING_ROUTE, routeTick, agentIndex);

  return {
    desk: OFFICE_ROUTE_STOPS[stop].desk,
    routeStop: stop,
    activity: getDirectiveActivity(agent, stop, conferenceAgentId),
  };
}

function resolveTargetForRoute(stop: RouteStop, seatIndex: number) {
  const layout = OFFICE_ROUTE_STOPS[stop];
  const stations = layout.stations;
  const baseStation = stations[seatIndex % stations.length];
  const overflowIndex = Math.floor(seatIndex / stations.length);

  return overflowIndex === 0
    ? constrainPointToDesk(baseStation, layout.desk)
    : resolveOverflowPoint(baseStation, overflowIndex - 1, layout.desk);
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
  const [routeTick, setRouteTick] = useState(0);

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

  useEffect(() => {
    const interval = window.setInterval(() => {
      setRouteTick((current) => current + 1);
    }, 2600);

    return () => {
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    const standbyAgents = buildStandbyAgentSet(
      snapshot.agents,
      snapshot.conferenceAgentId,
      snapshot.queue,
    );
    const seatUsage = new Map<RouteStop, number>();

    const plannedRoutes = new Map(
      snapshot.agents.map((agent, agentIndex) => {
        const directive = resolveRouteDirective({
          agent,
          agentIndex,
          conferenceAgentId: snapshot.conferenceAgentId,
          routeTick,
          standbyAgents,
        });
        const seatIndex = seatUsage.get(directive.routeStop) ?? 0;
        seatUsage.set(directive.routeStop, seatIndex + 1);

        return [
          agent.id,
          {
            ...directive,
            target: resolveTargetForRoute(directive.routeStop, seatIndex),
          },
        ] as const;
      }),
    );

    setAgents((currentAgents) =>
      snapshot.agents.map((record, index) => {
        const current = currentAgents.find((agent) => agent.id === record.id);
        const spawn = assignSpawnTile(index);
        const plan = plannedRoutes.get(record.id);
        const target = plan?.target ?? current ?? spawn;
        const nextX = target.x;
        const nextY = target.y;

        return {
          ...record,
          x: nextX,
          y: nextY,
          targetX: nextX,
          targetY: nextY,
          isMoving: current ? current.x !== nextX || current.y !== nextY : true,
          desk: plan?.desk ?? current?.desk ?? DEFAULT_DESK,
          routeStop: plan?.routeStop ?? current?.routeStop ?? DEFAULT_ROUTE_STOP,
          activity: plan?.activity ?? current?.activity ?? "Holding at the waiting desk.",
        };
      }),
    );

    const clearMovementTimer = window.setTimeout(() => {
      setAgents((currentAgents) =>
        currentAgents.map((agent) => ({
          ...agent,
          isMoving: false,
        })),
      );
    }, 1600);

    return () => {
      window.clearTimeout(clearMovementTimer);
    };
  }, [routeTick, snapshot.agents, snapshot.conferenceAgentId, snapshot.queue]);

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
      conferenceAgentId: snapshot.conferenceAgentId,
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
      snapshot.conferenceAgentId,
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
