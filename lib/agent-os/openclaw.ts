import "server-only";

import {
  MODEL_OPTIONS,
  buildAgentPresentations,
} from "@/lib/agent-os/catalog";
import { getMockDashboardSnapshot } from "@/lib/agent-os/mock-server";
import { pickFallbackModel } from "@/lib/agent-os/mock-snapshot";
import type {
  AgentRecord,
  AgentStatus,
  ChatMessage,
  ChatTab,
  CronJob,
  DashboardSnapshot,
  MemoryOverview,
  MemoryRecord,
  NodeRecord,
  PresenceEntry,
  PresenceState,
  QueueLane,
  QueueLaneState,
  SessionKind,
  SessionRecord,
} from "@/lib/agent-os/types";

const ACTIVE_WINDOW_MS = 15 * 60_000;
const POLL_MS = Number.parseInt(process.env.AGENTOS_OPENCLAW_POLL_MS ?? "8000", 10);

type GatewayConfig = {
  baseUrl: string | null;
  authSecret: string | null;
  defaultAgentId: string;
};

type SessionMessage = {
  role: string;
  content: string;
  createdAt: string;
};

type SessionRow = {
  key: string;
  kind: SessionKind;
  updatedAt: string;
  model: string;
  messages: SessionMessage[];
};

type AgentSessionBundle = {
  agentId: string;
  mainSession?: SessionRow;
  sessions: SessionRow[];
};

class GatewayError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "GatewayError";
    this.status = status;
  }
}

function normalizeGatewayUrl(value: string) {
  if (value.startsWith("ws://")) {
    return `http://${value.slice(5)}`;
  }

  if (value.startsWith("wss://")) {
    return `https://${value.slice(6)}`;
  }

  return value.replace(/\/+$/, "");
}

function getGatewayConfig(): GatewayConfig {
  const rawUrl =
    process.env.OPENCLAW_GATEWAY_URL ??
    process.env.OPENCLAW_GATEWAY_HTTP_URL ??
    null;

  return {
    baseUrl: rawUrl ? normalizeGatewayUrl(rawUrl) : null,
    authSecret:
      process.env.OPENCLAW_GATEWAY_TOKEN ??
      process.env.OPENCLAW_GATEWAY_PASSWORD ??
      null,
    defaultAgentId: process.env.AGENTOS_OPENCLAW_DEFAULT_AGENT ?? "main",
  };
}

function buildGatewayHeaders(config: GatewayConfig) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (config.authSecret) {
    headers.Authorization = `Bearer ${config.authSecret}`;
  }

  return headers;
}

function makeFullSessionKey(agentId: string, sessionKey = "main") {
  return `agent:${agentId}:${sessionKey}`;
}

async function safeParseJson(response: Response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

function unwrapPayload(value: unknown): unknown {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const record = value as Record<string, unknown>;

    for (const key of ["result", "output", "data", "payload"]) {
      if (record[key] !== undefined) {
        return unwrapPayload(record[key]);
      }
    }
  }

  return value;
}

async function invokeTool<T = unknown>(input: {
  tool: string;
  action?: string;
  args?: Record<string, unknown>;
  sessionKey?: string;
}) {
  const config = getGatewayConfig();

  if (!config.baseUrl) {
    throw new GatewayError("OpenClaw Gateway URL is not configured.");
  }

  const response = await fetch(`${config.baseUrl}/tools/invoke`, {
    method: "POST",
    headers: buildGatewayHeaders(config),
    body: JSON.stringify({
      tool: input.tool,
      ...(input.action ? { action: input.action } : {}),
      ...(input.args ? { args: input.args } : {}),
      ...(input.sessionKey ? { sessionKey: input.sessionKey } : {}),
    }),
    cache: "no-store",
  });

  const json = await safeParseJson(response);

  if (!response.ok) {
    const message =
      (json &&
        typeof json === "object" &&
        "error" in json &&
        typeof json.error === "string" &&
        json.error) ||
      response.statusText ||
      "Gateway tool request failed.";

    throw new GatewayError(message, response.status);
  }

  return unwrapPayload(json) as T;
}

