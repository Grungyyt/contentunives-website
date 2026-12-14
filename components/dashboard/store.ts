"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

export type ProjectStatus = "idea" | "active" | "done";

export type Todo = { id: string; text: string; done: boolean };
export type Project = { id: string; name: string; status: ProjectStatus };
export type AbTest = {
  id: string;
  name: string;
  variantA: string;
  variantB: string;
  winner: "pending" | "a" | "b";
};
export type Publication = { id: string; date: string; title: string };
export type IdeaStatus = "idea" | "kept" | "published";
export type Idea = {
  id: string;
  title: string;
  concept: string;
  score: number;
  status: IdeaStatus;
};

export type DashboardData = {
  stats: { videos: number; views: number; subscribers: number };
  todos: Todo[];
  projects: Project[];
  abTests: AbTest[];
  publications: Publication[];
  ideas: Idea[];
};

export const IDEA_LABELS: Record<IdeaStatus, string> = {
  idea: "À explorer",
  kept: "Retenue",
  published: "Publiée",
};

const STORAGE_PREFIX = "contentunivers.dashboard.v1";

export const PROJECT_LABELS: Record<ProjectStatus, string> = {
  idea: "Idée",
  active: "En cours",
  done: "Terminé",
};

export const EMPTY: DashboardData = {
  stats: { videos: 0, views: 0, subscribers: 0 },
  todos: [],
  projects: [],
  abTests: [],
  publications: [],
  ideas: [],
};

/** Store en mémoire, avec localStorage en copie (si le navigateur l'autorise). */
const memory = new Map<string, string | null>();
const listeners = new Map<string, Set<() => void>>();

function readStore(key: string): string | null {
  if (!memory.has(key)) {
    let value: string | null = null;
    try {
      value = window.localStorage.getItem(key);
    } catch {
      value = null;
    }
    memory.set(key, value);
  }
  return memory.get(key) ?? null;
}

function writeStore(key: string, raw: string) {
  memory.set(key, raw);
  try {
    window.localStorage.setItem(key, raw);
  } catch {
    // Stockage bloqué (iframe, navigation privée) : on garde la mémoire.
  }
  listeners.get(key)?.forEach((listener) => listener());
}

function subscribeStore(key: string, onChange: () => void) {
  let set = listeners.get(key);
  if (!set) {
    set = new Set();
    listeners.set(key, set);
  }
  set.add(onChange);
  const onStorage = (event: StorageEvent) => {
    if (event.key === key) {
      memory.set(key, event.newValue);
      onChange();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    set?.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function parse(raw: string | null): DashboardData {
  if (!raw) return EMPTY;
  try {
    const parsed = JSON.parse(raw) as Partial<DashboardData>;
    return {
      stats: { ...EMPTY.stats, ...parsed.stats },
      todos: Array.isArray(parsed.todos) ? parsed.todos : [],
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      abTests: Array.isArray(parsed.abTests) ? parsed.abTests : [],
      publications: Array.isArray(parsed.publications) ? parsed.publications : [],
      ideas: Array.isArray(parsed.ideas) ? parsed.ideas : [],
    };
  } catch {
    return EMPTY;
  }
}

/** Données de l'utilisateur, stockées dans ce navigateur uniquement. */
export function useDashboard(userId: string) {
  const storageKey = `${STORAGE_PREFIX}:${userId}`;

  const subscribe = useCallback(
    (onChange: () => void) => subscribeStore(storageKey, onChange),
    [storageKey],
  );
  const getSnapshot = useCallback(() => readStore(storageKey), [storageKey]);
  const raw = useSyncExternalStore(subscribe, getSnapshot, () => null);
  const data = useMemo(() => parse(raw), [raw]);

  const update = useCallback(
    (changes: Partial<DashboardData>) => {
      writeStore(storageKey, JSON.stringify({ ...data, ...changes }));
    },
    [data, storageKey],
  );

  return { data, update };
}
