// lib/storage.ts
import {
  GenerationRecord,
  HookResult,
} from "./types";
import {
  HISTORY_STORAGE_KEY,
  FAVORITES_STORAGE_KEY,
  MAX_HISTORY_ITEMS,
} from "./constants";

export function getHistory(): GenerationRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as GenerationRecord[];
  } catch {
    return [];
  }
}

export function saveGeneration(record: GenerationRecord): void {
  if (typeof window === "undefined") return;
  try {
    const history = getHistory();
    history.unshift(record);
    if (history.length > MAX_HISTORY_ITEMS) {
      history.splice(MAX_HISTORY_ITEMS);
    }
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
  } catch {
    // localStorage full or unavailable — silently ignore
  }
}

export function getFavorites(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as string[];
  } catch {
    return [];
  }
}

export function toggleFavorite(hookId: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    const favorites = getFavorites();
    const index = favorites.indexOf(hookId);
    if (index >= 0) {
      favorites.splice(index, 1);
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
      return false; // now unfavorited
    } else {
      favorites.push(hookId);
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
      return true; // now favorited
    }
  } catch {
    return false;
  }
}

export function isFavorited(hookId: string): boolean {
  return getFavorites().includes(hookId);
}

export function injectFavorites(hooks: HookResult[]): HookResult[] {
  const favSet = new Set(getFavorites());
  return hooks.map((h) => ({ ...h, isFavorited: favSet.has(h.id) }));
}
