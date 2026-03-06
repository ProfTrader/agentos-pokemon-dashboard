"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { getPokemonSpriteUrl, useAgentOS } from "@/lib/store";

const desks = [
  { x: 2, y: 4, w: 2, h: 1, laptopSide: "left" },
  { x: 8, y: 4, w: 2, h: 1, laptopSide: "right" },
  { x: 2, y: 8, w: 2, h: 1, laptopSide: "left" },
  { x: 8, y: 8, w: 2, h: 1, laptopSide: "right" },
] as const;

const leadDeskStations = [
  { x: "49%", y: "47%", label: "Lead dock" },
  { x: "49%", y: "57%", label: "Review rail" },
  { x: "40%", y: "52%", label: "Ops lane" },
  { x: "58%", y: "52%", label: "Task board" },
] as const;

const chairs = [
  { x: 2, y: 5 },
  { x: 3, y: 5 },
  { x: 8, y: 5 },
  { x: 9, y: 5 },
  { x: 2, y: 9 },
  { x: 3, y: 9 },
  { x: 8, y: 9 },
  { x: 9, y: 9 },
] as const;

const bookshelves = [
  { x: 2, y: 1, w: 2 },
  { x: 5, y: 1, w: 2 },
  { x: 8, y: 1, w: 2 },
] as const;

const plants = [
  { x: 1, y: 10 },
  { x: 10, y: 10 },
] as const;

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

