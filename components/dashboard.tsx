"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";

type ProjectStatus = "idea" | "active" | "done";

type Todo = { id: string; text: string; done: boolean };
type Project = { id: string; name: string; status: ProjectStatus };
type AbTest = {
  id: string;
  name: string;
  variantA: string;
  variantB: string;
  winner: "pending" | "a" | "b";
};
type Publication = { id: string; date: string; title: string };

type DashboardData = {
  stats: { videos: number; views: number; subscribers: number };
  todos: Todo[];
  projects: Project[];
  abTests: AbTest[];
  publications: Publication[];
};

const STORAGE_PREFIX = "contentunivers.dashboard.v1";
const PROJECT_LABELS: Record<ProjectStatus, string> = {
  idea: "Idée",
  active: "En cours",
  done: "Terminé",
};
const EMPTY: DashboardData = {
  stats: { videos: 0, views: 0, subscribers: 0 },
  todos: [],
  projects: [],
  abTests: [],
  publications: [],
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

function uid() {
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
    };
  } catch {
    return EMPTY;
  }
}

function formatDate(date: string) {
  if (!date) return "Date à définir";
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return "Date à définir";
  return parsed.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

const cardClass = "rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm";
const inputClass =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#C15F3C] focus:outline-none";
const smallButtonClass =
  "h-9 shrink-0 rounded-lg bg-[#C15F3C] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#a94f30]";

export function Dashboard({ userId }: { userId: string }) {
  const storageKey = `${STORAGE_PREFIX}:${userId}`;
  const [todoText, setTodoText] = useState("");
  const [projectName, setProjectName] = useState("");
  const [testName, setTestName] = useState("");
  const [pubTitle, setPubTitle] = useState("");
  const [pubDate, setPubDate] = useState("");

  // Le tableau de bord est stocké dans ce navigateur.
  const subscribe = useCallback(
    (onChange: () => void) => subscribeStore(storageKey, onChange),
    [storageKey],
  );

  const getSnapshot = useCallback(() => readStore(storageKey), [storageKey]);

  const raw = useSyncExternalStore(subscribe, getSnapshot, () => null);
  const data = useMemo(() => parse(raw), [raw]);

  const commit = useCallback(
    (next: DashboardData) => writeStore(storageKey, JSON.stringify(next)),
    [storageKey],
  );

  function update(changes: Partial<DashboardData>) {
    commit({ ...data, ...changes });
  }

  const doneTodos = data.todos.filter((todo) => todo.done).length;
  const upcoming = [...data.publications].sort((a, b) =>
    a.date.localeCompare(b.date),
  );
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="flex flex-col gap-6">
      <section id="chiffres" className="grid scroll-mt-6 gap-4 sm:grid-cols-3">
        {(
          [
            { key: "videos", label: "Vidéos" },
            { key: "views", label: "Vues au total" },
            { key: "subscribers", label: "Abonnés" },
          ] as const
        ).map(({ key, label }) => (
          <div key={key} className={cardClass}>
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
              {label}
            </p>
            <input
              type="number"
              min={0}
              aria-label={label}
              value={data.stats[key]}
              onChange={(event) =>
                update({
                  stats: {
                    ...data.stats,
                    [key]: Math.max(0, Number(event.target.value) || 0),
                  },
                })
              }
              className="mt-2 w-full bg-transparent text-3xl font-semibold tracking-tight text-zinc-900 focus:outline-none"
            />
          </div>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section id="todos" className={`${cardClass} scroll-mt-6`}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-zinc-900">To do list</h2>
            <span className="text-xs text-zinc-500">
              {doneTodos}/{data.todos.length}
            </span>
          </div>

          <form
            className="flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              const text = todoText.trim();
              if (!text) return;
              update({ todos: [...data.todos, { id: uid(), text, done: false }] });
              setTodoText("");
            }}
          >
            <input
              value={todoText}
              onChange={(event) => setTodoText(event.target.value)}
              placeholder="Nouvelle tâche"
              aria-label="Nouvelle tâche"
              className={inputClass}
            />
            <button type="submit" className={smallButtonClass}>
              Ajouter
            </button>
          </form>

          <ul className="mt-4 flex flex-col gap-2">
            {data.todos.length === 0 && (
              <li className="text-sm text-zinc-500">Aucune tâche pour le moment.</li>
            )}
            {data.todos.map((todo) => (
              <li key={todo.id} className="flex items-center gap-3">
                <input
                  id={`todo-${todo.id}`}
                  type="checkbox"
                  checked={todo.done}
                  onChange={() =>
                    update({
                      todos: data.todos.map((item) =>
                        item.id === todo.id ? { ...item, done: !item.done } : item,
                      ),
                    })
                  }
                  className="h-4 w-4 accent-[#C15F3C]"
                />
                <label
                  htmlFor={`todo-${todo.id}`}
                  className={`flex-1 text-sm ${
                    todo.done ? "text-zinc-400 line-through" : "text-zinc-800"
                  }`}
                >
                  {todo.text}
                </label>
                <button
                  type="button"
                  aria-label={`Supprimer ${todo.text}`}
                  onClick={() =>
                    update({ todos: data.todos.filter((item) => item.id !== todo.id) })
                  }
                  className="text-xs text-zinc-400 hover:text-red-600"
                >
                  Supprimer
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section id="projets" className={`${cardClass} scroll-mt-6`}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-zinc-900">Projets</h2>
            <span className="text-xs text-zinc-500">{data.projects.length}</span>
          </div>

          <form
            className="flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              const name = projectName.trim();
              if (!name) return;
              update({
                projects: [...data.projects, { id: uid(), name, status: "idea" }],
              });
              setProjectName("");
            }}
          >
            <input
              value={projectName}
              onChange={(event) => setProjectName(event.target.value)}
              placeholder="Nom du projet"
              aria-label="Nom du projet"
              className={inputClass}
            />
            <button type="submit" className={smallButtonClass}>
              Ajouter
            </button>
          </form>

          <ul className="mt-4 flex flex-col gap-2">
            {data.projects.length === 0 && (
              <li className="text-sm text-zinc-500">Aucun projet pour le moment.</li>
            )}
            {data.projects.map((project) => (
              <li key={project.id} className="flex items-center gap-3">
                <span className="flex-1 truncate text-sm text-zinc-800">
                  {project.name}
                </span>
                <select
                  aria-label={`Statut de ${project.name}`}
                  value={project.status}
                  onChange={(event) =>
                    update({
                      projects: data.projects.map((item) =>
                        item.id === project.id
                          ? { ...item, status: event.target.value as ProjectStatus }
                          : item,
                      ),
                    })
                  }
                  className="h-9 rounded-lg border border-zinc-300 bg-white px-2 text-xs text-zinc-800 focus:border-[#C15F3C] focus:outline-none"
                >
                  {Object.entries(PROJECT_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  aria-label={`Supprimer ${project.name}`}
                  onClick={() =>
                    update({
                      projects: data.projects.filter((item) => item.id !== project.id),
                    })
                  }
                  className="text-xs text-zinc-400 hover:text-red-600"
                >
                  Supprimer
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section id="ab-tests" className={`${cardClass} scroll-mt-6`}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-zinc-900">A/B tests</h2>
            <span className="text-xs text-zinc-500">{data.abTests.length}</span>
          </div>

          <form
            className="flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              const name = testName.trim();
              if (!name) return;
              update({
                abTests: [
                  ...data.abTests,
                  { id: uid(), name, variantA: "", variantB: "", winner: "pending" },
                ],
              });
              setTestName("");
            }}
          >
            <input
              value={testName}
              onChange={(event) => setTestName(event.target.value)}
              placeholder="Titre du test (ex. miniature)"
              aria-label="Titre du test"
              className={inputClass}
            />
            <button type="submit" className={smallButtonClass}>
              Ajouter
            </button>
          </form>

          <ul className="mt-4 flex flex-col gap-4">
            {data.abTests.length === 0 && (
              <li className="text-sm text-zinc-500">
                Aucun test pour le moment.
              </li>
            )}
            {data.abTests.map((test) => (
              <li key={test.id} className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-3">
                  <span className="truncate text-sm font-medium text-zinc-800">
                    {test.name}
                  </span>
                  <button
                    type="button"
                    aria-label={`Supprimer ${test.name}`}
                    onClick={() =>
                      update({
                        abTests: data.abTests.filter((item) => item.id !== test.id),
                      })
                    }
                    className="text-xs text-zinc-400 hover:text-red-600"
                  >
                    Supprimer
                  </button>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {(["a", "b"] as const).map((side) => (
                    <div key={side} className="flex items-center gap-2">
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold ${
                          test.winner === side
                            ? "bg-[#C15F3C] text-white"
                            : "bg-zinc-100 text-zinc-500"
                        }`}
                      >
                        {side.toUpperCase()}
                      </span>
                      <input
                        value={side === "a" ? test.variantA : test.variantB}
                        onChange={(event) =>
                          update({
                            abTests: data.abTests.map((item) =>
                              item.id === test.id
                                ? side === "a"
                                  ? { ...item, variantA: event.target.value }
                                  : { ...item, variantB: event.target.value }
                                : item,
                            ),
                          })
                        }
                        placeholder={side === "a" ? "Variante A" : "Variante B"}
                        aria-label={`${test.name} variante ${side.toUpperCase()}`}
                        className="h-9 w-full rounded-lg border border-zinc-300 bg-white px-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-[#C15F3C] focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  {(
                    [
                      { value: "pending", label: "En cours" },
                      { value: "a", label: "A gagne" },
                      { value: "b", label: "B gagne" },
                    ] as const
                  ).map(({ value, label }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() =>
                        update({
                          abTests: data.abTests.map((item) =>
                            item.id === test.id ? { ...item, winner: value } : item,
                          ),
                        })
                      }
                      className={`rounded-lg border px-2 py-1 text-xs transition-colors ${
                        test.winner === value
                          ? "border-[#C15F3C] bg-[#C15F3C]/10 text-[#C15F3C]"
                          : "border-zinc-300 text-zinc-500 hover:text-zinc-900"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section id="planning" className={`${cardClass} scroll-mt-6`}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-zinc-900">
              Planning de publication
            </h2>
            <span className="text-xs text-zinc-500">{data.publications.length}</span>
          </div>

          <form
            className="flex flex-col gap-2 sm:flex-row"
            onSubmit={(event) => {
              event.preventDefault();
              const title = pubTitle.trim();
              if (!title || !pubDate) return;
              update({
                publications: [
                  ...data.publications,
                  { id: uid(), title, date: pubDate },
                ],
              });
              setPubTitle("");
              setPubDate("");
            }}
          >
            <input
              value={pubTitle}
              onChange={(event) => setPubTitle(event.target.value)}
              placeholder="Titre de la vidéo"
              aria-label="Titre de la vidéo à publier"
              className={inputClass}
            />
            <input
              type="date"
              value={pubDate}
              onChange={(event) => setPubDate(event.target.value)}
              aria-label="Jour de publication"
              className={`${inputClass} sm:w-44`}
            />
            <button type="submit" className={smallButtonClass}>
              Ajouter
            </button>
          </form>

          <ul className="mt-4 flex flex-col gap-2">
            {data.publications.length === 0 && (
              <li className="text-sm text-zinc-500">
                Aucune publication prévue.
              </li>
            )}
            {upcoming.map((publication) => (
              <li
                key={publication.id}
                className="flex items-center gap-3 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2"
              >
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm text-zinc-800">
                    {publication.title}
                  </span>
                  <span
                    className={`text-xs ${
                      publication.date === today ? "text-[#C15F3C]" : "text-zinc-500"
                    }`}
                  >
                    {formatDate(publication.date)}
                    {publication.date === today ? " · aujourd'hui" : ""}
                  </span>
                </div>
                <input
                  type="date"
                  value={publication.date}
                  aria-label={`Jour de publication de ${publication.title}`}
                  onChange={(event) =>
                    update({
                      publications: data.publications.map((item) =>
                        item.id === publication.id
                          ? { ...item, date: event.target.value }
                          : item,
                      ),
                    })
                  }
                  className="h-9 rounded-lg border border-zinc-300 bg-white px-2 text-xs text-zinc-800 focus:border-[#C15F3C] focus:outline-none"
                />
                <button
                  type="button"
                  aria-label={`Supprimer ${publication.title}`}
                  onClick={() =>
                    update({
                      publications: data.publications.filter(
                        (item) => item.id !== publication.id,
                      ),
                    })
                  }
                  className="text-xs text-zinc-400 hover:text-red-600"
                >
                  Supprimer
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <p className="text-xs text-zinc-400">
        Les données sont enregistrées dans ce navigateur.
      </p>
    </div>
  );
}
