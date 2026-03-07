import type { AgentRecord } from "@/lib/agent-os/types";

export const MODEL_OPTIONS = [
  "GPT-5",
  "GPT-4.1",
  "o4-mini",
  "Claude Sonnet 4",
  "Gemini 2.0 Flash",
] as const;

const POKEMON_POOL = [
  "pikachu",
  "charizard",
  "blastoise",
  "venusaur",
  "mewtwo",
  "gengar",
  "dragonite",
  "alakazam",
  "lapras",
  "snorlax",
] as const;

const ROLE_POOL = [
  "Lead Strategist",
  "Execution Pilot",
  "Risk Sentinel",
  "Research Ops",
  "Model Auditor",
  "Memory Curator",
  "Cron Supervisor",
  "Signal Router",
  "Policy Guard",
  "Archive Keeper",
] as const;

export const MOCK_AGENT_FIXTURES: Array<Pick<AgentRecord, "id" | "status" | "model">> = [
  { id: "alpha", status: "Working", model: "GPT-5" },
  { id: "beta", status: "Cron", model: "Claude Sonnet 4" },
  { id: "gamma", status: "Working", model: "GPT-4.1" },
  { id: "delta", status: "Idle", model: "Gemini 2.0 Flash" },
  { id: "epsilon", status: "Working", model: "GPT-5" },
  { id: "zeta", status: "Idle", model: "o4-mini" },
] as const;

function titleCase(value: string) {
  return value
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function stableIndex(seed: string, modulo: number) {
  return Array.from(seed).reduce((total, char) => total + char.charCodeAt(0), 0) % modulo;
}

export function getPokemonSpriteUrl(pokemonId: string) {
  return `https://img.pokemondb.net/sprites/heartgold-soulsilver/normal/${pokemonId}.png`;
}

export function buildAgentPresentations(agentIds: string[]) {
  const usedSpriteIndexes = new Set<number>();

  return agentIds.map((agentId, index) => {
    let spriteIndex = stableIndex(agentId, POKEMON_POOL.length);

    while (usedSpriteIndexes.has(spriteIndex) && usedSpriteIndexes.size < POKEMON_POOL.length) {
      spriteIndex = (spriteIndex + 1) % POKEMON_POOL.length;
    }

    usedSpriteIndexes.add(spriteIndex);

    return {
      id: agentId,
      name: titleCase(agentId),
      pokemonId: POKEMON_POOL[spriteIndex],
      role: ROLE_POOL[index % ROLE_POOL.length],
    };
  });
}

export function buildAgentPresentation(agentId: string, index = 0) {
  const pokemonId =
    POKEMON_POOL[(stableIndex(agentId, POKEMON_POOL.length) + index) % POKEMON_POOL.length];
  const role = ROLE_POOL[index % ROLE_POOL.length];

  return {
    id: agentId,
    name: titleCase(agentId),
    pokemonId,
    role,
  };
}