export function RetroVisualizer({ className = "" }: { className?: string }) {
  const { agents } = useAgentOS();

  return (
    <motion.section
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.55, ease: "easeOut", delay: 0.1 }}
      className={`panel-shell overflow-hidden rounded-[36px] p-4 ${className}`}
    >
      <div className="flex items-end justify-between gap-4 pb-4">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-zinc-500">Retro Visualizer</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Nintendo DS office floor</h2>
        </div>
        <div className="rounded-full border border-white/8 bg-white/5 px-3 py-1.5 text-sm text-zinc-300">
          10x10 live room grid
        </div>
      </div>

      <div className="relative aspect-square w-full overflow-hidden rounded-[28px] border border-black/25 bg-[#e8dcc8] shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_24px_60px_rgba(0,0,0,0.28)]">
        <div className="retro-floor absolute inset-0" />
        <div className="retro-grid absolute inset-0 opacity-80" />

        <div className="absolute inset-0 grid grid-cols-10 grid-rows-10">
          {Array.from({ length: 10 }, (_, index) => (
            <GridItem
              key={`wall-${index + 1}`}
              x={index + 1}
              y={1}
              className="relative border-b-[14px] border-b-[#c0b8a8] bg-[#e6e2d8] shadow-[inset_0_-6px_0_#a89f8e]"
              zIndex={130}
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
              zIndex={135}
            >
              <div className="h-[66%] rounded-t-md bg-[#5d4037] shadow-[0_10px_0_rgba(80,52,44,0.35)]">
                <div className="h-full rounded-t-md bg-[repeating-linear-gradient(to_bottom,#7b5a4d_0,#7b5a4d_3px,#5d4037_3px,#5d4037_11px)]" />
              </div>
            </GridItem>
          ))}

          {desks.map((desk) => (
            <GridItem
              key={`desk-${desk.x}-${desk.y}`}
              x={desk.x}
              y={desk.y}
              w={desk.w}
              className="relative p-[6px]"
              zIndex={desk.y * 10 + 15}
            >
              <div className="relative h-full rounded-md border-b-[8px] border-b-[#bdbdbd] bg-[#f5f5f5] shadow-[0_10px_0_rgba(189,189,189,0.3)]">
                <div
                  className={`absolute top-[18%] flex h-[55%] w-[28%] flex-col rounded-[3px] border border-black/15 bg-[#263238] ${
                    desk.laptopSide === "left" ? "left-[18%]" : "right-[18%]"
                  }`}
                >
                  <div className="h-[60%] rounded-t-[2px] bg-[#5c97ff]" />
                  <div className="h-[40%] bg-[#37474f]" />
                </div>
              </div>
            </GridItem>
          ))}

          {chairs.map((chair) => (
            <GridItem
              key={`chair-${chair.x}-${chair.y}`}
              x={chair.x}
              y={chair.y}
              className="grid place-items-center"
              zIndex={chair.y * 10 + 12}
            >
              <div className="h-6 w-6 rounded-full border-2 border-[#263238] bg-[#37474f] shadow-[0_5px_0_rgba(38,50,56,0.35)]" />
            </GridItem>
          ))}

          <GridItem x={4} y={5} w={4} h={2} className="p-[5px]" zIndex={58}>
            <div className="relative h-full rounded-xl bg-[#8d6e63] shadow-[inset_0_-8px_0_rgba(71,47,39,0.25),inset_0_2px_0_rgba(255,255,255,0.18)]">
              <div className="absolute left-1/2 top-[14%] h-[34%] w-[18%] -translate-x-1/2 rounded-md border border-black/20 bg-[#d7ccc8]" />
              <div className="absolute left-1/2 top-[20%] h-[18%] w-[10%] -translate-x-1/2 rounded-sm bg-[#7dd3fc]" />
              <div className="absolute bottom-[18%] left-[14%] right-[14%] flex items-center justify-between text-[9px] font-semibold uppercase tracking-[0.18em] text-stone-200/85">
                <span>Ops</span>
                <span>Lead</span>
                <span>Flow</span>
              </div>
            </div>
          </GridItem>

          <GridItem x={9} y={2} className="grid place-items-center p-1" zIndex={42}>
            <div className="relative h-full w-full rounded-md border border-[#d9d9d9] bg-white shadow-[0_8px_0_rgba(181,181,181,0.28)]">
              <div className="absolute left-1/2 top-[14%] h-[34%] w-[52%] -translate-x-1/2 rounded-md bg-sky-300/60" />
              <div className="absolute bottom-[18%] left-[28%] h-1.5 w-1.5 rounded-full bg-red-400" />
            </div>
          </GridItem>

          {plants.map((plant) => (
            <GridItem
              key={`plant-${plant.x}-${plant.y}`}
              x={plant.x}
              y={plant.y}
              className="grid place-items-center p-1"
              zIndex={plant.y * 10 + 20}
            >
              <div className="relative h-full w-full">
                <div className="absolute left-1/2 top-[10%] h-[46%] w-[64%] -translate-x-1/2 rounded-full bg-emerald-600 shadow-[0_6px_0_rgba(5,95,70,0.22)]" />
                <div className="absolute bottom-[10%] left-1/2 h-[26%] w-[42%] -translate-x-1/2 rounded-b-md rounded-t-sm bg-[#795548]" />
              </div>
            </GridItem>
          ))}
        </div>

        <div className="pointer-events-none absolute inset-0">
          {leadDeskStations.map((station) => (
            <div
              key={station.label}
              className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1"
              style={{ left: station.x, top: station.y, zIndex: 150 }}
            >
              <div className="h-3 w-3 rounded-full border border-cyan-200/50 bg-cyan-300/35 shadow-[0_0_10px_rgba(103,232,249,0.35)]" />
              <span className="rounded-full border border-black/10 bg-[#f4ead6]/85 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-stone-700">
                {station.label}
              </span>
            </div>
          ))}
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
                stiffness: 38,
                damping: 16,
              }}
              style={{
                zIndex: 320 + Math.round(agent.y * 10),
              }}
              className="absolute h-[11%] w-[11%] [transform:translate(-50%,-50%)]"
            >
              <div className="relative h-full w-full">
                <div className="absolute bottom-[10%] left-1/2 h-2.5 w-8 -translate-x-1/2 rounded-full bg-black/30 blur-[1px]" />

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

                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-black/10 bg-[#f4ead6]/92 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-stone-700 shadow-[0_4px_10px_rgba(0,0,0,0.12)]">
                  {agent.status}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(160deg, rgba(49,46,129,0.1), rgba(245,158,11,0.1))",
            mixBlendMode: "overlay",
          }}
        />
      </div>
    </motion.section>
  );
}
