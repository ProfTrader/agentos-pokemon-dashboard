export type Point = {
  x: number;
  y: number;
};

export type Offset = {
  x: number;
  y: number;
};

export type DeskBounds = {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
};

export type DeskAssignment =
  | "Waiting Desk"
  | "Working Desk"
  | "On-Demand Desk"
  | "Reporting Desk";

export type RouteStop = DeskAssignment | "Coffee Station" | "Water Station" | "Plant Walk";

export type DeskVariant = "lounge" | "dispatch" | "work-pods" | "reporting";

export type RelativeAnchor = {
  x: number;
  y: number;
  align?: "center" | "left" | "right";
};

export type DeskLayout = {
  id: DeskAssignment;
  label: DeskAssignment;
  note: string;
  variant: DeskVariant;
  x: number;
  y: number;
  w: number;
  h: number;
  accent: string;
  summaryTone: "amber" | "sky" | "emerald" | "violet";
  stations: Point[];
  plaque: RelativeAnchor;
  nameplateOffset: Offset;
  bubbleOffset: Offset;
};

type RouteStopLayout = {
  label: RouteStop;
  desk: DeskAssignment;
  stations: Point[];
};

export type ScenePropKind =
  | "bookshelf"
  | "runner-vertical"
  | "runner-horizontal"
  | "planter"
  | "memo-board"
  | "signal-lamp"
  | "server-tower";

export type SceneProp = {
  id: string;
  kind: ScenePropKind;
  x: number;
  y: number;
  w: number;
  h: number;
  zIndex: number;
  tone?: "neutral" | "amber" | "sky" | "emerald" | "violet";
  label?: string;
};

export type StageManifest = {
  width: number;
  height: number;
  columns: number;
  rows: number;
  spriteFootOffset: Offset;
  defaultNameplateOffset: Offset;
  defaultBubbleOffset: Offset;
};

function makeDeskStations(x: number, y: number, w: number, h: number): Point[] {
  const xLeft = x + 0.95;
  const xRight = x + w - 1.95;
  const yTop = y + 0.75;
  const yBottom = y + h - 1.6;

  return [
    { x: xLeft, y: yTop },
    { x: xRight, y: yTop },
    { x: xLeft, y: yBottom },
    { x: xRight, y: yBottom },
  ];
}

export const OFFICE_STAGE: StageManifest = {
  width: 1280,
  height: 720,
  columns: 10,
  rows: 10,
  spriteFootOffset: { x: 5, y: 7 },
  defaultNameplateOffset: { x: 0, y: -20 },
  defaultBubbleOffset: { x: 20, y: -86 },
};

export const OFFICE_DESKS: Record<DeskAssignment, DeskLayout> = {
  "Waiting Desk": {
    id: "Waiting Desk",
    label: "Waiting Desk",
    note: "Standby lounge with coffee, water, and plant patrols.",
    variant: "lounge",
    x: 1,
    y: 7,
    w: 4,
    h: 3,
    accent: "#f3c86d",
    summaryTone: "amber",
    stations: makeDeskStations(1, 7, 4, 3),
    plaque: { x: 50, y: 90, align: "center" },
    nameplateOffset: { x: 0, y: -16 },
    bubbleOffset: { x: 24, y: -86 },
  },
  "Working Desk": {
    id: "Working Desk",
    label: "Working Desk",
    note: "Execution stations for active cron and assigned jobs.",
    variant: "work-pods",
    x: 6,
    y: 3,
    w: 4,
    h: 3,
    accent: "#78d7a0",
    summaryTone: "emerald",
    stations: makeDeskStations(6, 3, 4, 3),
    plaque: { x: 50, y: 8, align: "center" },
    nameplateOffset: { x: 0, y: -24 },
    bubbleOffset: { x: 18, y: -92 },
  },
  "On-Demand Desk": {
    id: "On-Demand Desk",
    label: "On-Demand Desk",
    note: "Queue-up lane for the main orchestrator handoff.",
    variant: "dispatch",
    x: 1,
    y: 3,
    w: 4,
    h: 3,
    accent: "#7fd3f3",
    summaryTone: "sky",
    stations: makeDeskStations(1, 3, 4, 3),
    plaque: { x: 50, y: 10, align: "center" },
    nameplateOffset: { x: 0, y: -22 },
    bubbleOffset: { x: 16, y: -82 },
  },
  "Reporting Desk": {
    id: "Reporting Desk",
    label: "Reporting Desk",
    note: "Return lane for summaries and chat reports.",
    variant: "reporting",
    x: 6,
    y: 7,
    w: 4,
    h: 3,
    accent: "#d9a4ef",
    summaryTone: "violet",
    stations: makeDeskStations(6, 7, 4, 3),
    plaque: { x: 50, y: 90, align: "center" },
    nameplateOffset: { x: 0, y: -16 },
    bubbleOffset: { x: 22, y: -86 },
  },
};

