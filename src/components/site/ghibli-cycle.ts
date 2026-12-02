import { GHIBLI_SEASONS, type GhibliSeason } from "./ghibli-seasons";

/** How long each season stays on screen once the showcase is running. */
const DWELL_MS = 3200;

export type GhibliCycleSnapshot = {
  cycling: boolean;
  season: GhibliSeason | null;
};

const IDLE: GhibliCycleSnapshot = { cycling: false, season: null };

let cycling = false;
let index = 0;
let timer: number | undefined;
let snapshot: GhibliCycleSnapshot = IDLE;
const listeners = new Set<() => void>();

function publish() {
  snapshot = cycling
    ? { cycling: true, season: GHIBLI_SEASONS[index] ?? null }
    : IDLE;
  listeners.forEach((listener) => listener());
}

export function subscribeGhibliCycle(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getGhibliCycleSnapshot() {
  return snapshot;
}

export function getGhibliCycleServerSnapshot() {
  return IDLE;
}

function advance() {
  index = (index + 1) % GHIBLI_SEASONS.length;
  publish();
}

/** Start the shared season showcase, or stop it if it is already running. */
export function toggleGhibliCycle() {
  if (timer !== undefined) {
    window.clearInterval(timer);
    timer = undefined;
  }
  if (cycling) {
    cycling = false;
    publish();
    return;
  }
  cycling = true;
  index = 0;
  publish();
  timer = window.setInterval(advance, DWELL_MS);
}
