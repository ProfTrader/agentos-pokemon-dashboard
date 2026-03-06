"use client";

import { DashboardHeader } from "@/components/agent-os/dashboard-header";
import { TopNavigation } from "@/components/agent-os/top-navigation";
import { useAgentOS } from "@/lib/store";

export function AgentOSAppShell({ children }: { children: React.ReactNode }) {
  const { error } = useAgentOS();

  return (
    <div className="relative min-h-screen overflow-hidden bg-zinc-950">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[-14rem] top-[-12rem] h-[28rem] w-[28rem] rounded-full bg-amber-500/10 blur-3xl" />
        <div className="absolute right-[-10rem] top-[4rem] h-[24rem] w-[24rem] rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute bottom-[-10rem] left-1/2 h-[30rem] w-[30rem] -translate-x-1/2 rounded-full bg-indigo-500/10 blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-screen w-full max-w-[1840px] flex-col gap-4 p-4 sm:p-6 lg:p-8">
        <DashboardHeader />

        <div className="panel-shell sticky top-4 z-20 rounded-[28px] px-4 py-4 sm:px-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.32em] text-zinc-500">Navigation</p>
              <p className="mt-1 text-sm text-zinc-400">
                Choose a workspace instead of scanning one long page.
              </p>
            </div>
            <TopNavigation />
          </div>
        </div>

        {error ? (
          <div className="rounded-[28px] border border-amber-400/20 bg-amber-300/8 px-5 py-4 text-sm text-amber-100">
            {error}
          </div>
        ) : null}

        <main>{children}</main>
      </div>
    </div>
  );
}
