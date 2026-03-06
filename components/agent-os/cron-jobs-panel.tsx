"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { getPokemonSpriteUrl, useAgentOS } from "@/lib/store";

export function CronJobsPanel({ className = "" }: { className?: string }) {
  const { cronJobs, getAgentById } = useAgentOS();

  return (
    <motion.section
      initial={{ opacity: 0, x: 18 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, ease: "easeOut", delay: 0.12 }}
      className={`panel-shell rounded-[32px] p-5 ${className}`}
    >
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-zinc-500">Cron Jobs</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Scheduled flows</h2>
        </div>
        <p className="text-sm text-zinc-400">{cronJobs.length} active jobs</p>
      </div>

      <div className="mt-5 space-y-3">
        {cronJobs.map((job) => {
          const assignedAgent = getAgentById(job.agentId);

          return (
            <div
              key={job.id}
              className="rounded-[26px] border border-white/8 bg-black/20 p-4"
            >
              <div className="flex items-center gap-3">
                {assignedAgent ? (
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-900/80 ring-1 ring-white/6">
                    <Image
                      src={getPokemonSpriteUrl(assignedAgent.pokemonId)}
                      alt={`${assignedAgent.name} sprite`}
                      width={42}
                      height={42}
                      unoptimized
                      className="pixel-art h-9 w-9 object-contain"
                    />
                  </div>
                ) : null}

                <div className="min-w-0 flex-1">
                  <p className="font-medium text-white">{job.label}</p>
                  <p className="mt-1 text-sm text-zinc-400">{job.detail}</p>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/8 bg-zinc-900/70 px-3 py-2">
                  <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">Schedule</p>
                  <p className="mt-1 font-medium text-zinc-100">{job.schedule}</p>
                </div>
                <div className="rounded-2xl border border-white/8 bg-zinc-900/70 px-3 py-2">
                  <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">Next run</p>
                  <p className="mt-1 font-medium text-zinc-100">{job.nextRun}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </motion.section>
  );
}
