import { NextResponse } from "next/server";
import { sendMockMessage } from "@/lib/agent-os/mock-server";
import { sendLiveMessage } from "@/lib/agent-os/openclaw";
import { getDashboardSnapshot } from "@/lib/agent-os/openclaw";
import type { ChatTab } from "@/lib/agent-os/types";

type MessageRequest = {
  channel?: ChatTab;
  content?: string;
  agentId?: string;
};

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as MessageRequest | null;
  const channel = body?.channel;
  const content = body?.content?.trim();

  if (!channel || !content) {
    return NextResponse.json(
      { error: "Channel and content are required." },
      { status: 400 },
    );
  }

  const dashboard = await getDashboardSnapshot();

  if (dashboard.gateway.mode === "live" && dashboard.gateway.connected) {
    try {
      const result = await sendLiveMessage({
        channel,
        content,
        agentId: body?.agentId,
      });

      return NextResponse.json(result, {
        headers: {
          "Cache-Control": "no-store",
        },
      });
    } catch (error) {
      return NextResponse.json(
        {
          ok: false,
          error: error instanceof Error ? error.message : "Live message send failed.",
        },
        { status: 502 },
      );
    }
  }

  if (dashboard.gateway.mode === "live" && !dashboard.gateway.connected) {
    return NextResponse.json(
      {
        ok: false,
        error: dashboard.gateway.error ?? "OpenClaw Gateway is currently unavailable.",
      },
      { status: 502 },
    );
  }

  return NextResponse.json(
    {
      ok: true,
      error: null,
      snapshot: sendMockMessage({
        channel,
        content,
        agentId: body?.agentId,
      }),
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