async function invokeOptionalTool<T = unknown>(input: {
  tool: string;
  action?: string;
  args?: Record<string, unknown>;
  sessionKey?: string;
}) {
  try {
    return await invokeTool<T>(input);
  } catch {
    return null;
  }
}

async function sendGatewayResponse(input: { agentId: string; content: string }) {
  const config = getGatewayConfig();

  if (!config.baseUrl) {
    throw new GatewayError("OpenClaw Gateway URL is not configured.");
  }

  const response = await fetch(`${config.baseUrl}/v1/responses`, {
    method: "POST",
    headers: {
      ...buildGatewayHeaders(config),
      "x-openclaw-agent-id": input.agentId,
      "x-openclaw-session-key": makeFullSessionKey(input.agentId),
    },
    body: JSON.stringify({
      model: `openclaw:${input.agentId}`,
      input: input.content,
    }),
    cache: "no-store",
  });

  const json = await safeParseJson(response);

  if (!response.ok) {
    const message =
      (json &&
        typeof json === "object" &&
        "error" in json &&
        typeof json.error === "string" &&
        json.error) ||
      "OpenClaw Responses API request failed.";

    throw new GatewayError(message, response.status);
  }

  return json;
}

function extractArray(value: unknown): unknown[] {
  if (Array.isArray(value)) {
    return value;
  }

  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;

    for (const key of ["rows", "items", "sessions", "jobs", "agents", "list", "results", "entries"]) {
      const candidate = record[key];
      if (Array.isArray(candidate)) {
        return candidate;
      }
    }
  }

  return [];
}

function toIsoTimestamp(value: unknown) {
  if (typeof value === "string") {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    const milliseconds = value > 10_000_000_000 ? value : value * 1000;
    return new Date(milliseconds).toISOString();
  }

  return new Date().toISOString();
}

function flattenContent(value: unknown): string {
  if (typeof value === "string") {
    return value;
  }

  if (Array.isArray(value)) {
    return value
      .map((part) => flattenContent(part))
      .filter(Boolean)
      .join("\n")
      .trim();
  }

  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;

    for (const key of ["text", "content", "message", "body", "output_text", "snippet", "summary"]) {
      if (record[key] !== undefined) {
        return flattenContent(record[key]);
      }
    }

    if (typeof record.type === "string" && record.type !== "text") {
      return "";
    }
  }

  return "";
}

function parseSessionKind(kind: unknown, key: string): SessionKind {
  if (kind === "main" || kind === "group" || kind === "cron" || kind === "hook" || kind === "node") {
    return kind;
  }

  if (key.includes(":cron:")) {
    return "cron";
  }

  if (key.includes(":group:")) {
    return "group";
  }

  if (key.includes(":hook:")) {
    return "hook";
  }

  if (key.includes(":node:")) {
    return "node";
  }

  return key.includes(":main") ? "main" : "other";
}

function parseSessionMessages(value: unknown): SessionMessage[] {
  return extractArray(value)
    .map((entry) => {
      if (!entry || typeof entry !== "object") {
        return null;
      }

      const record = entry as Record<string, unknown>;
      const role = typeof record.role === "string" ? record.role : "assistant";
      const content = flattenContent(record.content ?? record.text ?? record.message ?? record.body);

      if (!content) {
        return null;
      }

      return {
        role,
        content,
        createdAt: toIsoTimestamp(
          record.createdAt ?? record.ts ?? record.timestamp ?? record.updatedAt ?? Date.now(),
        ),
      };
    })
    .filter((entry): entry is SessionMessage => Boolean(entry));
}

