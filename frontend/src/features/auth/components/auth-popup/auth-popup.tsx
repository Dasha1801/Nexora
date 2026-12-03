import { X } from "lucide-react";
import { useState, type MouseEvent } from "react";

import { Button } from "@/shared/ui/button/button";
import { LoginForm } from "./login-form";
import { RegisterForm } from "./register-form";

type AuthMode = "login" | "register";

type AuthPopupProps = {
  onClose: () => void;
};

export function AuthPopup({ onClose }: AuthPopupProps) {
  const [mode, setMode] = useState<AuthMode>("login");

  const isLogin = mode === "login";
  const handleBackdropMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onMouseDown={handleBackdropMouseDown}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-popup-title"
        className="w-full max-w-md rounded-2xl border bg-background p-6 shadow-2xl"
      >
        <div className="mb-5 flex items-start justify-between">
          <div>
            <h2
              id="auth-popup-title"
              className="text-xl font-semibold tracking-tight"
            >
              {isLogin ? "Вход в Nexora" : "Регистрация в Nexora"}
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              {isLogin
                ? "Войди в аккаунт, чтобы продолжить."
                : "Создай аккаунт, чтобы начать работу с Nexora."}
            </p>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Закрыть"
            className="rounded-lg text-muted-foreground hover:bg-muted"
          >
            <X className="size-4" />
          </Button>
        </div>

        {isLogin ? (
          <LoginForm
            onSwitchToRegister={() => setMode("register")}
            onSuccess={onClose}
          />
        ) : (
          <RegisterForm
            onSwitchToLogin={() => setMode("login")}
            onSuccess={onClose}
          />
        )}
      </section>
    </div>
  );
}
