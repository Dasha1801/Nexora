import { Kanban } from "lucide-react";
import { Link, useOutletContext } from "react-router-dom";

import type { HeaderUser } from "@/widgets/header";

type OutletContext = {
  user: HeaderUser | null;
};

const workspaces = [
  {
    id: "1",
    title: "Личный проект",
    description: "Задачи и планы на каждый день",
  },
  {
    id: "2",
    title: "Работа",
    description: "Рабочие задачи и текущие проекты",
  },
  {
    id: "3",
    title: "Обучение",
    description: "Материалы и учебные задачи",
  },
];

export function HomePage() {
  const { user } = useOutletContext<OutletContext>();

  if (!user) {
    return (
      <section className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-7xl items-center justify-center px-6 py-16">
        <div className="flex max-w-lg flex-col items-center text-center">
          <div className="mb-6 flex size-16 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-500">
            <Kanban className="size-8" />
          </div>

          <h1 className="text-3xl font-semibold tracking-tight">
            Организуйте свои идеи в одном месте
          </h1>

          <p className="mt-4 text-muted-foreground">
            Войдите в аккаунт, чтобы создавать рабочие пространства, управлять
            задачами и следить за прогрессом.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">
          Ваши рабочие пространства
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Все ваши проекты и задачи в одном месте
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {workspaces.map((workspace) => (
          <Link
            key={workspace.id}
            to={`/boards/${workspace.id}`}
            className="group rounded-xl border border-border bg-card p-5 transition-colors hover:border-amber-400/60 hover:bg-muted/40"
          >
            <div className="mb-4 flex size-10 items-center justify-center rounded-lg bg-amber-400/15 text-amber-500">
              <Kanban className="size-5" />
            </div>

            <h2 className="font-semibold transition-colors group-hover:text-amber-500">
              {workspace.title}
            </h2>

            <p className="mt-2 text-sm text-muted-foreground">
              {workspace.description}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