function parseSessionRows(value: unknown): SessionRow[] {
  return extractArray(value)
    .map((entry) => {
      if (!entry || typeof entry !== "object") {
        return null;
      }

      const record = entry as Record<string, unknown>;
      const key = typeof record.key === "string" ? record.key : "main";
      const kind = parseSessionKind(record.kind, key);

      return {
        key,
        kind,
        updatedAt: toIsoTimestamp(
          record.updatedAt ?? record.lastMessageAt ?? record.createdAt ?? Date.now(),
        ),
        model: typeof record.model === "string" ? record.model : "",
        messages: parseSessionMessages(record.messages),
      };
    })
    .filter((entry): entry is SessionRow => Boolean(entry));
}

function parseAgentIds(value: unknown) {
  const ids = new Set<string>();

  for (const entry of extractArray(value)) {
    if (typeof entry === "string") {
      ids.add(entry);
      continue;
    }

    if (!entry || typeof entry !== "object") {
      continue;
    }

    const record = entry as Record<string, unknown>;
    const candidate =
      (typeof record.agentId === "string" && record.agentId) ||
      (typeof record.id === "string" && record.id) ||
      (typeof record.name === "string" && record.name) ||
      null;

    if (candidate) {
      ids.add(candidate);
    }
  }

  return Array.from(ids);
}

function parseCronJobs(value: unknown): CronJob[] {
  return extractArray(value)
    .map((entry) => {
      if (!entry || typeof entry !== "object") {
        return null;
      }

      const record = entry as Record<string, unknown>;
      const scheduleSource =
        record.schedule ??
        record.cron ??
        record.expression ??
        record.interval ??
        "Unknown";
      const nextRunSource =
        record.nextRunAt ??
        record.nextAt ??
        record.next ??
        record.nextRun ??
        null;

      return {
        id:
          (typeof record.id === "string" && record.id) ||
          (typeof record.jobId === "string" && record.jobId) ||
          `cron-${Math.random().toString(36).slice(2, 8)}`,
        label:
          (typeof record.label === "string" && record.label) ||
          (typeof record.name === "string" && record.name) ||
          "Scheduled job",
        schedule:
          typeof scheduleSource === "string"
            ? scheduleSource
            : JSON.stringify(scheduleSource),
        nextRun: nextRunSource
          ? new Date(toIsoTimestamp(nextRunSource)).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })
          : "Pending",
        agentId:
          (typeof record.agentId === "string" && record.agentId) ||
          (typeof record.agent === "string" && record.agent) ||
          "main",
        detail:
          flattenContent(record.detail ?? record.description ?? record.prompt ?? record.task) ||
          "OpenClaw cron execution.",
      };
    })
    .filter((entry): entry is CronJob => Boolean(entry));
}

function sortMessages(messages: ChatMessage[]) {
  return [...messages].sort(
    (left, right) => new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime(),
  );
}

function mapRoleToAuthor(role: string, agentName: string) {
  switch (role) {
    case "user":
      return "You";
    case "system":
    case "tool":
    case "tool_result":
      return "System";
    default:
      return agentName;
  }
}

function inferStatus(bundle: AgentSessionBundle, cronJobs: CronJob[]): AgentStatus {
  const now = Date.now();
  const mainUpdatedAt = bundle.mainSession ? new Date(bundle.mainSession.updatedAt).getTime() : 0;
  const latestCronUpdatedAt = bundle.sessions
    .filter((session) => session.kind === "cron")
    .reduce((latest, session) => Math.max(latest, new Date(session.updatedAt).getTime()), 0);
  const hasCron = cronJobs.some((job) => job.agentId === bundle.agentId);

  if (latestCronUpdatedAt && latestCronUpdatedAt >= mainUpdatedAt && hasCron) {
    return "Cron";
  }

  if (mainUpdatedAt && now - mainUpdatedAt <= ACTIVE_WINDOW_MS) {
    return "Working";
  }

  if (latestCronUpdatedAt && now - latestCronUpdatedAt <= ACTIVE_WINDOW_MS) {
    return "Cron";
  }

  return "Idle";
}

