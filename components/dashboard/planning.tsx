"use client";

import { useState } from "react";
import { uid, useDashboard } from "./store";
import { cardClass, inputClass, smallButtonClass } from "./ui";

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

export function PlanningTool({ userId }: { userId: string }) {
  const { data, update } = useDashboard(userId);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const upcoming = [...data.publications].sort((a, b) => a.date.localeCompare(b.date));
  const today = new Date().toISOString().slice(0, 10);

  return (
    <section id="planning" className={`${cardClass} scroll-mt-6`}>
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-900">
            Planning de publication
          </h1>
          <p className="mt-1 text-sm text-zinc-500">Choisis le jour de chaque vidéo.</p>
        </div>
        <span className="shrink-0 text-xs text-zinc-500">
          {data.publications.length} vidéos
        </span>
      </div>

      <form
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          const value = title.trim();
          if (!value || !date) return;
          update({
            publications: [...data.publications, { id: uid(), title: value, date }],
          });
          setTitle("");
          setDate("");
        }}
      >
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Titre de la vidéo"
          aria-label="Titre de la vidéo à publier"
          className={inputClass}
        />
        <input
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
          aria-label="Jour de publication"
          className={`${inputClass} sm:w-44`}
        />
        <button type="submit" className={smallButtonClass}>
          Ajouter
        </button>
      </form>

      <ul className="mt-4 flex flex-col gap-2">
        {data.publications.length === 0 && (
          <li className="text-sm text-zinc-500">Aucune publication prévue.</li>
        )}
        {upcoming.map((publication) => (
          <li
            key={publication.id}
            className="flex items-center gap-3 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2"
          >
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm text-zinc-800">{publication.title}</span>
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
  );
}
