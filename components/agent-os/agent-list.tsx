"use client";

import Image from "next/image";
import { motion } from "motion/react";
import {
  MODEL_OPTIONS,
  getPokemonSpriteUrl,
  useAgentOS,
} from "@/lib/store";

export function AgentList({ className = "" }: { className?: string }) {
  const { agents, updateAgentModel } = useAgentOS();

  return (
    <motion.section
      initial={{ opacity: 0, x: -18 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, ease: "easeOut", delay: 0.08 }}
      className={`panel-shell flex min-h-[32rem] flex-col rounded-[32px] p-5 ${className}`}
    >
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-zinc-500">Agent Roster</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Team of six</h2>
        </div>
        <p className="text-sm text-zinc-400">Model routing and current status</p>
      </div>

      <div className="hide-scrollbar mt-5 flex-1 space-y-3 overflow-y-auto pr-1">
        {agents.map((agent) => (
          <div
            key={agent.id}
            className="rounded-[26px] border border-white/8 bg-black/20 p-4"
          >
            <div className="flex items-start gap-4">
              <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-zinc-900/80 ring-1 ring-white/6">
                <Image
                  src={getPokemonSpriteUrl(agent.pokemonId)}
                  alt={`${agent.name} sprite`}
                  width={48}
                  height={48}
                  unoptimized
                  className="pixel-art h-11 w-11 object-contain"
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-lg font-semibold text-white">{agent.name}</p>
                    <p className="text-sm text-zinc-400">{agent.role}</p>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      agent.status === "Working"
                        ? "bg-emerald-400/12 text-emerald-200 ring-1 ring-emerald-300/15"
                        : agent.status === "Cron"
                          ? "bg-amber-300/12 text-amber-100 ring-1 ring-amber-200/15"
                          : "bg-zinc-700/40 text-zinc-200 ring-1 ring-white/8"
                    }`}
                  >
                    {agent.status}
                  </span>
                </div>

                <label className="mt-4 block text-xs uppercase tracking-[0.25em] text-zinc-500">
                  Assigned model
                </label>
                <select
                  value={agent.model}
                  onChange={(event) => updateAgentModel(agent.id, event.target.value)}
                  className="mt-2 w-full rounded-2xl border border-white/8 bg-zinc-900 px-3 py-2.5 text-sm text-zinc-100 outline-none transition focus:border-emerald-300/40 focus:ring-2 focus:ring-emerald-400/15"
                >
                  {MODEL_OPTIONS.map((model) => (
                    <option key={model} value={model}>
                      {model}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        ))}
      </div>
    </motion.section>
  );
}
