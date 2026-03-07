"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { getPokemonSpriteUrl, useAgentOS } from "@/lib/store";

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

const laneStateTone = {
  Flowing: "border-[#2f6c40] bg-[#12261a] text-[#97eab4]",
  Queued: "border-[#8b651f] bg-[#30210e] text-[#f0d58f]",
  Idle: "border-white/10 bg-black/20 text-[#d1c4a6]",
} as const;

const agentStatusTone = {
  Idle: "border-[#80591f] bg-[#2b1d10] text-[#f4d48f]",
  Working: "border-[#2d6c40] bg-[#11271a] text-[#9ee9b8]",
  Cron: "border-[#8a661f] bg-[#31220d] text-[#f4d48f]",
} as const;

export function OperationsHud({
  selectedAgentId,
  onSelectAgent,
  className = "",
}: {
  selectedAgentId: string | null;
  onSelectAgent: (agentId: string) => void;
  className?: string;
}) {
  const {
    agents,
    chatMessages,
    conferenceAgentId,
    cronJobs,
    getAgentById,
    queue,
    sessions,
    gateway,
  } = useAgentOS();

  const selectedAgent =
    (selectedAgentId ? getAgentById(selectedAgentId) : undefined) ??
    getAgentById(conferenceAgentId) ??
    agents.find((agent) => agent.status !== "Idle") ??
    agents[0];

  const focusSession = selectedAgent
    ? sessions.find((session) => session.agentId === selectedAgent.id && session.kind === "main")
    : undefined;

  const latestConferenceMessage = [...chatMessages]
    .filter((message) => message.channel === "Conference")
    .sort((left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime())
    .at(0);

  const topQueueDepth = Math.max(...queue.map((lane) => lane.depth), 1);
  const focusCrons = selectedAgent ? cronJobs.filter((job) => job.agentId === selectedAgent.id) : [];

  return (
    <motion.aside
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut", delay: 0.12 }}
      className={`pixel-window flex h-full flex-col gap-4 p-4 ${className}`}
    >
      <div className="border-b border-[#4a3720] pb-4">
        <p className="text-xs uppercase tracking-[0.35em] text-[#d9b66d]">Ops HUD</p>
        <h2 className="mt-2 text-2xl font-semibold text-[#fff4d7]">Dispatch overview</h2>
        <p className="mt-2 text-sm text-[#cab88f]">
          Live room memo, focused operator, and queue pressure next to the stage.
        </p>
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="font-pixel text-[10px] uppercase tracking-[0.18em] text-[#f6d48b]">
            Room focus
          </p>
          <span className="font-pixel text-[9px] uppercase tracking-[0.16em] text-[#b7a581]">
            {gateway.connected ? "linked" : "fallback"}
          </span>
        </div>

        <div className="hide-scrollbar flex gap-2 overflow-x-auto pb-1">
          {agents.map((agent) => (
            <button
              key={agent.id}
              type="button"
              onClick={() => onSelectAgent(agent.id)}
              className={`flex min-w-[6.5rem] items-center gap-2 border-[2px] px-2 py-2 text-left transition ${
                agent.id === selectedAgent?.id
                  ? "border-[#d1a95d] bg-[#2b1c0f] text-[#fff0c5]"
                  : "border-[#46331c] bg-[#17110b] text-[#c5b591] hover:border-[#785a28]"
              }`}
            >
              <div className="flex h-10 w-10 items-center justify-center border border-black/20 bg-[#0d0b08]">
                <Image
                  src={getPokemonSpriteUrl(agent.pokemonId)}
                  alt={`${agent.name} sprite`}
                  width={32}
                  height={32}
                  unoptimized
                  className="pixel-art h-8 w-8 object-contain"
                />
              </div>
              <div>
                <p className="font-pixel text-[8px] uppercase tracking-[0.12em]">{agent.name}</p>
                <p className="text-[11px] text-[#978664]">{agent.status}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {selectedAgent ? (
        <section className="border-[2px] border-[#4c381f] bg-[#140f0a] p-3">
          <div className="flex items-start gap-3">
            <div className="flex h-16 w-16 items-center justify-center border-[2px] border-[#5f4520] bg-[#0d0a06]">
              <Image
                src={getPokemonSpriteUrl(selectedAgent.pokemonId)}
                alt={`${selectedAgent.name} sprite`}
                width={56}
                height={56}
                unoptimized
                className="pixel-art h-12 w-12 object-contain"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-lg font-semibold text-[#fff4d7]">{selectedAgent.name}</p>
                <span
                  className={`font-pixel border px-2 py-1 text-[8px] uppercase tracking-[0.14em] ${agentStatusTone[selectedAgent.status]}`}
                >
                  {selectedAgent.status}
                </span>
                {selectedAgent.id === conferenceAgentId ? (
                  <span className="font-pixel border border-[#7a5b20] bg-[#2c1d0f] px-2 py-1 text-[8px] uppercase tracking-[0.14em] text-[#ffe39d]">
                    Lead
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-sm text-[#cdbd97]">{selectedAgent.role}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.18em] text-[#8e7c5b]">
                {selectedAgent.model}
              </p>
            </div>
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <div className="border border-[#43311d] bg-[#1c130b] px-3 py-2">
              <p className="font-pixel text-[9px] uppercase tracking-[0.16em] text-[#8f7e5b]">
                Desk route
              </p>
              <p className="mt-2 text-sm text-[#fff4d7]">{selectedAgent.routeStop}</p>
            </div>
            <div className="border border-[#43311d] bg-[#1c130b] px-3 py-2">
              <p className="font-pixel text-[9px] uppercase tracking-[0.16em] text-[#8f7e5b]">
                Main session
              </p>
              <p className="mt-2 text-sm text-[#fff4d7]">
                {focusSession ? `${focusSession.messageCount} msgs` : "No main session"}
              </p>
            </div>
          </div>

          <div className="mt-3 border border-[#43311d] bg-[#1c130b] px-3 py-3">
            <p className="font-pixel text-[9px] uppercase tracking-[0.16em] text-[#8f7e5b]">
              Current activity
            </p>
            <p className="mt-2 text-sm leading-6 text-[#d7c79f]">{selectedAgent.activity}</p>
          </div>

          <div className="mt-3 border border-[#43311d] bg-[#1c130b] px-3 py-3">
            <p className="font-pixel text-[9px] uppercase tracking-[0.16em] text-[#8f7e5b]">
              Session preview
            </p>
            <p className="mt-2 text-sm leading-6 text-[#d7c79f]">
              {focusSession?.preview ?? "This operator is staged and waiting for the next routed instruction."}
            </p>
          </div>
        </section>
      ) : null}

      <section className="border-[2px] border-[#4c381f] bg-[#140f0a] p-3">
        <div className="flex items-center justify-between">
          <p className="font-pixel text-[10px] uppercase tracking-[0.18em] text-[#f6d48b]">
            Dispatch memo
          </p>
          <span className="font-pixel text-[8px] uppercase tracking-[0.14em] text-[#8f7e5b]">
            {latestConferenceMessage ? formatTime(latestConferenceMessage.createdAt) : "--:--"}
          </span>
        </div>
        <p className="mt-3 text-sm leading-6 text-[#d7c79f]">
          {latestConferenceMessage?.content ?? "No conference memo has been posted yet."}
        </p>
      </section>

      <section className="border-[2px] border-[#4c381f] bg-[#140f0a] p-3">
        <p className="font-pixel text-[10px] uppercase tracking-[0.18em] text-[#f6d48b]">
          Queue lanes
        </p>
        <div className="mt-4 space-y-3">
          {queue.map((lane) => (
            <div key={lane.id} className="space-y-1.5">
              <div className="flex items-center justify-between gap-3 text-sm">
                <p className="text-[#fff4d7]">{lane.label}</p>
                <span
                  className={`font-pixel border px-2 py-1 text-[8px] uppercase tracking-[0.14em] ${laneStateTone[lane.state]}`}
                >
                  {lane.state}
                </span>
              </div>
              <div className="h-3 border border-[#43311d] bg-[#1c130b] p-[2px]">
                <div
                  className="h-full bg-[linear-gradient(90deg,#f1c76b,#8be0c4)]"
                  style={{
                    width: `${Math.max(14, (lane.depth / topQueueDepth) * 100)}%`,
                  }}
                />
              </div>
              <p className="text-xs text-[#9f8f6b]">
                Depth {lane.depth} / concurrency {lane.concurrency} / {lane.note}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-[2px] border-[#4c381f] bg-[#140f0a] p-3">
        <p className="font-pixel text-[10px] uppercase tracking-[0.18em] text-[#f6d48b]">
          Scheduled work
        </p>
        <div className="mt-3 space-y-3">
          {focusCrons.length > 0 ? (
            focusCrons.map((job) => (
              <div key={job.id} className="border border-[#43311d] bg-[#1c130b] px-3 py-3">
                <p className="text-sm text-[#fff4d7]">{job.label}</p>
                <p className="mt-1 text-xs uppercase tracking-[0.16em] text-[#8f7e5b]">
                  {job.schedule} / next {job.nextRun}
                </p>
                <p className="mt-2 text-sm leading-6 text-[#d7c79f]">{job.detail}</p>
              </div>
            ))
          ) : (
            <p className="text-sm leading-6 text-[#d7c79f]">
              The selected operator is not tied to a visible cron job right now.
            </p>
          )}
        </div>
      </section>
    </motion.aside>
  );
}