function buildConferenceAgentId(agentIds: string[], config: GatewayConfig) {
  if (agentIds.includes(config.defaultAgentId)) {
    return config.defaultAgentId;
  }

  if (agentIds.includes("main")) {
    return "main";
  }

  return agentIds[0] ?? config.defaultAgentId;
}

function sessionQueueMode(kind: SessionKind, agentId: string, conferenceAgentId: string) {
  if (kind === "cron") {
    return "followup";
  }

  if (kind === "group" || kind === "hook" || kind === "node") {
    return "steer-backlog";
  }

  return agentId === conferenceAgentId ? "steer" : "collect";
}

function buildSessionRecords(
  bundles: AgentSessionBundle[],
  conferenceAgentId: string,
  agentLookup: Map<string, AgentRecord>,
): SessionRecord[] {
  const records: SessionRecord[] = [];

  for (const bundle of bundles) {
    const agent = agentLookup.get(bundle.agentId);

    for (const session of bundle.sessions) {
      const lastMessage = session.messages.at(-1);
      records.push({
        id: `${bundle.agentId}:${session.key}`,
        key: session.key,
        agentId: bundle.agentId,
        kind: session.kind,
        runState:
          session.kind === "cron"
            ? "Cron"
            : agent?.status ?? "Queued",
        queueMode: sessionQueueMode(session.kind, bundle.agentId, conferenceAgentId),
        model: session.model || agent?.model || "",
        updatedAt: session.updatedAt,
        messageCount: session.messages.length,
        lastAuthor: lastMessage
          ? mapRoleToAuthor(lastMessage.role, agent?.name ?? bundle.agentId)
          : agent?.name ?? bundle.agentId,
        preview:
          lastMessage?.content ??
          `${bundle.agentId} ${session.kind} session is present with no recent preview.`,
      });
    }
  }

  return records.sort(
    (left, right) => new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime(),
  );
}

function buildQueueLanes(sessions: SessionRecord[], cronJobs: CronJob[]): QueueLane[] {
  const mainSessions = sessions.filter((session) => session.kind === "main");
  const cronSessions = sessions.filter((session) => session.kind === "cron");
  const backgroundSessions = sessions.filter(
    (session) => session.kind === "group" || session.kind === "hook" || session.kind === "node",
  );

  const buildState = (depth: number, activeThreshold = 1): QueueLaneState => {
    if (depth >= activeThreshold) {
      return "Flowing";
    }

    return depth > 0 ? "Queued" : "Idle";
  };

  return [
    {
      id: "lane-main",
      label: "Main steering lane",
      scope: "conference",
      mode: "steer",
      depth: mainSessions.filter((session) => session.queueMode === "steer").length,
      concurrency: 1,
      state: buildState(mainSessions.length, 2),
      note: "Primary operator broadcasts and the lead session.",
    },
    {
      id: "lane-direct",
      label: "Direct sessions",
      scope: "per-agent",
      mode: "collect",
      depth: mainSessions.filter((session) => session.queueMode === "collect").length,
      concurrency: 4,
      state: buildState(mainSessions.filter((session) => session.queueMode === "collect").length),
      note: "Dedicated agent conversations and response collection.",
    },
    {
      id: "lane-cron",
      label: "Cron followups",
      scope: "scheduled",
      mode: "followup",
      depth: Math.max(cronJobs.length, cronSessions.length),
      concurrency: 2,
      state: buildState(Math.max(cronJobs.length, cronSessions.length)),
      note: "Scheduled runs fan back into the room for review.",
    },
    {
      id: "lane-subagent",
      label: "Background fan-out",
      scope: "group / hook / node",
      mode: "steer-backlog",
      depth: backgroundSessions.length,
      concurrency: 3,
      state: buildState(backgroundSessions.length, 2),
      note: "Future group, hook, and node sessions waiting behind main work.",
    },
  ];
}

