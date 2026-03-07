"use client";

import Image from "next/image";
import { motion } from "motion/react";
import {
  OFFICE_DESKS,
  OFFICE_DESK_LAYOUTS,
  OFFICE_ROUTE_FLOW,
  OFFICE_SCENE_PROPS,
  OFFICE_STAGE,
  type DeskLayout,
  type SceneProp,
} from "@/lib/agent-os/office-layout";
import { getPokemonSpriteUrl, useAgentOS } from "@/lib/store";

const routeLegendTone: Record<(typeof OFFICE_ROUTE_FLOW)[number], string> = {
  "Waiting Desk":
    "border-[#8d6423] bg-[#3b2811] text-[#f3d26d] shadow-[inset_0_0_0_1px_rgba(255,230,170,0.08)]",
  "On-Demand Desk":
    "border-[#37677a] bg-[#102935] text-[#92dff8] shadow-[inset_0_0_0_1px_rgba(210,245,255,0.08)]",
  "Working Desk":
    "border-[#2f6741] bg-[#102c18] text-[#86e3a6] shadow-[inset_0_0_0_1px_rgba(222,255,231,0.08)]",
  "Reporting Desk":
    "border-[#684072] bg-[#281630] text-[#e3b4f5] shadow-[inset_0_0_0_1px_rgba(250,232,255,0.08)]",
};

const statusTone = {
  Idle: {
    glow: "bg-[#f8c56d]",
    label: "border-[#6d4e1f] bg-[#2d1d10] text-[#f6d694]",
  },
  Working: {
    glow: "bg-[#5fe08f]",
    label: "border-[#2d6e43] bg-[#12311c] text-[#adf0c1]",
  },
  Cron: {
    glow: "bg-[#f0be4d]",
    label: "border-[#7e5d17] bg-[#33260d] text-[#f6db95]",
  },
} as const;

const deskSummaryTone: Record<DeskLayout["summaryTone"], string> = {
  amber: "border-[#8d6423] bg-[#342213] text-[#f2cf77]",
  sky: "border-[#34657c] bg-[#142635] text-[#9fe5ff]",
  emerald: "border-[#2f6c40] bg-[#132a1a] text-[#99ecb7]",
  violet: "border-[#74458d] bg-[#261631] text-[#e4b6f1]",
};

const propTone = {
  neutral: "border-[#5c5148] bg-[#2a221c]",
  amber: "border-[#8d6423] bg-[#342213]",
  sky: "border-[#34657c] bg-[#122937]",
  emerald: "border-[#2f6c40] bg-[#142b1a]",
  violet: "border-[#74458d] bg-[#261631]",
} as const;

function GridItem({
  x,
  y,
  w = 1,
  h = 1,
  zIndex,
  className,
  children,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  zIndex?: number;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={className}
      style={{
        gridColumn: `${x} / span ${w}`,
        gridRow: `${y} / span ${h}`,
        zIndex,
      }}
    >
      {children}
    </div>
  );
}

function anchorTransform(align: DeskLayout["plaque"]["align"]) {
  if (align === "left") {
    return "translate(0,-50%)";
  }

  if (align === "right") {
    return "translate(-100%,-50%)";
  }

  return "translate(-50%,-50%)";
}

function DeskPlacard({
  desk,
  occupancy,
}: {
  desk: DeskLayout;
  occupancy: number;
}) {
  return (
    <div
      className={`font-pixel absolute flex min-w-[6rem] items-center justify-center gap-2 border-[2px] px-3 py-1 text-[8px] uppercase tracking-[0.16em] shadow-[0_4px_0_rgba(0,0,0,0.18)] sm:text-[9px] ${deskSummaryTone[desk.summaryTone]}`}
      style={{
        left: `${desk.plaque.x}%`,
        top: `${desk.plaque.y}%`,
        transform: anchorTransform(desk.plaque.align),
      }}
    >
      <span>{desk.label}</span>
      <span className="inline-flex h-4 min-w-4 items-center justify-center border border-black/20 bg-black/20 px-1 text-[7px] text-white">
        {occupancy}
      </span>
    </div>
  );
}

