import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { Button } from "@/shared/ui/button/button";
import { Input } from "@/shared/ui/input/input";

import { useLoginMutation } from "../../api/auth.hooks";
import { loginSchema, type LoginFormValues } from "../../auth.schemas";

type LoginFormProps = {
  onSwitchToRegister: () => void;
  onSuccess: () => void;
};

export function LoginForm({ onSwitchToRegister, onSuccess }: LoginFormProps) {
  const loginMutation = useLoginMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      login: "",
      password: "",
    },
  });

  function onSubmit(data: LoginFormValues) {
    loginMutation.mutate(data, {
      onSuccess,
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <Input
        id="auth-login"
        label="Логин"
        type="text"
        autoComplete="username"
        placeholder="Введи логин"
        error={errors.login?.message}
        {...register("login")}
      />

      <Input
        id="auth-password"
        label="Пароль"
        type="password"
        autoComplete="current-password"
        placeholder="Введи пароль"
        error={errors.password?.message}
        {...register("password")}
      />

      {loginMutation.isError && (
        <p role="alert" className="text-sm text-destructive">
          Не удалось войти. Проверь логин и пароль.
        </p>
      )}

      <Button
        type="submit"
        disabled={loginMutation.isPending}
        className="h-10 mt-4 w-full rounded-xl bg-amber-400 text-slate-950 hover:bg-amber-500"
      >
        {loginMutation.isPending ? "Входим..." : "Войти"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Нет аккаунта?{" "}
        <Button
          type="button"
          variant="ghost"
          onClick={onSwitchToRegister}
          className="h-auto p-0 font-medium text-foreground underline-offset-4 hover:bg-transparent hover:underline"
        >
          Зарегистрироваться
        </Button>
      </p>
    </form>
  );
}