function toRelativeSeconds(lastSeen: unknown) {
  const timestamp = new Date(toIsoTimestamp(lastSeen)).getTime();
  const seconds = Math.max(0, Math.round((Date.now() - timestamp) / 1000));
  return Number.isFinite(seconds) ? seconds : 0;
}

function presenceStateFromAge(ageSeconds: number): PresenceState {
  if (ageSeconds < 60) {
    return "Active";
  }

  if (ageSeconds < 300) {
    return "Idle";
  }

  return "Stale";
}

function parsePresenceEntries(value: unknown): PresenceEntry[] {
  return extractArray(value).flatMap((entry, index) => {
    if (!entry || typeof entry !== "object") {
      return [];
    }

    const record = entry as Record<string, unknown>;
    const ageSeconds = toRelativeSeconds(
      record.lastSeenAt ?? record.updatedAt ?? record.ts ?? Date.now(),
    );
    const roles = extractArray(record.roles ?? record.capabilities ?? record.caps)
      .map((value) => (typeof value === "string" ? value : null))
      .filter((role): role is string => Boolean(role));

    return [
      {
        id:
          (typeof record.id === "string" && record.id) ||
          (typeof record.key === "string" && record.key) ||
          `presence-${index}`,
        host:
          (typeof record.host === "string" && record.host) ||
          (typeof record.name === "string" && record.name) ||
          "Presence entry",
        mode:
          (typeof record.mode === "string" && record.mode) ||
          (typeof record.kind === "string" && record.kind) ||
          "node",
        roles,
        state: presenceStateFromAge(ageSeconds),
        lastSeenSeconds: ageSeconds,
        ip: typeof record.ip === "string" ? record.ip : undefined,
        version: typeof record.version === "string" ? record.version : undefined,
        deviceFamily:
          (typeof record.deviceFamily === "string" && record.deviceFamily) ||
          (typeof record.platform === "string" && record.platform) ||
          undefined,
        reason:
          flattenContent(record.reason ?? record.note ?? record.description) || undefined,
      } satisfies PresenceEntry,
    ];
  });
}

function fallbackPresenceEntries(config: GatewayConfig): PresenceEntry[] {
  const host = config.baseUrl ? new URL(config.baseUrl).host : "gateway";

  return [
    {
      id: "presence-gateway",
      host: `Gateway ${host}`,
      mode: "gateway",
      roles: ["router", "sessions", "cron"],
      state: "Active",
      lastSeenSeconds: 8,
      ip: host,
      version: "HTTP",
      deviceFamily: "Server",
      reason: "Derived from the configured OpenClaw Gateway endpoint.",
    },
    {
      id: "presence-dashboard",
      host: "Dashboard Browser",
      mode: "operator",
      roles: ["ui", "review"],
      state: "Active",
      lastSeenSeconds: 4,
      deviceFamily: "Web",
      reason: "This dashboard is polling the Gateway over HTTP.",
    },
  ];
}

function parseNodeRecords(value: unknown): NodeRecord[] {
  return extractArray(value).flatMap((entry, index) => {
    if (!entry || typeof entry !== "object") {
      return [];
    }

    const record = entry as Record<string, unknown>;
    const caps = extractArray(record.caps ?? record.capabilities)
      .map((value) => (typeof value === "string" ? value : null))
      .filter((cap): cap is string => Boolean(cap));

    return [
      {
        id:
          (typeof record.id === "string" && record.id) ||
          (typeof record.key === "string" && record.key) ||
          `node-${index}`,
        name:
          (typeof record.name === "string" && record.name) ||
          (typeof record.host === "string" && record.host) ||
          `Node ${index + 1}`,
        connected: Boolean(record.connected ?? record.online ?? true),
        paired: Boolean(record.paired ?? true),
        deviceFamily:
          (typeof record.deviceFamily === "string" && record.deviceFamily) ||
          (typeof record.platform === "string" && record.platform) ||
          "Node",
        caps,
        commands:
          (typeof record.commands === "number" && record.commands) ||
          (typeof record.commandCount === "number" && record.commandCount) ||
          0,
        status:
          (typeof record.status === "string" && record.status) ||
          (Boolean(record.connected ?? record.online) ? "Ready" : "Offline"),
      } satisfies NodeRecord,
    ];
  });
}

