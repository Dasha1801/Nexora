import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { useCreateUserMutation } from "@/entities/user/api/users.hooks";
import { Button } from "@/shared/ui/button/button";
import { Input } from "@/shared/ui/input/input";

import { useLoginMutation } from "../../api/auth.hooks";
import { registerSchema, type RegisterFormValues } from "../../auth.schemas";

type RegisterFormProps = {
  onSwitchToLogin: () => void;
  onSuccess: () => void;
};

export function RegisterForm({
  onSwitchToLogin,
  onSuccess,
}: RegisterFormProps) {
  const [errorMessage, setErrorMessage] = useState("");

  const createUserMutation = useCreateUserMutation();
  const loginMutation = useLoginMutation();

  const isPending = createUserMutation.isPending || loginMutation.isPending;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      login: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit({ confirmPassword: _, ...data }: RegisterFormValues) {
    setErrorMessage("");

    try {
      await createUserMutation.mutateAsync(data);
    } catch {
      setErrorMessage(
        "Не удалось создать аккаунт. Возможно, такой логин уже занят.",
      );
      return;
    }

    try {
      await loginMutation.mutateAsync({
        login: data.login,
        password: data.password,
      });

      onSuccess();
    } catch {
      setErrorMessage(
        "Аккаунт создан, но не удалось выполнить вход. Попробуй войти вручную.",
      );
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-2 gap-x-3 gap-y-6">
        <Input
          id="register-first-name"
          label="Имя"
          type="text"
          autoComplete="given-name"
          placeholder="Имя"
          error={errors.firstName?.message}
          {...register("firstName")}
        />

        <Input
          id="register-last-name"
          label="Фамилия"
          type="text"
          autoComplete="family-name"
          placeholder="Фамилия"
          error={errors.lastName?.message}
          {...register("lastName")}
        />
      </div>

      <Input
        id="register-login"
        label="Логин"
        type="text"
        autoComplete="username"
        placeholder="Придумай логин"
        error={errors.login?.message}
        {...register("login")}
      />

      <Input
        id="register-password"
        label="Пароль"
        type="password"
        autoComplete="new-password"
        placeholder="Придумай пароль"
        error={errors.password?.message}
        {...register("password")}
      />

      <Input
        id="register-confirm-password"
        label="Повтори пароль"
        type="password"
        autoComplete="new-password"
        placeholder="Повтори пароль"
        error={errors.confirmPassword?.message}
        {...register("confirmPassword")}
      />

      {errorMessage && (
        <p role="alert" className="text-sm text-destructive">
          {errorMessage}
        </p>
      )}

      <Button
        type="submit"
        disabled={isPending}
        className="h-10 mt-4 w-full rounded-xl bg-amber-400 text-slate-950 hover:bg-amber-500"
      >
        {isPending ? "Создаём аккаунт..." : "Зарегистрироваться"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Уже есть аккаунт?{" "}
        <Button
          type="button"
          variant="ghost"
          onClick={onSwitchToLogin}
          className="h-auto p-0 font-medium text-foreground underline-offset-4 hover:bg-transparent hover:underline"
        >
          Войти
        </Button>
      </p>
    </form>
  );
}