export const OFFICE_DESK_LAYOUTS = Object.values(OFFICE_DESKS);

export const OFFICE_SCENE_PROPS: SceneProp[] = [
  { id: "shelf-west", kind: "bookshelf", x: 1, y: 1, w: 3, h: 1, zIndex: 115 },
  { id: "shelf-center", kind: "bookshelf", x: 4, y: 1, w: 3, h: 1, zIndex: 115 },
  { id: "shelf-east", kind: "bookshelf", x: 7, y: 1, w: 3, h: 1, zIndex: 115 },
  { id: "runner-vertical", kind: "runner-vertical", x: 5, y: 3, w: 1, h: 7, zIndex: 60 },
  { id: "runner-horizontal", kind: "runner-horizontal", x: 1, y: 6, w: 10, h: 1, zIndex: 60 },
  {
    id: "dispatch-board",
    kind: "memo-board",
    x: 9,
    y: 2,
    w: 1,
    h: 2,
    zIndex: 118,
    tone: "violet",
    label: "Memo",
  },
  {
    id: "signal-lamp",
    kind: "signal-lamp",
    x: 5,
    y: 2,
    w: 1,
    h: 1,
    zIndex: 118,
    tone: "sky",
  },
  {
    id: "server-tower",
    kind: "server-tower",
    x: 10,
    y: 2,
    w: 1,
    h: 2,
    zIndex: 114,
    tone: "neutral",
  },
  {
    id: "planter-west",
    kind: "planter",
    x: 1,
    y: 10,
    w: 1,
    h: 1,
    zIndex: 118,
    tone: "emerald",
  },
  {
    id: "planter-east",
    kind: "planter",
    x: 10,
    y: 10,
    w: 1,
    h: 1,
    zIndex: 118,
    tone: "emerald",
  },
];

export const OFFICE_ROUTE_STOPS: Record<RouteStop, RouteStopLayout> = {
  "Waiting Desk": {
    label: "Waiting Desk",
    desk: "Waiting Desk",
    stations: OFFICE_DESKS["Waiting Desk"].stations,
  },
  "Working Desk": {
    label: "Working Desk",
    desk: "Working Desk",
    stations: OFFICE_DESKS["Working Desk"].stations,
  },
  "On-Demand Desk": {
    label: "On-Demand Desk",
    desk: "On-Demand Desk",
    stations: OFFICE_DESKS["On-Demand Desk"].stations,
  },
  "Reporting Desk": {
    label: "Reporting Desk",
    desk: "Reporting Desk",
    stations: OFFICE_DESKS["Reporting Desk"].stations,
  },
  "Coffee Station": {
    label: "Coffee Station",
    desk: "Waiting Desk",
    stations: [
      { x: 1.8, y: 8.45 },
      { x: 2.35, y: 8.45 },
    ],
  },
  "Water Station": {
    label: "Water Station",
    desk: "Waiting Desk",
    stations: [
      { x: 3.0, y: 8.45 },
      { x: 3.45, y: 8.45 },
    ],
  },
  "Plant Walk": {
    label: "Plant Walk",
    desk: "Waiting Desk",
    stations: [
      { x: 1.9, y: 8.95 },
      { x: 3.15, y: 8.95 },
    ],
  },
};

export function getDeskMovementBounds(deskId: DeskAssignment): DeskBounds {
  const desk = OFFICE_DESKS[deskId];
  const horizontalInset = desk.w >= 4 ? 0.75 : 0.7;
  const verticalInset = desk.h >= 3 ? 0.6 : 0.68;

  return {
    xMin: desk.x + horizontalInset,
    xMax: desk.x + desk.w - 1 - horizontalInset,
    yMin: desk.y + verticalInset,
    yMax: desk.y + desk.h - 1 - verticalInset,
  };
}

export const OFFICE_ROUTE_FLOW: DeskAssignment[] = [
  "Waiting Desk",
  "On-Demand Desk",
  "Working Desk",
  "Reporting Desk",
];