function fallbackNodes(presence: PresenceEntry[]): NodeRecord[] {
  return presence
    .filter((entry) => entry.mode === "node")
    .map((entry, index) => ({
      id: `node-derived-${index}`,
      name: entry.host,
      connected: entry.state !== "Stale",
      paired: true,
      deviceFamily: entry.deviceFamily ?? "Node",
      caps: entry.roles,
      commands: Math.max(1, entry.roles.length * 2),
      status: entry.state === "Active" ? "Ready" : entry.state === "Idle" ? "Standby" : "Offline",
    }));
}

function buildFallbackMemory(sessions: SessionRecord[]): MemoryOverview {
  const activeSessionCount = sessions.filter((session) => session.messageCount > 0).length;

  const records: MemoryRecord[] = [
    {
      id: "memory-session-index",
      label: "Session transcript index",
      scope: "sessions",
      status: "Derived",
      lastUpdated: new Date().toISOString(),
      entries: activeSessionCount,
      note: "Built from the sessions currently visible to this dashboard.",
    },
    {
      id: "memory-gateway",
      label: "Gateway memory probe",
      scope: "memory_search",
      status: "Unavailable",
      lastUpdated: new Date().toISOString(),
      entries: 0,
      note: "Enable the memory_search tool on the Gateway for searchable long-term memory stats.",
    },
  ];

  return {
    dailyFiles: activeSessionCount,
    longTermFiles: 0,
    indexedSources: 0,
    searchStatus: "Unavailable",
    lastCompaction: new Date().toISOString(),
    records,
  };
}

function buildMemoryFromSearchResults(value: unknown, sessions: SessionRecord[]): MemoryOverview {
  const searchResults = extractArray(value);

  if (searchResults.length === 0) {
    return buildFallbackMemory(sessions);
  }

  const records = searchResults.slice(0, 6).map((entry, index) => {
    const record = entry && typeof entry === "object" ? (entry as Record<string, unknown>) : {};
    const label =
      (typeof record.path === "string" && record.path) ||
      (typeof record.source === "string" && record.source) ||
      (typeof record.id === "string" && record.id) ||
      `Memory result ${index + 1}`;

    return {
      id: `memory-${index}`,
      label,
      scope:
        (typeof record.scope === "string" && record.scope) ||
        (typeof record.namespace === "string" && record.namespace) ||
        "memory_search",
      status: "Indexed",
      lastUpdated: toIsoTimestamp(record.updatedAt ?? record.createdAt ?? Date.now()),
      entries: 1,
      note:
        flattenContent(record.snippet ?? record.text ?? record.content ?? record.summary) ||
        "Indexed memory hit.",
    } satisfies MemoryRecord;
  });

  return {
    dailyFiles: sessions.filter((session) => session.kind === "main").length,
    longTermFiles: searchResults.length,
    indexedSources: new Set(records.map((record) => record.label)).size,
    searchStatus: "Indexed",
    lastCompaction: new Date().toISOString(),
    records,
  };
}

