export type Point = {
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

export type DeskLayout = {
  id: DeskAssignment;
  label: DeskAssignment;
  note: string;
  x: number;
  y: number;
  w: number;
  h: number;
  accent: string;
  stations: Point[];
};

type RouteStopLayout = {
  label: RouteStop;
  desk: DeskAssignment;
  stations: Point[];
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

export const OFFICE_DESKS: Record<DeskAssignment, DeskLayout> = {
  "Waiting Desk": {
    id: "Waiting Desk",
    label: "Waiting Desk",
    note: "Standby lounge with coffee, water, and plant patrols.",
    x: 1,
    y: 7,
    w: 4,
    h: 3,
    accent: "#f59e0b",
    stations: makeDeskStations(1, 7, 4, 3),
  },
  "Working Desk": {
    id: "Working Desk",
    label: "Working Desk",
    note: "Execution stations for active cron and assigned jobs.",
    x: 6,
    y: 3,
    w: 4,
    h: 3,
    accent: "#34d399",
    stations: makeDeskStations(6, 3, 4, 3),
  },
  "On-Demand Desk": {
    id: "On-Demand Desk",
    label: "On-Demand Desk",
    note: "Queue-up lane for the main orchestrator handoff.",
    x: 1,
    y: 3,
    w: 4,
    h: 3,
    accent: "#38bdf8",
    stations: makeDeskStations(1, 3, 4, 3),
  },
  "Reporting Desk": {
    id: "Reporting Desk",
    label: "Reporting Desk",
    note: "Return lane for summaries and chat reports.",
    x: 6,
    y: 7,
    w: 4,
    h: 3,
    accent: "#c084fc",
    stations: makeDeskStations(6, 7, 4, 3),
  },
};

export const OFFICE_DESK_LAYOUTS = Object.values(OFFICE_DESKS);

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
