"use client";

import Link from "next/link";
import { StatsCards } from "./stats";
import { useDashboard } from "./store";
import { cardClass } from "./ui";

function plural(count: number, one: string, many = `${one}s`) {
  return `${count} ${count > 1 ? many : one}`;
}

export function Overview({ userId }: { userId: string }) {
  const { data } = useDashboard(userId);
  const doneTodos = data.todos.filter((todo) => todo.done).length;
  const next = [...data.publications].sort((a, b) => a.date.localeCompare(b.date))[0];

  const tools = [
    {
      href: "/dashboard/idees",
      label: "Idées",
      value: plural(data.ideas.length, "idée"),
    },
    {
      href: "/dashboard/to-do",
      label: "To do list",
      value:
        data.todos.length === 0
          ? "Aucune tâche"
          : `${doneTodos}/${data.todos.length} tâches faites`,
    },
    {
      href: "/dashboard/projets",
      label: "Projets",
      value: plural(data.projects.length, "projet"),
    },
    {
      href: "/dashboard/ab-tests",
      label: "A/B tests",
      value: plural(data.abTests.length, "test"),
    },
    {
      href: "/dashboard/planning",
      label: "Planning",
      value: next ? `Prochaine : ${next.title}` : "Aucune publication",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <StatsCards userId={userId} />

      <div className="grid gap-4 sm:grid-cols-2">
        {tools.map((tool) => (
          <Link
            key={tool.href}
            href={tool.href}
            className={`${cardClass} flex flex-col gap-1 transition-colors hover:border-zinc-400`}
          >
            <span className="text-sm font-semibold text-zinc-900">{tool.label}</span>
            <span className="text-sm text-zinc-500">{tool.value}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
