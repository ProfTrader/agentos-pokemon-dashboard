"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { getPokemonSpriteUrl, useAgentOS } from "@/lib/store";

export function CronJobsPanel({ className = "" }: { className?: string }) {
  const { cronJobs, getAgentById } = useAgentOS();

  return (
    <motion.section
      id="scheduling"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut", delay: 0.12 }}
      className={`panel-shell scroll-mt-28 rounded-[32px] p-5 ${className}`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-zinc-500">Cron Jobs</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Scheduled automation</h2>
        </div>
        <p className="text-sm text-zinc-400">{cronJobs.length} active jobs in view</p>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="min-w-full text-left text-sm text-zinc-300">
          <thead className="text-xs uppercase tracking-[0.24em] text-zinc-500">
            <tr className="border-b border-white/8">
              <th className="px-3 py-3 font-medium">Job</th>
              <th className="px-3 py-3 font-medium">Agent</th>
              <th className="px-3 py-3 font-medium">Schedule</th>
              <th className="px-3 py-3 font-medium">Next Run</th>
              <th className="px-3 py-3 font-medium">Detail</th>
            </tr>
          </thead>
          <tbody>
            {cronJobs.map((job) => {
              const assignedAgent = getAgentById(job.agentId);

              return (
                <tr key={job.id} className="border-b border-white/6 align-top last:border-b-0">
                  <td className="px-3 py-4">
                    <p className="font-medium text-white">{job.label}</p>
                    <p className="mt-1 text-xs text-zinc-500">{job.id}</p>
                  </td>
                  <td className="px-3 py-4">
                    {assignedAgent ? (
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-zinc-900/80 ring-1 ring-white/6">
                          <Image
                            src={getPokemonSpriteUrl(assignedAgent.pokemonId)}
                            alt={`${assignedAgent.name} sprite`}
                            width={32}
                            height={32}
                            unoptimized
                            className="pixel-art h-8 w-8 object-contain"
                          />
                        </div>
                        <div>
                          <p className="font-medium text-white">{assignedAgent.name}</p>
                          <p className="text-xs text-zinc-500">{assignedAgent.role}</p>
                        </div>
                      </div>
                    ) : (
                      <span className="text-zinc-500">Unassigned</span>
                    )}
                  </td>
                  <td className="px-3 py-4 font-medium text-zinc-100">{job.schedule}</td>
                  <td className="px-3 py-4 text-zinc-300">{job.nextRun}</td>
                  <td className="px-3 py-4 text-zinc-400">
                    <p className="max-w-[28rem] leading-6">{job.detail}</p>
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
