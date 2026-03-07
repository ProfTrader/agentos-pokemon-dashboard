import type { DeskAssignment, RouteStop } from "@/lib/agent-os/office-layout";

export type AgentStatus = "Working" | "Idle" | "Cron";
export type ChatTab = "Conference" | "Direct" | "Cron Logs";
export type DataSourceMode = "mock" | "live";
export type SessionKind = "main" | "group" | "cron" | "hook" | "node" | "other";
export type QueueLaneState = "Flowing" | "Queued" | "Idle";
export type PresenceState = "Active" | "Idle" | "Stale";

export type AgentRecord = {
  id: string;
  name: string;
  pokemonId: string;
  role: string;
  status: AgentStatus;
  model: string;
};

export type Agent = AgentRecord & {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  isMoving: boolean;
  desk: DeskAssignment;
  routeStop: RouteStop;
  activity: string;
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

export type SessionRecord = {
  id: string;
  key: string;
  agentId?: string;
  kind: SessionKind;
  runState: AgentStatus | "Queued";
  queueMode: "collect" | "steer" | "followup" | "steer-backlog";
  model: string;
  updatedAt: string;
  messageCount: number;
  lastAuthor: string;
  preview: string;
};

export type QueueLane = {
  id: string;
  label: string;
  scope: string;
  mode: "collect" | "steer" | "followup" | "steer-backlog";
  depth: number;
  concurrency: number;
  state: QueueLaneState;
  note: string;
};

export type PresenceEntry = {
  id: string;
  host: string;
  mode: string;
  roles: string[];
  state: PresenceState;
  lastSeenSeconds: number;
  ip?: string;
  version?: string;
  deviceFamily?: string;
  reason?: string;
};

export type NodeRecord = {
  id: string;
  name: string;
  connected: boolean;
  paired: boolean;
  deviceFamily: string;
  caps: string[];
  commands: number;
  status: string;
};

export type MemoryRecord = {
  id: string;
  label: string;
  scope: string;
  status: string;
  lastUpdated: string;
  entries: number;
  note: string;
};

export type MemoryOverview = {
  dailyFiles: number;
  longTermFiles: number;
  indexedSources: number;
  searchStatus: string;
  lastCompaction: string;
  records: MemoryRecord[];
};

export type GatewayStatus = {
  mode: DataSourceMode;
  connected: boolean;
  endpoint: string | null;
  error: string | null;
  label: string;
  pollMs: number;
  lastSync: string;
};

export type DashboardSnapshot = {
  gateway: GatewayStatus;
  conferenceAgentId: string;
  agents: AgentRecord[];
  chatMessages: ChatMessage[];
  cronJobs: CronJob[];
  sessions: SessionRecord[];
  queue: QueueLane[];
  presence: PresenceEntry[];
  nodes: NodeRecord[];
  memory: MemoryOverview;
};
