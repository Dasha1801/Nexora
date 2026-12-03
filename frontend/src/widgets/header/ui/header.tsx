import {
  Bell,
  ChevronDown,
  Kanban,
  LogIn,
  LogOut,
  Plus,
  Search,
  UserRound,
  X,
} from "lucide-react";
import type { SubmitEvent } from "react";
import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useLogoutMutation } from "@/features/auth/api/auth.hooks";
import { AuthPopup } from "@/features/auth/components/auth-popup/auth-popup";
import { Button } from "@/shared/ui/button/button";
import { Dropdown } from "@/shared/ui/dropdown/dropdown";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "cn";

export type HeaderUser = {
  firstName: string;
  lastName: string;
};

type HeaderProps = {
  user: HeaderUser | null;
  isAuthLoading: boolean;
};

type HeaderPopup = "login" | "create" | null;

function getInitials(user: HeaderUser) {
  return `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase();
}

export function Header({ user, isAuthLoading }: HeaderProps) {
  const queryClient = useQueryClient();
  const logoutMutation = useLogoutMutation();

  const [query, setQuery] = useState(
    () => new URLSearchParams(window.location.search).get("q") ?? "",
  );
  const [popup, setPopup] = useState<HeaderPopup>(null);

  const actionsRef = useRef<HTMLDivElement>(null);

  const navigate = useNavigate();

  function handleSearchSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const value = query.trim();

    if (!value) return;

    navigate(`/?q=${encodeURIComponent(value)}`);
  }

  function handleSearchChange(value: string) {
    setQuery(value);

    if (!value) {
      const params = new URLSearchParams(window.location.search);
      params.delete("q");

      const search = params.toString();

      navigate(
        `${window.location.pathname}${search ? `?${search}` : ""}${window.location.hash}`,
        { replace: true },
      );
    }
  }

  function handleLogout() {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        queryClient.setQueryData(["auth", "me"], null);
      },
    });
  }

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
        <div
          className={`flex min-h-16 flex-wrap items-center justify-between gap-3 py-3 ${
            user
              ? "w-full px-3 sm:px-5"
              : "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
          }`}
        >
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2"
            aria-label="Nexora — главная"
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-amber-400 text-slate-950">
              <Kanban className="size-5" />
            </span>

            <span className="text-xl font-semibold tracking-tight">Nexora</span>
          </Link>

          {user && (
            <div className="order-3 flex w-full items-center gap-2 sm:order-none sm:w-auto sm:flex-1 sm:justify-center sm:px-6">
              <form
                onSubmit={handleSearchSubmit}
                role="search"
                className="relative w-full max-w-2xl"
              >
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                <input
                  type="search"
                  value={query}
                  onChange={(event) => handleSearchChange(event.target.value)}
                  placeholder="Поиск по доскам..."
                  aria-label="Поиск по доскам"
                  className="h-10 w-full rounded-xl border border-input bg-muted/40 py-2 pl-9 pr-9 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-amber-500 focus:bg-background focus:ring-3 focus:ring-amber-500/15"
                />

                {query && (
                  <button
                    type="button"
                    onClick={() => handleSearchChange("")}
                    aria-label="Очистить поиск"
                    className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <X className="size-4" />
                  </button>
                )}
              </form>

              <Button
                onClick={() => setPopup("create")}
                className="h-10 gap-2 rounded-xl bg-amber-400 px-3 text-slate-950 hover:bg-amber-500"
              >
                <Plus />
                <span className="hidden sm:inline">Создать</span>
              </Button>
            </div>
          )}

          <div
            ref={actionsRef}
            className="relative flex shrink-0 items-center gap-1.5"
          >
            {isAuthLoading ? (
              <div className="h-10 w-24 animate-pulse rounded-xl bg-muted" />
            ) : !user ? (
              <Button
                onClick={() => setPopup("login")}
                className="h-10 gap-2 rounded-xl bg-amber-400 px-4 text-slate-950 hover:bg-amber-500"
              >
                <LogIn />
                Войти
              </Button>
            ) : (
              <>
                <Dropdown
                  className="shrink-0"
                  contentClassName="w-80"
                  trigger={({ isOpen, toggle }) => (
                    <Button
                      type="button"
                      variant="ghost"
                      aria-label="Уведомления"
                      aria-expanded={isOpen}
                      onClick={toggle}
                      className={cn(
                        "size-10 rounded-xl p-0 text-muted-foreground",
                        "hover:bg-amber-400/15 hover:text-foreground",
                        isOpen && "bg-amber-400/15 text-foreground",
                      )}
                    >
                      <Bell className="size-5" />
                    </Button>
                  )}
                >
                  {() => (
                    <div className="rounded-xl border border-border bg-popover p-4 text-popover-foreground shadow-lg">
                      <h3 className="text-sm font-semibold">Уведомления</h3>

                      <p className="mt-4 text-sm text-muted-foreground">
                        Пока нет новых уведомлений
                      </p>
                    </div>
                  )}
                </Dropdown>

                <Dropdown
                  className="shrink-0"
                  contentClassName="w-64"
                  trigger={({ isOpen, toggle }) => (
                    <Button
                      type="button"
                      variant="ghost"
                      aria-label="Меню пользователя"
                      aria-expanded={isOpen}
                      onClick={toggle}
                      className={cn(
                        "h-10 gap-2 rounded-xl px-2 text-muted-foreground",
                        "hover:bg-amber-400/15 hover:text-foreground",
                        isOpen && "bg-amber-400/15 text-foreground",
                      )}
                    >
                      <span className="flex size-7 items-center justify-center rounded-full bg-amber-400 text-xs font-semibold text-slate-950">
                        {getInitials(user)}
                      </span>

                      <ChevronDown
                        className={cn(
                          "size-4 transition-transform",
                          isOpen && "rotate-180",
                        )}
                      />
                    </Button>
                  )}
                >
                  {({ close }) => (
                    <div className="overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-lg">
                      <div className="border-b border-border px-4 py-3">
                        <p className="text-sm font-semibold">
                          {user.firstName} {user.lastName}
                        </p>
                      </div>

                      <div className="p-1.5">
                        <Button
                          type="button"
                          variant="ghost"
                          className="h-9 w-full justify-start gap-2 rounded-lg px-3 font-normal"
                          onClick={() => {
                            close();
                            navigate("/profile");
                          }}
                        >
                          <UserRound className="size-4" />
                          Редактировать профиль
                        </Button>

                        <Button
                          type="button"
                          variant="ghost"
                          className="h-9 w-full justify-start gap-2 rounded-lg px-3 font-normal"
                          onClick={handleLogout}
                        >
                          <LogOut className="size-4" />
                          Выйти
                        </Button>
                      </div>
                    </div>
                  )}
                </Dropdown>
              </>
            )}
          </div>
        </div>
      </header>

      {popup === "login" && <AuthPopup onClose={() => setPopup(null)} />}

      {popup === "create" && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setPopup(null);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-popup-title"
            className="w-full max-w-md rounded-2xl border bg-background p-6 shadow-2xl"
          >
            <div className="mb-5 flex items-start justify-between">
              <div>
                <h2
                  id="create-popup-title"
                  className="text-xl font-semibold tracking-tight"
                >
                  Создать
                </h2>

                <p className="mt-1 text-sm text-muted-foreground">
                  Начни создавать что-то новое в Nexora.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setPopup(null)}
                aria-label="Закрыть"
                className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="rounded-xl border border-dashed p-5 text-center">
              <div className="mx-auto mb-3 flex size-11 items-center justify-center rounded-xl bg-amber-400 text-slate-950">
                <Plus className="size-5" />
              </div>

              <p className="text-sm text-muted-foreground">
                Здесь разместим форму создания доски.
              </p>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
