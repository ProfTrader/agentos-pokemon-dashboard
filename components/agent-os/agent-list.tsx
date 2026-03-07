"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { MODEL_OPTIONS, getPokemonSpriteUrl, useAgentOS } from "@/lib/store";

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function AgentList({ className = "" }: { className?: string }) {
  const { agents, sessions, updateAgentModel, gateway } = useAgentOS();

  return (
    <motion.section
      id="agents"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut", delay: 0.08 }}
      className={`panel-shell scroll-mt-28 rounded-[32px] p-5 ${className}`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-zinc-500">Agent Roster</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Operators on board</h2>
        </div>
        <p className="text-sm text-zinc-400">
          Table view for human review, routing, and live model context
        </p>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="min-w-full text-left text-sm text-zinc-300">
          <thead className="text-xs uppercase tracking-[0.24em] text-zinc-500">
            <tr className="border-b border-white/8">
              <th className="px-3 py-3 font-medium">Agent</th>
              <th className="px-3 py-3 font-medium">Role</th>
              <th className="px-3 py-3 font-medium">Status</th>
              <th className="px-3 py-3 font-medium">Desk Route</th>
              <th className="px-3 py-3 font-medium">Main Session</th>
              <th className="px-3 py-3 font-medium">Model</th>
              <th className="px-3 py-3 font-medium">Last Active</th>
            </tr>
          </thead>
          <tbody>
            {agents.map((agent) => {
              const mainSession = sessions.find(
                (session) => session.agentId === agent.id && session.kind === "main",
              );

              return (
                <tr key={agent.id} className="border-b border-white/6 align-top last:border-b-0">
                  <td className="px-3 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-zinc-900/80 ring-1 ring-white/6">
                        <Image
                          src={getPokemonSpriteUrl(agent.pokemonId)}
                          alt={`${agent.name} sprite`}
                          width={40}
                          height={40}
                          unoptimized
                          className="pixel-art h-9 w-9 object-contain"
                        />
                      </div>
                      <div>
                        <p className="font-medium text-white">{agent.name}</p>
                        <p className="text-xs text-zinc-500">{agent.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-4 text-zinc-300">{agent.role}</td>
                  <td className="px-3 py-4">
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
                  </td>
                  <td className="px-3 py-4">
                    <div>
                      <p className="font-medium text-white">{agent.desk}</p>
                      <p className="text-xs text-zinc-500">
                        {agent.routeStop !== agent.desk ? `${agent.routeStop} / ` : ""}
                        {agent.activity}
                      </p>
                    </div>
                  </td>
                  <td className="px-3 py-4">
                    {mainSession ? (
                      <div>
                        <p className="font-medium text-white">{mainSession.key}</p>
                        <p className="text-xs text-zinc-500">
                          {mainSession.messageCount} messages / {mainSession.queueMode}
                        </p>
                      </div>
                    ) : (
                      <span className="text-zinc-500">No main session</span>
                    )}
                  </td>
                  <td className="px-3 py-4">
                    <select
                      value={agent.model}
                      onChange={(event) => {
                        void updateAgentModel(agent.id, event.target.value);
                      }}
                      className="w-full min-w-[10rem] rounded-2xl border border-white/8 bg-zinc-900 px-3 py-2.5 text-sm text-zinc-100 outline-none transition focus:border-emerald-300/40 focus:ring-2 focus:ring-emerald-400/15"
                    >
                      {Array.from(new Set([agent.model, ...MODEL_OPTIONS])).map((model) => (
                        <option key={model} value={model}>
                          {model}
                        </option>
                      ))}
                    </select>
                    <p className="mt-2 text-xs text-zinc-500">
                      {gateway.mode === "live"
                        ? "Live snapshots are readable now; model mutation depends on Gateway support."
                        : "Mock mode persists model changes inside this room."}
                    </p>
                  </td>
                  <td className="px-3 py-4 text-zinc-400">
                    {mainSession ? formatTime(mainSession.updatedAt) : "Waiting"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </motion.section>
  );
}
