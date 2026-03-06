import { NextResponse } from "next/server";
import { updateMockAgentModel } from "@/lib/agent-os/mock-server";
import { getDashboardSnapshot, updateAgentModel } from "@/lib/agent-os/openclaw";

type ModelRequest = {
  agentId?: string;
  model?: string;
};

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as ModelRequest | null;
  const agentId = body?.agentId?.trim();
  const model = body?.model?.trim();

  if (!agentId || !model) {
    return NextResponse.json(
      { error: "Agent id and model are required." },
      { status: 400 },
    );
  }

  const dashboard = await getDashboardSnapshot();

  if (dashboard.gateway.mode === "live" && dashboard.gateway.connected) {
    try {
      const result = await updateAgentModel(agentId, model);

      return NextResponse.json(result, {
        headers: {
          "Cache-Control": "no-store",
        },
      });
    } catch (error) {
      return NextResponse.json(
        {
          ok: false,
          error: error instanceof Error ? error.message : "Live model update failed.",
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
      snapshot: updateMockAgentModel(agentId, model),
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
