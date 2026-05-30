import type { Track } from "./types";

/**
 * Fisher-Yates shuffle — returns a new array, never mutates the input.
 */
export function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Shuffle an array while guaranteeing `pinnedItem` ends up at index 0.
 * Used when shuffle is toggled mid-playback so the current track stays first.
 */
export function shuffleWithPin<T>(arr: T[], pinnedItem: T): T[] {
  const rest = arr.filter((x) => x !== pinnedItem);
  return [pinnedItem, ...shuffleArray(rest)];
}

/**
 * Format seconds into m:ss (e.g. 183 → "3:03").
 */
export function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/**
 * Clamp a number between min and max (inclusive).
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Find a track's index inside an ordered list by its id.
 */
export function findTrackIndex(order: Track[], trackId: string): number {
  return order.findIndex((t) => t.id === trackId);
}

/**
 * Move an element in an array from `from` to `to`, returning a new array.
 */
export function reorder<T>(arr: T[], from: number, to: number): T[] {
  const copy = [...arr];
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}