function ScenePropElement({ prop }: { prop: SceneProp }) {
  const toneClass = propTone[prop.tone ?? "neutral"];

  if (prop.kind === "bookshelf") {
    return (
      <GridItem x={prop.x} y={prop.y} w={prop.w} h={prop.h} className="self-end px-1 pt-1" zIndex={prop.zIndex}>
        <div className="h-[70%] border-[3px] border-[#4a3228] bg-[#6e4c40] shadow-[0_7px_0_rgba(49,31,24,0.35)]">
          <div className="h-full bg-[repeating-linear-gradient(to_bottom,#845c4e_0,#845c4e_4px,#5e4035_4px,#5e4035_12px)]" />
        </div>
      </GridItem>
    );
  }

  if (prop.kind === "runner-vertical") {
    return (
      <GridItem x={prop.x} y={prop.y} w={prop.w} h={prop.h} className="px-1 py-2" zIndex={prop.zIndex}>
        <div className="h-full border-[2px] border-white/10 bg-[linear-gradient(180deg,rgba(255,244,216,0.45),rgba(226,211,183,0.24))] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.14)]" />
      </GridItem>
    );
  }

  if (prop.kind === "runner-horizontal") {
    return (
      <GridItem x={prop.x} y={prop.y} w={prop.w} h={prop.h} className="px-2 py-1" zIndex={prop.zIndex}>
        <div className="h-full border-[2px] border-white/10 bg-[linear-gradient(90deg,rgba(255,244,216,0.48),rgba(228,214,188,0.26))] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.14)]" />
      </GridItem>
    );
  }

  if (prop.kind === "planter") {
    return (
      <GridItem x={prop.x} y={prop.y} w={prop.w} h={prop.h} className="px-1 pb-1 pt-2" zIndex={prop.zIndex}>
        <div className="relative h-full">
          <div className="absolute bottom-0 left-1/2 h-[34%] w-[58%] -translate-x-1/2 border-[2px] border-[#4f3427] bg-[#7e5647]" />
          <div className="absolute left-[12%] top-[14%] h-[40%] w-[46%] rounded-full bg-[#6dcd67]" />
          <div className="absolute right-[12%] top-[8%] h-[44%] w-[46%] rounded-full bg-[#4fae48]" />
        </div>
      </GridItem>
    );
  }

  if (prop.kind === "memo-board") {
    return (
      <GridItem x={prop.x} y={prop.y} w={prop.w} h={prop.h} className="px-1 py-1" zIndex={prop.zIndex}>
        <div className={`relative h-full border-[3px] px-1 py-2 ${toneClass}`}>
          <div className="h-full border border-white/10 bg-[#f3ebdc]/90 text-center text-[7px] font-bold uppercase tracking-[0.18em] text-[#52336a]">
            <div className="pt-1">Ops</div>
            <div className="pt-2 text-[6px] text-[#6f4f84]">{prop.label}</div>
          </div>
        </div>
      </GridItem>
    );
  }

  if (prop.kind === "signal-lamp") {
    return (
      <GridItem x={prop.x} y={prop.y} w={prop.w} h={prop.h} className="px-3 py-2" zIndex={prop.zIndex}>
        <div className="relative h-full border-[2px] border-[#56462c] bg-[#3d2f1c]">
          <motion.div
            animate={{ opacity: [0.45, 1, 0.45] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            className="absolute left-1/2 top-[22%] h-4 w-4 -translate-x-1/2 rounded-full bg-[#89deff] shadow-[0_0_18px_rgba(120,220,255,0.65)]"
          />
        </div>
      </GridItem>
    );
  }

  return (
    <GridItem x={prop.x} y={prop.y} w={prop.w} h={prop.h} className="px-1 py-1" zIndex={prop.zIndex}>
      <div className={`relative h-full border-[3px] ${toneClass}`}>
        <div className="absolute inset-x-[16%] top-[14%] h-[10%] bg-white/12" />
        <div className="absolute inset-x-[16%] top-[34%] h-[10%] bg-white/12" />
        <div className="absolute inset-x-[16%] top-[54%] h-[10%] bg-white/12" />
        <div className="absolute inset-x-[16%] top-[74%] h-[10%] bg-white/12" />
      </div>
    </GridItem>
  );
}

function DeskShell({
  accent,
  children,
}: {
  accent: string;
  children: React.ReactNode;
}) {
  return (
    <div className="absolute inset-[8%] border-[3px] border-[#4d331c] bg-[#9d7041] shadow-[0_10px_0_rgba(70,42,20,0.22)]">
      <div
        className="absolute inset-[7%] border border-white/10"
        style={{
          background: `linear-gradient(180deg, color-mix(in srgb, ${accent} 28%, #f1e2c5), color-mix(in srgb, ${accent} 52%, #6c4d2c))`,
        }}
      />
      {children}
    </div>
  );
}

function DeskInterior({ desk }: { desk: DeskLayout }) {
  if (desk.variant === "lounge") {
    return (
      <>
        <div className="absolute left-[11%] top-[18%] h-[30%] w-[48%] border-[3px] border-[#80522f] bg-[#cb965f] shadow-[0_6px_0_rgba(108,66,34,0.18)]">
          <div className="absolute inset-[12%] border border-white/14 bg-[#f0be8b]" />
        </div>
        <div className="absolute left-[18%] top-[56%] h-[12%] w-[30%] border-[2px] border-[#603a1d] bg-[#774824]" />
        <div className="absolute right-[10%] top-[20%] h-[28%] w-[24%] border-[3px] border-[#c1a97b] bg-[#efe5ce]">
          <div className="absolute left-[18%] top-[20%] h-[14%] w-[22%] rounded-full bg-[#e8ddb7]" />
          <div className="absolute right-[16%] top-[18%] h-[18%] w-[24%] rounded-full bg-[#ffffff]" />
          <div className="absolute bottom-[12%] left-[18%] right-[18%] h-[16%] bg-[#89b4d0]" />
        </div>
        <div className="absolute left-[12%] bottom-[12%] flex gap-2">
          <div className="h-5 w-5 rounded-full border border-[#ead8aa]/70 bg-[#f5ebc7]" />
          <div className="h-6 w-6 rounded-full border border-[#ead8aa]/70 bg-[#e7d097]" />
        </div>
        <div className="absolute right-[10%] bottom-[10%] h-[24%] w-[24%] border-[3px] border-[#4e6d35] bg-[#d9ebcb]">
          <div className="absolute left-[12%] top-[34%] h-[22%] w-[26%] rounded-full bg-[#59b051]" />
          <div className="absolute left-[30%] top-[18%] h-[30%] w-[32%] rounded-full bg-[#4c9e44]" />
          <div className="absolute right-[14%] top-[26%] h-[24%] w-[24%] rounded-full bg-[#72c56c]" />
          <div className="absolute left-1/2 bottom-[12%] h-[18%] w-[42%] -translate-x-1/2 bg-[#875848]" />
        </div>
      </>
    );
  }

  if (desk.variant === "dispatch") {
    return (
      <>
        <div className="absolute inset-x-[12%] top-[24%] h-[38%] border-[3px] border-[#81522a] bg-[#c8945f] shadow-[0_7px_0_rgba(92,60,33,0.18)]">
          <div className="absolute inset-x-[8%] top-[10%] h-[28%] border-[2px] border-[#48748a] bg-[#7cc7e7]">
            <div className="absolute left-[10%] top-[24%] h-[18%] w-[22%] rounded-full bg-white/35" />
            <div className="absolute left-[40%] top-[36%] h-[14%] w-[16%] rounded-full bg-sky-100/45" />
            <div className="absolute right-[12%] top-[20%] h-[22%] w-[18%] rounded-full bg-cyan-100/35" />
          </div>
          <div className="absolute left-[10%] bottom-[16%] flex gap-1.5">
            <div className="h-3 w-6 bg-[#f5ebcc]/90" />
            <div className="h-3 w-4 bg-[#ddc28c]/90" />
            <div className="h-3 w-5 bg-[#d6bb82]/90" />
          </div>
          <div className="absolute right-[10%] bottom-[16%] flex gap-1.5">
            <div className="h-4 w-4 border border-white/20 bg-[#d3454d]" />
            <div className="h-4 w-4 border border-white/20 bg-[#f5f1e4]" />
          </div>
        </div>
        <div className="absolute left-[20%] bottom-[18%] h-[18%] w-[18%] border-[2px] border-[#435d67] bg-[#64808d]" />
        <div className="absolute right-[20%] bottom-[18%] h-[18%] w-[18%] border-[2px] border-[#435d67] bg-[#64808d]" />
      </>
    );
  }

  if (desk.variant === "work-pods") {
    return (
      <div className="absolute inset-[10%] grid grid-cols-2 grid-rows-2 gap-3">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="relative border-[3px] border-[#8b6b3f] bg-[#d7c596] shadow-[0_6px_0_rgba(100,73,40,0.16)]">
            <div className="absolute inset-x-[12%] top-[10%] h-[30%] border-[2px] border-[#294449] bg-[#243f4b]">
              <div
                className={`absolute inset-[10%] ${
                  index % 2 === 0
                    ? "bg-[linear-gradient(180deg,#6bdd84,#289c4e)]"
                    : "bg-[linear-gradient(180deg,#8fd0a7,#4e926a)]"
                }`}
              />
            </div>
            <div className="absolute left-[18%] right-[18%] top-[52%] h-[10%] bg-[#8d7348]" />
            <div className="absolute left-[26%] right-[26%] top-[66%] h-[6%] bg-[#f3ead1]/85" />
            <div className="absolute left-1/2 bottom-[10%] h-[18%] w-[32%] -translate-x-1/2 border-[2px] border-[#354149] bg-[#435059]" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <>
      <div className="absolute left-[10%] right-[18%] top-[28%] h-[40%] border-[3px] border-[#83522f] bg-[#ca9663] shadow-[0_7px_0_rgba(88,60,34,0.18)]">
        <div className="absolute left-[10%] top-[16%] h-[42%] w-[28%] border-[2px] border-[#50375b] bg-[#f094d0] p-1">
          <div className="h-full bg-[linear-gradient(180deg,#f094d0,#ae71d1)]" />
        </div>
        <div className="absolute left-[10%] bottom-[14%] h-[16%] w-[20%] border-[2px] border-[#d2c19a] bg-[#f4ebdb]" />
        <div className="absolute right-[10%] top-[18%] space-y-2">
          <div className="h-3 w-10 bg-[#f7eef7]/85" />
          <div className="h-3 w-12 bg-[#e5d4ea]/82" />
          <div className="h-3 w-7 bg-[#cda9df]/80" />
        </div>
      </div>
      <div className="absolute right-[9%] top-[26%] h-[42%] w-[12%] border-[3px] border-[#c8b69b] bg-[#f0e6d5] shadow-[0_6px_0_rgba(145,122,86,0.16)]">
        <div className="absolute inset-x-[18%] top-[24%] h-[7%] bg-[#b79ac4]" />
        <div className="absolute inset-x-[18%] top-[44%] h-[7%] bg-[#b79ac4]" />
        <div className="absolute inset-x-[18%] top-[64%] h-[7%] bg-[#b79ac4]" />
      </div>
    </>
  );
}

function DeskSurface({
  desk,
  occupancy,
}: {
  desk: DeskLayout;
  occupancy: number;
}) {
  return (
    <div className="relative h-full w-full">
      <div className="absolute inset-[6%] bg-black/10 blur-[3px]" />
      <DeskShell accent={desk.accent}>
        <DeskInterior desk={desk} />
      </DeskShell>
      <DeskPlacard desk={desk} occupancy={occupancy} />
    </div>
  );
}

function stagePosition(x: number, y: number) {
  const cellWidth = 100 / OFFICE_STAGE.columns;
  const cellHeight = 100 / OFFICE_STAGE.rows;

  return {
    left: `${x * cellWidth + OFFICE_STAGE.spriteFootOffset.x}%`,
    top: `${y * cellHeight + OFFICE_STAGE.spriteFootOffset.y}%`,
  };
}

export function RetroVisualizer({
  className = "",
  selectedAgentId,
  onSelectAgent,
}: {
  className?: string;
  selectedAgentId?: string;
  onSelectAgent?: (agentId: string) => void;
}) {
  const { agents, conferenceAgentId } = useAgentOS();
  const activeSelection = selectedAgentId ?? conferenceAgentId;
  const deskOccupancy = OFFICE_ROUTE_FLOW.reduce<Record<(typeof OFFICE_ROUTE_FLOW)[number], number>>(
    (carry, desk) => {
      carry[desk] = agents.filter((agent) => agent.desk === desk).length;
      return carry;
    },
    {
      "Waiting Desk": 0,
      "On-Demand Desk": 0,
      "Working Desk": 0,
      "Reporting Desk": 0,
    },
  );

  return (
    <motion.section
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.55, ease: "easeOut", delay: 0.1 }}
      className={`pixel-window overflow-hidden p-3 sm:p-4 ${className}`}
    >
      <div className="flex flex-col gap-3 pb-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-[#d8b36d]">Pixel Operations Stage</p>
          <h2 className="mt-2 text-2xl font-semibold text-[#fff5d8]">Nintendo DS office floor</h2>
          <p className="mt-2 text-sm text-[#c6b48a]">
            Fixed scene composition, desk occupancy, and anchored operator labels.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.18em]">
          {OFFICE_ROUTE_FLOW.map((desk) => (
            <span
              key={desk}
              className={`font-pixel border-[2px] px-2.5 py-1 ${routeLegendTone[desk]}`}
            >
              {desk}
            </span>
          ))}
        </div>
      </div>

      <div
        className="pixel-stage relative w-full overflow-hidden"
        style={{ aspectRatio: `${OFFICE_STAGE.width} / ${OFFICE_STAGE.height}` }}
      >
        <div className="retro-floor absolute inset-0" />
        <div className="retro-grid absolute inset-0 opacity-80" />
        <div className="stage-scanlines absolute inset-0" />

        <div className="absolute inset-x-0 top-0 grid grid-cols-10">
          {Array.from({ length: OFFICE_STAGE.columns }, (_, index) => (
            <div
              key={`wall-${index + 1}`}
              className="relative h-14 border-b-[14px] border-b-[#b4aa95] bg-[#e8e0d2] shadow-[inset_0_-6px_0_#948a76]"
            >
              <div className="absolute inset-x-0 bottom-0 h-[4px] bg-[#847b68]/70" />
            </div>
          ))}
        </div>

        <div className="absolute inset-0 grid grid-cols-10 grid-rows-10">
          {OFFICE_SCENE_PROPS.map((prop) => (
            <ScenePropElement key={prop.id} prop={prop} />
          ))}

          {OFFICE_DESK_LAYOUTS.map((desk) => (
            <GridItem
              key={desk.id}
              x={desk.x}
              y={desk.y}
              w={desk.w}
              h={desk.h}
              className="relative overflow-visible px-1 py-1"
              zIndex={desk.y * 10 + 20}
            >
              <DeskSurface desk={desk} occupancy={deskOccupancy[desk.id]} />
            </GridItem>
          ))}
        </div>

        <div className="pointer-events-none absolute inset-x-4 top-4 flex items-center justify-between gap-3">
          <div className="font-pixel border-[2px] border-[#7d6230] bg-[#20150b]/90 px-3 py-2 text-[8px] uppercase tracking-[0.18em] text-[#ffe8af]">
            Route: {OFFICE_ROUTE_FLOW.join(" -> ")}
          </div>
          <div className="font-pixel border-[2px] border-[#4d3a1c] bg-[#120d08]/90 px-3 py-2 text-[8px] uppercase tracking-[0.16em] text-[#d8c7a1]">
            {OFFICE_STAGE.width}x{OFFICE_STAGE.height}
          </div>
        </div>

        <div className="absolute inset-0">
          {agents.map((agent) => {
            const isSelected = agent.id === activeSelection;
            const desk = OFFICE_DESKS[agent.desk];
            const nameplateOffset = desk.nameplateOffset;
            const bubbleOffset = desk.bubbleOffset;

            return (
              <motion.button
                key={agent.id}
                type="button"
                onClick={() => onSelectAgent?.(agent.id)}
                animate={stagePosition(agent.x, agent.y)}
                transition={{
                  type: "spring",
                  stiffness: 48,
                  damping: 16,
                }}
                style={{
                  zIndex: 320 + Math.round(agent.y * 10),
                }}
                className="absolute h-[11%] w-[11%] cursor-pointer [transform:translate(-50%,-50%)]"
              >
                <div className="relative h-full w-full">
                  <div className="absolute bottom-[12%] left-1/2 h-3 w-9 -translate-x-1/2 rounded-full bg-black/35 blur-[1px]" />

                  {isSelected ? (
                    <div className="absolute bottom-[10%] left-1/2 h-10 w-10 -translate-x-1/2 rounded-full border-2 border-[#fff0ae]/85 bg-[#fff0ae]/12 shadow-[0_0_16px_rgba(255,230,148,0.34)]" />
                  ) : null}

                  {agent.status === "Working" || agent.status === "Cron" ? (
                    <motion.div
                      animate={{ opacity: [0.4, 1, 0.4], scale: [0.92, 1.08, 0.92] }}
                      transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                      className={`absolute left-[68%] top-[6%] h-3.5 w-3.5 rounded-full ${statusTone[agent.status].glow} shadow-[0_0_14px_rgba(255,255,255,0.22)]`}
                    />
                  ) : null}

                  {agent.id === conferenceAgentId ? (
                    <div className="font-pixel absolute left-[10%] top-[6%] border border-[#73551f] bg-[#2f2010] px-1 py-0.5 text-[7px] uppercase tracking-[0.12em] text-[#ffe49e]">
                      Lead
                    </div>
                  ) : null}

                  {isSelected ? (
                    <div
                      className="font-pixel pointer-events-none absolute left-1/2 top-1/2 w-[12rem] border-[2px] border-[#5c4722] bg-[#fff0c4] px-3 py-2 text-left text-[8px] uppercase leading-4 tracking-[0.1em] text-[#4a3818] shadow-[0_8px_0_rgba(78,59,26,0.16)]"
                      style={{
                        transform: `translate(-50%, -50%) translate(${bubbleOffset.x}px, ${bubbleOffset.y}px)`,
                      }}
                    >
                      {agent.activity}
                    </div>
                  ) : null}

                  <div
                    className={`font-pixel pointer-events-none absolute left-1/2 top-1/2 border px-2 py-1 text-[8px] uppercase tracking-[0.14em] shadow-[0_4px_0_rgba(0,0,0,0.18)] ${statusTone[agent.status].label}`}
                    style={{
                      transform: `translate(-50%, -50%) translate(${nameplateOffset.x}px, ${nameplateOffset.y}px)`,
                    }}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className={`h-2 w-2 ${statusTone[agent.status].glow}`} />
                      <span>{agent.name}</span>
                    </div>
                  </div>

                  <motion.div
                    animate={
                      agent.isMoving
                        ? { y: [0, -4, 0], scale: [1, 1.04, 1] }
                        : { y: 0, scale: 1 }
                    }
                    transition={
                      agent.isMoving
                        ? { duration: 0.7, repeat: Infinity, ease: "easeInOut" }
                        : { duration: 0.2 }
                    }
                    className="flex h-full items-end justify-center"
                  >
                    <Image
                      src={getPokemonSpriteUrl(agent.pokemonId)}
                      alt={`${agent.name} sprite`}
                      width={64}
                      height={64}
                      unoptimized
                      className="pixel-art h-[62px] w-[62px] object-contain sm:h-[70px] sm:w-[70px]"
                    />
                  </motion.div>
                </div>
              </motion.button>
            );
          })}
        </div>

        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.16),transparent_38%),linear-gradient(180deg,rgba(20,10,4,0),rgba(20,10,4,0.08)_80%,rgba(20,10,4,0.2))]" />
      </div>
    </motion.section>
  );
}