function buildChatMessages(
  bundles: AgentSessionBundle[],
  conferenceAgentId: string,
  agentLookup: Map<string, AgentRecord>,
) {
  const messages: ChatMessage[] = [];

  for (const bundle of bundles) {
    const agent = agentLookup.get(bundle.agentId);
    if (!agent) {
      continue;
    }

    for (const session of bundle.sessions) {
      const channel: ChatTab =
        session.kind === "cron"
          ? "Cron Logs"
          : bundle.agentId === conferenceAgentId
            ? "Conference"
            : "Direct";

      for (const message of session.messages) {
        messages.push({
          id: `${bundle.agentId}-${session.key}-${message.createdAt}-${messages.length}`,
          channel,
          author: mapRoleToAuthor(message.role, agent.name),
          agentId: bundle.agentId,
          content: message.content,
          createdAt: message.createdAt,
        });
      }
    }
  }

  return sortMessages(messages).slice(-80);
}

async function listAgentSessions(agentId: string) {
  const rows = await invokeTool<unknown>({
    tool: "sessions_list",
    action: "json",
    args: {
      kinds: ["main", "group", "cron", "hook", "node"],
      limit: 64,
      messageLimit: 8,
    },
    sessionKey: makeFullSessionKey(agentId),
  });

  return parseSessionRows(rows);
}

async function buildPresence(config: GatewayConfig) {
  const presence = await invokeOptionalTool<unknown>({
    tool: "system-presence",
    action: "json",
    args: {},
  });

  const parsed = parsePresenceEntries(presence);
  return parsed.length > 0 ? parsed : fallbackPresenceEntries(config);
}

async function buildNodes(presence: PresenceEntry[]) {
  const nodes = await invokeOptionalTool<unknown>({
    tool: "node.list",
    action: "json",
    args: {},
  });

  const parsed = parseNodeRecords(nodes);
  return parsed.length > 0 ? parsed : fallbackNodes(presence);
}

async function buildMemoryOverview(conferenceAgentId: string, sessions: SessionRecord[]) {
  const memoryResults = await invokeOptionalTool<unknown>({
    tool: "memory_search",
    args: {
      query: "dashboard operations state",
      limit: 6,
    },
    sessionKey: makeFullSessionKey(conferenceAgentId),
  });

  return buildMemoryFromSearchResults(memoryResults, sessions);
}

async function fetchLiveDashboardSnapshot(config: GatewayConfig): Promise<DashboardSnapshot> {
  const agentsValue = await invokeTool<unknown>({
    tool: "agents_list",
    action: "json",
    args: {},
  });

  const agentIds = parseAgentIds(agentsValue);
  const resolvedAgentIds = agentIds.length > 0 ? agentIds : [config.defaultAgentId];
  const conferenceAgentId = buildConferenceAgentId(resolvedAgentIds, config);

  const [sessionRowsByAgent, cronJobsValue] = await Promise.all([
    Promise.all(
      resolvedAgentIds.map(async (agentId) => ({
        agentId,
        rows: await listAgentSessions(agentId),
      })),
    ),
    invokeTool<unknown>({
      tool: "cron",
      action: "list",
      args: {},
    }).catch(() => []),
  ]);

  const cronJobs = parseCronJobs(cronJobsValue);

  const bundles: AgentSessionBundle[] = sessionRowsByAgent.map(({ agentId, rows }) => ({
    agentId,
    mainSession: rows.find((row) => row.kind === "main"),
    sessions: rows,
  }));
  const presentations = buildAgentPresentations(bundles.map((bundle) => bundle.agentId));

  const provisionalAgents = bundles.map((bundle, index) => {
    const presentation = presentations[index];
    return {
      ...presentation,
      status: "Idle" as AgentStatus,
      model:
        bundle.mainSession?.model ||
        MODEL_OPTIONS.find((model) => model === bundle.mainSession?.model) ||
        pickFallbackModel(index),
    } satisfies AgentRecord;
  });

  const provisionalLookup = new Map(provisionalAgents.map((agent) => [agent.id, agent]));
  const agents = bundles.map((bundle) => {
    const base = provisionalLookup.get(bundle.agentId)!;
    return {
      ...base,
      status: inferStatus(bundle, cronJobs),
    } satisfies AgentRecord;
  });

  const agentLookup = new Map(agents.map((agent) => [agent.id, agent]));
  const sessions = buildSessionRecords(bundles, conferenceAgentId, agentLookup);
  const chatMessages = buildChatMessages(bundles, conferenceAgentId, agentLookup);
  const queue = buildQueueLanes(sessions, cronJobs);
  const presence = await buildPresence(config);
  const nodes = await buildNodes(presence);
  const memory = await buildMemoryOverview(conferenceAgentId, sessions);

  return {
    gateway: {
      mode: "live",
      connected: true,
      endpoint: config.baseUrl,
      error: null,
      label: "OpenClaw Gateway",
      pollMs: Number.isFinite(POLL_MS) ? POLL_MS : 8000,
      lastSync: new Date().toISOString(),
    },
    conferenceAgentId,
    agents,
    chatMessages,
    cronJobs,
    sessions,
    queue,
    presence,
    nodes,
    memory,
  };
}

