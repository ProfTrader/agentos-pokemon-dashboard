"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { OFFICE_DESK_LAYOUTS, OFFICE_ROUTE_FLOW } from "@/lib/agent-os/office-layout";
import { getPokemonSpriteUrl, useAgentOS } from "@/lib/store";

const bookshelves = [
  { x: 1, y: 1, w: 3 },
  { x: 4, y: 1, w: 3 },
  { x: 7, y: 1, w: 3 },
] as const;

const routeLegendTone: Record<(typeof OFFICE_ROUTE_FLOW)[number], string> = {
  "Waiting Desk":
    "font-pixel border border-[#73531e]/65 bg-[#3d2c13]/78 text-[#f3d879] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
  "On-Demand Desk":
    "font-pixel border border-[#3b6271]/65 bg-[#142e39]/78 text-[#9ad8f1] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
  "Working Desk":
    "font-pixel border border-[#2d6940]/65 bg-[#11311d]/78 text-[#8ce0a8] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
  "Reporting Desk":
    "font-pixel border border-[#69446f]/65 bg-[#2d1b34]/78 text-[#e1b0ee] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
};

const placardTone = {
  "Waiting Desk": "border-[#d4b042]/70 bg-[#f0d364] text-[#5d4612]",
  "On-Demand Desk": "border-[#6db5d4]/70 bg-[#8fd7f1] text-[#144257]",
  "Working Desk": "border-[#58bb74]/70 bg-[#73d992] text-[#114127]",
  "Reporting Desk": "border-[#c58fe0]/70 bg-[#dbacef] text-[#4b235e]",
} as const;

const agentDeskTone = {
  "Waiting Desk": "border-[#d7ba55]/65 bg-[#efd564] text-[#5c4414]",
  "On-Demand Desk": "border-[#72bcdb]/65 bg-[#9adcf3] text-[#153f53]",
  "Working Desk": "border-[#5fc17a]/65 bg-[#89e0a3] text-[#0f3e24]",
  "Reporting Desk": "border-[#c792de]/65 bg-[#dfb5ef] text-[#502863]",
} as const;

