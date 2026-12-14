"use client";

import { useState } from "react";
import { PROJECT_LABELS, uid, useDashboard, type ProjectStatus } from "./store";
import { cardClass, inputClass, smallButtonClass } from "./ui";

export function ProjectsTool({ userId }: { userId: string }) {
  const { data, update } = useDashboard(userId);
  const [name, setName] = useState("");

  return (
    <section id="projets" className={`${cardClass} scroll-mt-6`}>
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-900">Projets</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Suis l&apos;avancement : idée, en cours ou terminé.
          </p>
        </div>
        <span className="shrink-0 text-xs text-zinc-500">
          {data.projects.length} projets
        </span>
      </div>

      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const value = name.trim();
          if (!value) return;
          update({
            projects: [...data.projects, { id: uid(), name: value, status: "idea" }],
          });
          setName("");
        }}
      >
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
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
            <span className="flex-1 truncate text-sm text-zinc-800">{project.name}</span>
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
  );
}