export async function getDashboardSnapshot() {
  const config = getGatewayConfig();

  if (!config.baseUrl) {
    return getMockDashboardSnapshot();
  }

  try {
    return await fetchLiveDashboardSnapshot(config);
  } catch (error) {
    const message = error instanceof Error ? error.message : "OpenClaw Gateway request failed.";

    return getMockDashboardSnapshot({
      mode: "live",
      connected: false,
      endpoint: config.baseUrl,
      error: message,
      label: "Gateway unavailable",
      pollMs: Number.isFinite(POLL_MS) ? POLL_MS : 8000,
    });
  }
}

export async function updateAgentModel(agentId: string, model: string) {
  const config = getGatewayConfig();

  if (!config.baseUrl) {
    return {
      snapshot: getMockDashboardSnapshot(),
      ok: false,
      error: "OpenClaw Gateway is not configured for live model updates.",
    };
  }

  const gatewayModelUpdate = await invokeOptionalTool({
    tool: "session_status",
    action: "json",
    args: {
      model,
    },
    sessionKey: makeFullSessionKey(agentId),
  });

  if (!gatewayModelUpdate) {
    return {
      snapshot: await fetchLiveDashboardSnapshot(config),
      ok: false,
      error:
        "Live model reassignment is not exposed through the documented HTTP Gateway surface. The dashboard remains read-only for model routing until a mutation endpoint is enabled.",
    };
  }

  return {
    snapshot: await fetchLiveDashboardSnapshot(config),
    ok: true,
    error: null,
  };
}

export async function sendLiveMessage(input: {
  channel: ChatTab;
  content: string;
  agentId?: string;
}) {
  const config = getGatewayConfig();

  if (!config.baseUrl) {
    return {
      snapshot: getMockDashboardSnapshot(),
      ok: false,
      error: "OpenClaw Gateway is not configured for live messaging.",
    };
  }

  const dashboard = await fetchLiveDashboardSnapshot(config);
  const targetAgentId =
    input.channel === "Direct" && input.agentId
      ? input.agentId
      : dashboard.conferenceAgentId;

  if (!targetAgentId) {
    throw new GatewayError("No OpenClaw agent is available for this message.");
  }

  try {
    await sendGatewayResponse({
      agentId: targetAgentId,
      content: input.content,
    });
  } catch (error) {
    const gatewayError = error instanceof GatewayError ? error : new GatewayError("Send failed.");
    const needsResponsesHint =
      gatewayError.status === 404 || gatewayError.status === 405 || gatewayError.status === 501;

    throw new GatewayError(
      needsResponsesHint
        ? "OpenClaw Responses API is unavailable. Enable gateway.http.endpoints.responses.enabled on the Gateway to send live chat from this dashboard."
        : gatewayError.message,
      gatewayError.status,
    );
  }

  return {
    snapshot: await fetchLiveDashboardSnapshot(config),
    ok: true,
    error: null,
  };
}
