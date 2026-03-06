"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import type { ChatTab } from "@/lib/store";
import { getPokemonSpriteUrl, useAgentOS } from "@/lib/store";

const tabs: ChatTab[] = ["Conference", "Direct", "Cron Logs"];

export function ChatPanel({ className = "" }: { className?: string }) {
  const { agents, chatMessages, sendMessage, getAgentById, gateway, error } = useAgentOS();
  const [activeTab, setActiveTab] = useState<ChatTab>("Conference");
  const [selectedDirectAgent, setSelectedDirectAgent] = useState<string>(agents[0]?.id ?? "");
  const [draft, setDraft] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!selectedDirectAgent && agents[0]) {
      setSelectedDirectAgent(agents[0].id);
    }
  }, [agents, selectedDirectAgent]);

  const visibleMessages = useMemo(() => {
    if (activeTab === "Direct") {
      return chatMessages.filter(
        (message) => message.channel === "Direct" && message.agentId === selectedDirectAgent,
      );
    }

    return chatMessages.filter((message) => message.channel === activeTab);
  }, [activeTab, chatMessages, selectedDirectAgent]);

  const submitLabel =
    activeTab === "Conference" ? "Broadcast" : activeTab === "Direct" ? "Dispatch" : "Read only";

  return (
    <motion.section
      id="communications"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: "easeOut", delay: 0.14 }}
      className={`panel-shell flex min-h-[28rem] flex-col rounded-[32px] p-5 ${className}`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-zinc-500">Communications</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Chat interface</h2>
          <p className="mt-2 text-sm text-zinc-400">
            {gateway.mode === "live"
              ? "Polling Gateway sessions and responses."
              : "Running against the local mock command room."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`rounded-full px-4 py-2 text-sm transition ${
                activeTab === tab
                  ? "bg-emerald-400 text-zinc-950"
                  : "border border-white/8 bg-white/5 text-zinc-300 hover:bg-white/10"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {activeTab === "Direct" ? (
        <div className="hide-scrollbar mt-5 flex gap-3 overflow-x-auto pb-2">
          {agents.map((agent) => (
            <button
              key={agent.id}
              type="button"
              onClick={() => setSelectedDirectAgent(agent.id)}
              className={`flex min-w-[9rem] items-center gap-3 rounded-[24px] border px-3 py-3 text-left transition ${
                selectedDirectAgent === agent.id
                  ? "border-emerald-300/40 bg-emerald-300/10"
                  : "border-white/8 bg-black/20 hover:bg-white/6"
              }`}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-900/80 ring-1 ring-white/6">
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
                <p className="text-sm text-zinc-400">{agent.role}</p>
              </div>
            </button>
          ))}
        </div>
      ) : null}

      {error ? (
        <div className="mt-4 rounded-[24px] border border-amber-400/20 bg-amber-300/8 px-4 py-3 text-sm text-amber-100">
          {error}
        </div>
      ) : null}

      <div className="mt-5 flex-1 rounded-[28px] border border-white/8 bg-black/20 p-4">
        <div className="hide-scrollbar flex h-full flex-col gap-3 overflow-y-auto pr-1">
          {visibleMessages.map((message) => {
            const isUser = message.author === "You";
            const authorAgent = message.agentId ? getAgentById(message.agentId) : undefined;

            return (
              <div
                key={message.id}
                className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}
              >
                {!isUser && authorAgent ? (
                  <div className="mt-1 flex h-10 w-10 items-center justify-center rounded-2xl bg-zinc-900/80 ring-1 ring-white/6">
                    <Image
                      src={getPokemonSpriteUrl(authorAgent.pokemonId)}
                      alt={`${authorAgent.name} sprite`}
                      width={32}
                      height={32}
                      unoptimized
                      className="pixel-art h-8 w-8 object-contain"
                    />
                  </div>
                ) : null}

                <div
                  className={`max-w-[42rem] rounded-[24px] px-4 py-3 ${
                    isUser
                      ? "bg-emerald-400 text-zinc-950"
                      : "border border-white/8 bg-zinc-900/80 text-zinc-100"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <p className={`text-sm font-semibold ${isUser ? "text-zinc-950" : "text-white"}`}>
                      {message.author}
                    </p>
                    {mounted ? (
                      <span
                        className={`text-xs ${
                          isUser ? "text-zinc-800/80" : "text-zinc-500"
                        }`}
                      >
                        {new Date(message.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    ) : null}
                  </div>
                  <p className={`mt-1.5 text-sm leading-6 ${isUser ? "text-zinc-950" : "text-zinc-300"}`}>
                    {message.content}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <form
        className="mt-4 flex flex-col gap-3 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();

          if (activeTab === "Cron Logs") {
            return;
          }

          void sendMessage({
            channel: activeTab,
            content: draft,
            agentId: activeTab === "Direct" ? selectedDirectAgent : undefined,
          });
          setDraft("");
        }}
      >
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          disabled={activeTab === "Cron Logs"}
          placeholder={
            activeTab === "Conference"
              ? "Broadcast to the whole room..."
              : activeTab === "Direct"
                ? "Send a direct instruction..."
                : "Cron logs stream is read-only."
          }
          className="flex-1 rounded-[22px] border border-white/8 bg-zinc-900 px-4 py-3 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-500 focus:border-emerald-300/40 focus:ring-2 focus:ring-emerald-400/15 disabled:cursor-not-allowed disabled:opacity-60"
        />

        <button
          type="submit"
          disabled={activeTab === "Cron Logs"}
          className="rounded-[22px] bg-emerald-400 px-5 py-3 text-sm font-medium text-zinc-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500"
        >
          {submitLabel}
        </button>
      </form>
    </motion.section>
  );
}
