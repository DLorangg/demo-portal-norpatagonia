export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function hashStringWithSeed(input: string, seed: number): number {
  let hash = (2166136261 ^ seed) >>> 0;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b) >>> 0;
  hash ^= hash >>> 13;
  hash = Math.imul(hash, 0xc2b2ae35) >>> 0;
  hash ^= hash >>> 16;
  return hash >>> 0;
}

const SEED_KEY_PREFIX = "portal_pas_seed_";
const SERVER_SEED = 104729;
const seedCache = new Map<string, number>();
const seedListeners = new Map<string, Set<() => void>>();

export function getServerSeedSnapshot(): number {
  return SERVER_SEED;
}

export function getOrCreateSessionSeed(orgSlug: string): number {
  if (typeof window === "undefined") {
    return SERVER_SEED;
  }
  const cached = seedCache.get(orgSlug);
  if (cached !== undefined) {
    return cached;
  }
  const key = `${SEED_KEY_PREFIX}${orgSlug}`;
  try {
    const existing = window.sessionStorage.getItem(key);
    if (existing !== null) {
      const parsed = Number.parseInt(existing, 10);
      if (!Number.isNaN(parsed)) {
        seedCache.set(orgSlug, parsed);
        return parsed;
      }
    }
    const freshSeed = Math.floor(Math.random() * 900000000) + 100000;
    window.sessionStorage.setItem(key, String(freshSeed));
    seedCache.set(orgSlug, freshSeed);
    return freshSeed;
  } catch {
    seedCache.set(orgSlug, SERVER_SEED);
    return SERVER_SEED;
  }
}

export function subscribeSessionSeed(
  orgSlug: string,
  listener: () => void
): () => void {
  let set = seedListeners.get(orgSlug);
  if (!set) {
    set = new Set();
    seedListeners.set(orgSlug, set);
  }
  set.add(listener);
  return () => {
    set?.delete(listener);
  };
}

export function regenerateSessionSeed(
  orgSlug: string,
  previousSeed?: number
): number {
  if (typeof window === "undefined") {
    return SERVER_SEED;
  }
  const key = `${SEED_KEY_PREFIX}${orgSlug}`;
  let nextSeed = Math.floor(Math.random() * 900000000) + 100000;
  if (previousSeed !== undefined && nextSeed === previousSeed) {
    nextSeed += 17;
  }
  seedCache.set(orgSlug, nextSeed);
  try {
    window.sessionStorage.setItem(key, String(nextSeed));
  } catch {
    // Ignore sessionStorage restrictions in hardened contexts
  }
  const set = seedListeners.get(orgSlug);
  if (set) {
    for (const listener of set) {
      listener();
    }
  }
  return nextSeed;
}

export function sortEquitably<T extends { id: string }>(
  items: T[],
  seed: number
): T[] {
  return [...items].sort((a, b) => {
    const scoreA = hashStringWithSeed(a.id, seed);
    const scoreB = hashStringWithSeed(b.id, seed);
    if (scoreA !== scoreB) {
      return scoreA - scoreB;
    }
    return a.id.localeCompare(b.id);
  });
}
