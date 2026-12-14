"use client";

import { useState } from "react";
import type { SuggestedIdea } from "@/lib/ai";
import { IDEA_LABELS, uid, useDashboard, type IdeaStatus } from "./store";
import { cardClass, inputClass, smallButtonClass } from "./ui";

function scoreTone(score: number) {
  if (score >= 8) return "border-emerald-300 bg-emerald-50 text-emerald-700";
  if (score >= 5) return "border-amber-300 bg-amber-50 text-amber-700";
  return "border-zinc-300 bg-zinc-50 text-zinc-600";
}

export function IdeasTool({ userId }: { userId: string }) {
  const { data, update } = useDashboard(userId);
  const [title, setTitle] = useState("");
  const [concept, setConcept] = useState("");
  const [score, setScore] = useState(5);
  const [brief, setBrief] = useState("");
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<SuggestedIdea[]>([]);
  const [aiError, setAiError] = useState("");
  const ideas = [...data.ideas].reverse();

  async function askAi() {
    setLoading(true);
    setAiError("");
    try {
      const response = await fetch("/api/ideas", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ brief }),
      });
      const payload = (await response.json().catch(() => null)) as {
        ideas?: SuggestedIdea[];
        error?: string;
      } | null;
      if (!response.ok || !payload?.ideas) {
        setAiError(payload?.error ?? "L'IA a échoué. Réessaie.");
        return;
      }
      setSuggestions(payload.ideas);
    } catch {
      setAiError("Impossible de joindre le serveur.");
    } finally {
      setLoading(false);
    }
  }

  function keep(idea: SuggestedIdea) {
    update({
      ideas: [
        ...data.ideas,
        { id: uid(), title: idea.title, concept: idea.concept, score: idea.score, status: "idea" },
      ],
    });
    setSuggestions((current) => current.filter((item) => item !== idea));
  }

  return (
    <section id="idees" className={`${cardClass} scroll-mt-6`}>
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-900">Idées</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Note tes concepts et leur potentiel. Enregistrés dans ce navigateur.
          </p>
        </div>
        <span className="shrink-0 text-xs text-zinc-500">
          {data.ideas.length} idées
        </span>
      </div>

      <div className="rounded-xl border border-[#C15F3C]/30 bg-[#C15F3C]/5 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-zinc-900">Idées par IA</p>
            <p className="text-xs text-zinc-500">
              Quatre concepts de vidéo. Tu gardes ceux qui te plaisent.
            </p>
          </div>
          <button
            type="button"
            onClick={askAi}
            disabled={loading}
            className="h-9 rounded-lg bg-[#C15F3C] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#a94f30] disabled:opacity-60"
          >
            {loading ? "L'IA réfléchit…" : "Proposer des idées"}
          </button>
        </div>

        <input
          value={brief}
          onChange={(event) => setBrief(event.target.value)}
          placeholder="Ton envie, un thème, un public (facultatif)"
          aria-label="Envie pour l'IA"
          maxLength={300}
          className={`${inputClass} mt-3`}
        />

        {aiError && <p className="mt-2 text-xs text-red-600">{aiError}</p>}

        {suggestions.length > 0 && (
          <ul className="mt-3 flex flex-col gap-2">
            {suggestions.map((idea, index) => (
              <li
                key={`${idea.title}-${index}`}
                className="rounded-lg border border-zinc-200 bg-white p-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="text-sm font-medium text-zinc-900">{idea.title}</span>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-xs ${scoreTone(idea.score)}`}
                  >
                    {idea.score}/10
                  </span>
                </div>
                <p className="mt-1 text-sm text-zinc-600">{idea.concept}</p>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => keep(idea)}
                    className="rounded-lg border border-[#C15F3C] px-2 py-1 text-xs text-[#C15F3C] hover:bg-[#C15F3C]/10"
                  >
                    Garder
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSuggestions((current) => current.filter((item) => item !== idea))
                    }
                    className="rounded-lg border border-zinc-300 px-2 py-1 text-xs text-zinc-500 hover:text-zinc-900"
                  >
                    Ignorer
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <p className="mt-3 text-[11px] text-zinc-400">
          Intelligence Artificielle propulsée par VTH AI
        </p>
      </div>

      <p className="mb-2 mt-5 text-xs uppercase tracking-wider text-zinc-400">
        Ajouter à la main
      </p>

      <form
        className="flex flex-col gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const value = title.trim();
          if (!value) return;
          update({
            ideas: [
              ...data.ideas,
              {
                id: uid(),
                title: value,
                concept: concept.trim(),
                score: Math.min(10, Math.max(1, Number(score) || 5)),
                status: "idea",
              },
            ],
          });
          setTitle("");
          setConcept("");
          setScore(5);
        }}
      >
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Titre de l'idée"
          aria-label="Titre de l'idée"
          className={inputClass}
        />
        <textarea
          value={concept}
          onChange={(event) => setConcept(event.target.value)}
          rows={3}
          placeholder="Concept, angle, déroulement…"
          aria-label="Concept de l'idée"
          className={inputClass}
        />
        <div className="flex items-center gap-2">
          <label htmlFor="idea-score" className="text-xs text-zinc-500">
            Potentiel
          </label>
          <input
            id="idea-score"
            type="number"
            min={1}
            max={10}
            value={score}
            onChange={(event) => setScore(Number(event.target.value))}
            aria-label="Potentiel sur 10"
            className="h-9 w-16 rounded-lg border border-zinc-300 bg-white px-2 text-sm text-zinc-900 focus:border-[#C15F3C] focus:outline-none"
          />
          <span className="text-xs text-zinc-500">/ 10</span>
          <button type="submit" className={`${smallButtonClass} ml-auto`}>
            Ajouter
          </button>
        </div>
      </form>

      <ul className="mt-5 flex flex-col gap-3">
        {ideas.length === 0 && (
          <li className="text-sm text-zinc-500">Aucune idée pour le moment.</li>
        )}
        {ideas.map((idea) => (
          <li key={idea.id} className="rounded-xl border border-zinc-200 bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <span className="text-sm font-medium text-zinc-900">{idea.title}</span>
              <span
                className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium ${scoreTone(idea.score)}`}
              >
                {idea.score}/10
              </span>
            </div>

            <div className="mt-2 h-1 overflow-hidden rounded-full bg-zinc-200">
              <div
                className="h-full rounded-full bg-[#C15F3C]"
                style={{ width: `${idea.score * 10}%` }}
              />
            </div>

            {idea.concept && (
              <p className="mt-3 whitespace-pre-line text-sm text-zinc-600">{idea.concept}</p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {(Object.keys(IDEA_LABELS) as IdeaStatus[]).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() =>
                    update({
                      ideas: data.ideas.map((item) =>
                        item.id === idea.id ? { ...item, status } : item,
                      ),
                    })
                  }
                  className={`rounded-lg border px-2 py-1 text-xs transition-colors ${
                    idea.status === status
                      ? "border-[#C15F3C] bg-[#C15F3C]/10 text-[#C15F3C]"
                      : "border-zinc-300 text-zinc-500 hover:text-zinc-900"
                  }`}
                >
                  {IDEA_LABELS[status]}
                </button>
              ))}
              <button
                type="button"
                aria-label={`Supprimer ${idea.title}`}
                onClick={() =>
                  update({ ideas: data.ideas.filter((item) => item.id !== idea.id) })
                }
                className="ml-auto text-xs text-zinc-400 hover:text-red-600"
              >
                Supprimer
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
