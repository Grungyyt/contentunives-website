"use client";

import { useDashboard } from "./store";
import { cardClass } from "./ui";

const CARDS = [
  { key: "videos", label: "Vidéos" },
  { key: "views", label: "Vues au total" },
  { key: "subscribers", label: "Abonnés" },
] as const;

export function StatsCards({ userId }: { userId: string }) {
  const { data, update } = useDashboard(userId);

  return (
    <section id="chiffres" className="grid scroll-mt-6 gap-4 sm:grid-cols-3">
      {CARDS.map(({ key, label }) => (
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
  );
}
