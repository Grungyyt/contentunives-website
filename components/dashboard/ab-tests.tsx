"use client";

import { useState } from "react";
import { uid, useDashboard } from "./store";
import { cardClass, inputClass, smallButtonClass } from "./ui";

export function AbTestsTool({ userId }: { userId: string }) {
  const { data, update } = useDashboard(userId);
  const [name, setName] = useState("");

  return (
    <section id="ab-tests" className={`${cardClass} scroll-mt-6`}>
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-900">A/B tests</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Compare deux variantes et note celle qui gagne.
          </p>
        </div>
        <span className="shrink-0 text-xs text-zinc-500">{data.abTests.length} tests</span>
      </div>

      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const value = name.trim();
          if (!value) return;
          update({
            abTests: [
              ...data.abTests,
              { id: uid(), name: value, variantA: "", variantB: "", winner: "pending" },
            ],
          });
          setName("");
        }}
      >
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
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
          <li className="text-sm text-zinc-500">Aucun test pour le moment.</li>
        )}
        {data.abTests.map((test) => (
          <li key={test.id} className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3">
              <span className="truncate text-sm font-medium text-zinc-800">{test.name}</span>
              <button
                type="button"
                aria-label={`Supprimer ${test.name}`}
                onClick={() =>
                  update({ abTests: data.abTests.filter((item) => item.id !== test.id) })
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
  );
}