const statusTone = {
  Idle: "border border-white/10 bg-zinc-800/82 text-zinc-100",
  Working: "border border-emerald-300/20 bg-emerald-500/18 text-emerald-100",
  Cron: "border border-amber-300/20 bg-amber-500/18 text-amber-100",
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

function DeskPlacard({
  label,
  deskId,
  className = "",
}: {
  label: (typeof OFFICE_ROUTE_FLOW)[number];
  deskId: (typeof OFFICE_ROUTE_FLOW)[number];
  className?: string;
}) {
  return (
    <div
      className={`font-pixel absolute rounded-[13px] border px-3 py-1 text-center text-[8px] uppercase tracking-[0.14em] shadow-[0_5px_0_rgba(0,0,0,0.14)] sm:text-[9px] ${placardTone[deskId]} ${className}`}
    >
      {label}
    </div>
  );
}

function WaitingDeskScene() {
  return (
    <div className="relative h-full w-full">
      <div className="absolute inset-x-[10%] bottom-[8%] top-[16%] rounded-[30px] bg-[#81542f]/18 blur-[3px]" />
      <div className="absolute inset-x-[10%] bottom-[10%] top-[14%] rounded-[28px] border border-[#9e6d3a]/55 bg-[linear-gradient(180deg,#b88753,#85562f)] shadow-[inset_0_2px_0_rgba(255,242,214,0.28),0_12px_0_rgba(101,60,32,0.2)]">
        <div className="absolute left-[11%] top-[18%] h-[28%] w-[46%] rounded-[22px] border border-[#8f5e33]/55 bg-[linear-gradient(180deg,#d49f69,#b87945)] shadow-[0_8px_0_rgba(119,73,39,0.18)]">
          <div className="absolute inset-x-[10%] bottom-[18%] top-[18%] rounded-[16px] bg-[linear-gradient(180deg,#ecc392,#dda56c)] shadow-[inset_0_2px_0_rgba(255,240,216,0.24)]" />
        </div>
        <div className="absolute left-[18%] top-[55%] h-[13%] w-[30%] rounded-[14px] border border-[#6a4423]/50 bg-[#714724] shadow-[0_5px_0_rgba(66,42,22,0.2)]" />
        <div className="absolute right-[11%] top-[20%] h-[28%] w-[23%] rounded-[18px] border border-[#c1ab7b]/55 bg-[linear-gradient(180deg,#f5efdf,#e8dec5)] shadow-[0_6px_0_rgba(147,122,82,0.18)]">
          <div className="absolute left-[24%] top-[20%] h-[16%] w-[22%] rounded-full bg-[#efe5bb]" />
          <div className="absolute right-[18%] top-[16%] h-[22%] w-[26%] rounded-full bg-[#ffffff]" />
          <div className="absolute bottom-[12%] left-[18%] right-[18%] h-[18%] rounded-full bg-[#8db7d2]/75" />
        </div>
        <div className="absolute left-[12%] bottom-[10%] flex gap-2">
          <div className="h-5 w-5 rounded-full border border-[#e9dcb9]/50 bg-[#f2e6c0]" />
          <div className="h-6 w-6 rounded-full border border-[#e9dcb9]/50 bg-[#ead9a9]" />
        </div>
        <div className="absolute right-[10%] bottom-[10%] h-[26%] w-[24%] rounded-[18px] border border-[#5e7a3f]/45 bg-[linear-gradient(180deg,rgba(74,140,54,0.1),rgba(52,115,45,0.22))]">
          <div className="absolute left-[12%] top-[34%] h-[24%] w-[28%] rounded-full bg-[#5ab453]" />
          <div className="absolute left-[28%] top-[20%] h-[32%] w-[34%] rounded-full bg-[#4ea246]" />
          <div className="absolute right-[16%] top-[30%] h-[28%] w-[28%] rounded-full bg-[#6fc06a]" />
          <div className="absolute left-1/2 bottom-[12%] h-[18%] w-[42%] -translate-x-1/2 rounded-b-[10px] rounded-t-[6px] bg-[#855949]" />
        </div>
      </div>
      <DeskPlacard
        label="Waiting Desk"
        deskId="Waiting Desk"
        className="bottom-[2%] left-1/2 -translate-x-1/2"
      />
    </div>
  );
}

function OnDemandDeskScene() {
  return (
    <div className="relative h-full w-full">
      <div className="absolute inset-x-[10%] bottom-[14%] top-[18%] rounded-[26px] bg-sky-950/10 blur-[3px]" />
      <div className="absolute inset-x-[10%] bottom-[16%] top-[18%] rounded-[24px] border border-[#94b9c5]/55 bg-[linear-gradient(180deg,#d9eaef,#bdd7e0)] shadow-[inset_0_2px_0_rgba(255,255,255,0.3),0_10px_0_rgba(90,120,130,0.16)]">
        <div className="absolute inset-x-[12%] top-[24%] h-[38%] rounded-[22px] border border-[#96663a]/55 bg-[linear-gradient(180deg,#d3a16d,#a26f3e)] shadow-[inset_0_2px_0_rgba(255,241,211,0.24),0_8px_0_rgba(91,60,33,0.2)]">
          <div className="absolute inset-x-[8%] top-[12%] h-[26%] rounded-[14px] border border-[#5086a0]/50 bg-[linear-gradient(180deg,#9dd3ea,#67b2d3)]">
            <div className="absolute left-[10%] top-[28%] h-[18%] w-[22%] rounded-full bg-white/35" />
            <div className="absolute left-[38%] top-[40%] h-[14%] w-[16%] rounded-full bg-sky-100/45" />
            <div className="absolute right-[12%] top-[24%] h-[22%] w-[18%] rounded-full bg-cyan-100/35" />
          </div>
          <div className="absolute left-[10%] bottom-[18%] flex gap-1.5">
            <div className="h-3 w-7 rounded-full bg-[#f5ebcc]/85" />
            <div className="h-3 w-5 rounded-full bg-[#e2d0a6]/85" />
            <div className="h-3 w-6 rounded-full bg-[#d5bd88]/85" />
          </div>
          <div className="absolute right-[10%] bottom-[16%] flex gap-1.5">
            <div className="h-4 w-4 rounded-full border border-white/15 bg-[#c94149]" />
            <div className="h-4 w-4 rounded-full border border-white/15 bg-[#f4f1e7]" />
          </div>
        </div>
        <div className="absolute left-[22%] bottom-[18%] h-[16%] w-[16%] rounded-t-[12px] rounded-b-[8px] border border-[#415e6a]/35 bg-[#607e8b] shadow-[0_4px_0_rgba(42,60,66,0.18)]" />
        <div className="absolute right-[22%] bottom-[18%] h-[16%] w-[16%] rounded-t-[12px] rounded-b-[8px] border border-[#415e6a]/35 bg-[#607e8b] shadow-[0_4px_0_rgba(42,60,66,0.18)]" />
      </div>
      <DeskPlacard
        label="On-Demand Desk"
        deskId="On-Demand Desk"
        className="left-1/2 top-[6%] -translate-x-1/2"
      />
    </div>
  );
}

function WorkPod({ glow = false }: { glow?: boolean }) {
  return (
    <div className="relative rounded-[18px] border border-[#9a7a4c]/50 bg-[linear-gradient(180deg,#dbcda8,#bea174)] shadow-[inset_0_2px_0_rgba(255,243,217,0.26),0_7px_0_rgba(102,76,42,0.16)]">
      <div className="absolute inset-x-[10%] top-[12%] h-[28%] rounded-[12px] border border-[#27444a]/55 bg-[#223f4f] shadow-[0_4px_0_rgba(19,39,47,0.18)]">
        <div
          className={`absolute inset-[10%] rounded-[8px] ${
            glow
              ? "bg-[linear-gradient(180deg,#67d67f,#2ea652)]"
              : "bg-[linear-gradient(180deg,#8fd0a7,#51986e)]"
          }`}
        />
      </div>
      <div className="absolute left-[16%] right-[16%] top-[50%] h-[10%] rounded-full bg-[#8e7348]" />
      <div className="absolute left-[24%] right-[24%] top-[62%] h-[6%] rounded-full bg-[#f4ead1]/82" />
      <div className="absolute left-1/2 bottom-[8%] h-[18%] w-[30%] -translate-x-1/2 rounded-t-[10px] rounded-b-[14px] border border-[#354149]/35 bg-[#435059] shadow-[0_4px_0_rgba(28,37,41,0.18)]" />
    </div>
  );
}

function WorkingDeskScene() {
  return (
    <div className="relative h-full w-full">
      <div className="absolute inset-x-[7%] bottom-[7%] top-[10%] rounded-[28px] bg-emerald-950/10 blur-[3px]" />
      <div className="absolute inset-x-[7%] bottom-[8%] top-[10%] rounded-[28px] border border-[#7da182]/50 bg-[linear-gradient(180deg,#d8e7d2,#bdd2b7)] shadow-[inset_0_2px_0_rgba(255,255,255,0.25),0_12px_0_rgba(85,112,80,0.16)]">
        <div className="absolute inset-[10%] grid grid-cols-2 grid-rows-2 gap-3">
          <WorkPod glow />
          <WorkPod />
          <WorkPod />
          <WorkPod glow />
        </div>
      </div>
      <DeskPlacard
        label="Working Desk"
        deskId="Working Desk"
        className="left-1/2 top-[4%] -translate-x-1/2"
      />
    </div>
  );
}

function ReportingDeskScene() {
  return (
    <div className="relative h-full w-full">
      <div className="absolute inset-x-[10%] bottom-[14%] top-[18%] rounded-[26px] bg-fuchsia-950/10 blur-[3px]" />
      <div className="absolute inset-x-[10%] bottom-[16%] top-[18%] rounded-[24px] border border-[#b89bc5]/52 bg-[linear-gradient(180deg,#e5d8ec,#cfbdd9)] shadow-[inset_0_2px_0_rgba(255,255,255,0.28),0_10px_0_rgba(105,79,120,0.16)]">
        <div className="absolute left-[10%] right-[18%] top-[28%] h-[40%] rounded-[22px] border border-[#926238]/52 bg-[linear-gradient(180deg,#cea06c,#9e6e3d)] shadow-[inset_0_2px_0_rgba(255,239,209,0.25),0_8px_0_rgba(88,60,34,0.18)]">
          <div className="absolute left-[10%] top-[18%] h-[40%] w-[26%] rounded-[14px] border border-[#50385c]/55 bg-[#4d425f] p-1 shadow-[0_5px_0_rgba(56,42,66,0.18)]">
            <div className="h-full rounded-[10px] bg-[linear-gradient(180deg,#f093cf,#b974d6)]" />
          </div>
          <div className="absolute left-[10%] bottom-[14%] h-[16%] w-[20%] rounded-[12px] border border-[#ccbea2]/55 bg-[#f6ecdb] shadow-[0_4px_0_rgba(151,126,88,0.15)]" />
          <div className="absolute right-[10%] top-[20%] space-y-2">
            <div className="h-3 w-10 rounded-full bg-[#f4ebf6]/85" />
            <div className="h-3 w-12 rounded-full bg-[#e4d3ea]/82" />
            <div className="h-3 w-7 rounded-full bg-[#cda9df]/80" />
          </div>
        </div>
        <div className="absolute right-[9%] top-[26%] h-[42%] w-[12%] rounded-[16px] border border-[#c9b79b]/55 bg-[linear-gradient(180deg,#f4ecdf,#e6dac4)] shadow-[0_6px_0_rgba(145,122,86,0.16)]">
          <div className="absolute inset-x-[18%] top-[24%] h-[7%] rounded-full bg-[#b79ac4]" />
          <div className="absolute inset-x-[18%] top-[44%] h-[7%] rounded-full bg-[#b79ac4]" />
          <div className="absolute inset-x-[18%] top-[64%] h-[7%] rounded-full bg-[#b79ac4]" />
        </div>
      </div>
      <DeskPlacard
        label="Reporting Desk"
        deskId="Reporting Desk"
        className="bottom-[2%] left-1/2 -translate-x-1/2"
      />
    </div>
  );
}

function DeskSurface({ deskId }: { deskId: (typeof OFFICE_ROUTE_FLOW)[number] }) {
  if (deskId === "Waiting Desk") {
    return <WaitingDeskScene />;
  }

  if (deskId === "On-Demand Desk") {
    return <OnDemandDeskScene />;
  }

  if (deskId === "Working Desk") {
    return <WorkingDeskScene />;
  }

  return <ReportingDeskScene />;
}

export function RetroVisualizer({ className = "" }: { className?: string }) {
  const { agents } = useAgentOS();

  return (
    <motion.section
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.55, ease: "easeOut", delay: 0.1 }}
      className={`panel-shell overflow-hidden rounded-[36px] p-4 ${className}`}
    >
      <div className="flex flex-col gap-3 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-zinc-500">Retro Visualizer</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Nintendo DS office floor</h2>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.18em]">
          {OFFICE_ROUTE_FLOW.map((desk) => (
            <span key={desk} className={`rounded-full px-2.5 py-1 ${routeLegendTone[desk]}`}>
              {desk}
            </span>
          ))}
        </div>
      </div>

      <div className="relative aspect-square w-full overflow-hidden rounded-[28px] border border-black/25 bg-[#eadcc6] shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_24px_60px_rgba(0,0,0,0.28)]">
        <div className="retro-floor absolute inset-0" />
        <div className="retro-grid absolute inset-0 opacity-80" />

        <div className="absolute inset-0 grid grid-cols-10 grid-rows-10">
          {Array.from({ length: 10 }, (_, index) => (
            <GridItem
              key={`wall-${index + 1}`}
              x={index + 1}
              y={1}
              className="relative border-b-[14px] border-b-[#c0b8a8] bg-[#e6e2d8] shadow-[inset_0_-6px_0_#a89f8e]"
              zIndex={110}
            >
              <div className="absolute inset-x-0 bottom-0 h-[4px] bg-[#8f8678]/70" />
            </GridItem>
          ))}

          {bookshelves.map((shelf) => (
            <GridItem
              key={`shelf-${shelf.x}`}
              x={shelf.x}
              y={shelf.y}
              w={shelf.w}
              className="self-end px-1 pt-1"
              zIndex={115}
            >
              <div className="h-[68%] rounded-t-md bg-[#5d4037] shadow-[0_10px_0_rgba(80,52,44,0.35)]">
                <div className="h-full rounded-t-md bg-[repeating-linear-gradient(to_bottom,#7b5a4d_0,#7b5a4d_3px,#5d4037_3px,#5d4037_11px)]" />
              </div>
            </GridItem>
          ))}

          <GridItem x={5} y={3} w={1} h={7} className="px-1 py-2" zIndex={60}>
            <div className="h-full rounded-full border border-white/10 bg-[linear-gradient(180deg,rgba(255,248,232,0.45),rgba(225,211,187,0.28))] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]" />
          </GridItem>

          <GridItem x={1} y={6} w={10} h={1} className="px-2 py-1" zIndex={60}>
            <div className="h-full rounded-full border border-white/10 bg-[linear-gradient(90deg,rgba(255,248,232,0.45),rgba(225,211,187,0.28))] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]" />
          </GridItem>

          {OFFICE_DESK_LAYOUTS.map((desk) => (
            <GridItem
              key={desk.id}
              x={desk.x}
              y={desk.y}
              w={desk.w}
              h={desk.h}
              className="relative overflow-visible"
              zIndex={desk.y * 10 + 18}
            >
              <DeskSurface deskId={desk.id} />
            </GridItem>
          ))}
        </div>

        <div className="pointer-events-none absolute inset-x-5 top-4 flex justify-center">
          <div className="font-pixel rounded-[14px] border border-[#897356]/65 bg-[#f0e7d5]/92 px-4 py-1.5 text-[9px] uppercase tracking-[0.18em] text-[#5c4c36] shadow-[0_5px_0_rgba(120,102,76,0.18)]">
            {OFFICE_ROUTE_FLOW.map((desk, index) => (
              <span key={desk}>
                {desk}
                {index < OFFICE_ROUTE_FLOW.length - 1 ? " -> " : ""}
              </span>
            ))}
          </div>
        </div>

        <div className="absolute inset-0">
          {agents.map((agent) => (
            <motion.div
              key={agent.id}
              animate={{
                left: `${agent.x * 10 + 5}%`,
                top: `${agent.y * 10 + 7}%`,
              }}
              transition={{
                type: "spring",
                stiffness: 48,
                damping: 16,
              }}
              style={{
                zIndex: 320 + Math.round(agent.y * 10),
              }}
              className="absolute h-[11%] w-[11%] [transform:translate(-50%,-50%)]"
            >
              <div className="relative h-full w-full">
                <div className="absolute bottom-[12%] left-1/2 h-2.5 w-8 -translate-x-1/2 rounded-full bg-black/30 blur-[1px]" />

                {agent.status === "Working" || agent.status === "Cron" ? (
                  <motion.div
                    animate={{ rotate: [45, 405], y: [0, -2, 0] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: "linear" }}
                    className={`absolute left-1/2 top-0 h-3.5 w-3.5 -translate-x-1/2 rotate-45 rounded-[2px] border shadow-[0_0_12px_rgba(74,222,128,0.55)] ${
                      agent.status === "Cron"
                        ? "border-amber-100/70 bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.5)]"
                        : "border-emerald-100/70 bg-emerald-400"
                    }`}
                  />
                ) : null}

                <div
                  className={`font-pixel absolute -top-4 left-1/2 -translate-x-1/2 rounded-full px-2 py-0.5 text-[8px] uppercase tracking-[0.14em] ${statusTone[agent.status]}`}
                >
                  {agent.status}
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

                <div
                  className={`font-pixel absolute -bottom-3 left-1/2 -translate-x-1/2 rounded-full border px-2 py-0.5 text-[8px] uppercase tracking-[0.14em] shadow-[0_4px_10px_rgba(0,0,0,0.12)] ${agentDeskTone[agent.desk]}`}
                >
                  {agent.desk}
                </div>

                {agent.routeStop !== agent.desk ? (
                  <div className="font-pixel absolute -bottom-6 left-1/2 -translate-x-1/2 rounded-full border border-[#cfbf9f]/80 bg-[#f5ecd7]/95 px-2 py-0.5 text-[8px] uppercase tracking-[0.14em] text-stone-700 shadow-[0_4px_10px_rgba(0,0,0,0.12)]">
                    {agent.routeStop}
                  </div>
                ) : null}
              </div>
            </motion.div>
          ))}
        </div>

        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(160deg, rgba(57,91,129,0.05), rgba(245,158,11,0.06), rgba(110,58,145,0.05))",
            mixBlendMode: "overlay",
          }}
        />
      </div>
    </motion.section>
  );
}
