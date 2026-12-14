"use client";

import { useState } from "react";
import { uid, useDashboard } from "./store";
import { cardClass, inputClass, smallButtonClass } from "./ui";

export function TodoTool({ userId }: { userId: string }) {
  const { data, update } = useDashboard(userId);
  const [text, setText] = useState("");
  const done = data.todos.filter((todo) => todo.done).length;

  return (
    <section id="todos" className={`${cardClass} scroll-mt-6`}>
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-900">
            To do list
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Les tâches sont enregistrées dans ce navigateur.
          </p>
        </div>
        <span className="shrink-0 text-xs text-zinc-500">
          {done}/{data.todos.length} faites
        </span>
      </div>

      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const value = text.trim();
          if (!value) return;
          update({ todos: [...data.todos, { id: uid(), text: value, done: false }] });
          setText("");
        }}
      >
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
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
  );
}
