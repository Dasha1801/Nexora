import { z } from "zod";

const loginFieldSchema = z
  .string()
  .trim()
  .min(3, "Логин должен содержать минимум 3 символа")
  .max(100, "Логин должен содержать максимум 100 символов");

const passwordSchema = z
  .string()
  .min(8, "Пароль должен содержать минимум 8 символов")
  .max(32, "Пароль должен содержать максимум 32 символа")
  .regex(
    /[A-Z]/,
    "Пароль должен содержать хотя бы одну заглавную латинскую букву",
  )
  .regex(
    /[a-z]/,
    "Пароль должен содержать хотя бы одну строчную латинскую букву",
  )
  .regex(/[0-9]/, "Пароль должен содержать хотя бы одну цифру")
  .regex(
    /[^A-Za-z0-9]/,
    "Пароль должен содержать хотя бы один специальный символ",
  );

export const loginSchema = z.object({
  login: loginFieldSchema,
  password: passwordSchema,
});

export const registerSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(1, "Введите имя")
      .max(100, "Имя не должно превышать 100 символов"),

    lastName: z
      .string()
      .trim()
      .min(1, "Введите фамилию")
      .max(100, "Фамилия не должна превышать 100 символов"),

    login: loginFieldSchema,
    password: passwordSchema,
    confirmPassword: passwordSchema,
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Пароли не совпадают",
    path: ["confirmPassword"],
  });

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
