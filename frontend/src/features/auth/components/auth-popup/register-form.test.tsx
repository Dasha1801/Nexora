import { jest } from "@jest/globals";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import type { RegisterFormValues } from "../../auth.schemas";

type CreateUserInput = Pick<
  RegisterFormValues,
  "firstName" | "lastName" | "login" | "password"
>;

type LoginInput = Pick<RegisterFormValues, "login" | "password">;

const mockCreateUserMutation = {
  mutate: jest.fn(),
  mutateAsync: jest.fn<(data: CreateUserInput) => Promise<void>>(),
  isPending: false,
  isError: false,
};

const mockLoginMutation = {
  mutate: jest.fn(),
  mutateAsync: jest.fn<(data: LoginInput) => Promise<void>>(),
  isPending: false,
  isError: false,
};

jest.unstable_mockModule("@/entities/user/api/users.hooks", () => ({
  useCreateUserMutation: () => mockCreateUserMutation,
}));

jest.unstable_mockModule("../../api/auth.hooks", () => ({
  useLoginMutation: () => mockLoginMutation,
}));

const { RegisterForm } = await import("./register-form");

describe("RegisterForm", () => {
  const onSwitchToLogin = jest.fn();
  const onSuccess = jest.fn();

  function renderForm() {
    render(
      <RegisterForm onSwitchToLogin={onSwitchToLogin} onSuccess={onSuccess} />,
    );
  }

  async function fillValidForm() {
    const user = userEvent.setup();

    await user.type(screen.getByLabelText("Имя"), "Ann");
    await user.type(screen.getByLabelText("Фамилия"), "Ued");
    await user.type(screen.getByLabelText("Логин"), "user123");
    await user.type(screen.getByLabelText("Пароль"), "Password1!");
    await user.type(screen.getByLabelText("Повтори пароль"), "Password1!");

    return user;
  }

  beforeEach(() => {
    jest.clearAllMocks();

    mockCreateUserMutation.mutateAsync.mockReset();
    mockCreateUserMutation.mutateAsync.mockImplementation(async () => {});
    mockCreateUserMutation.isPending = false;
    mockCreateUserMutation.isError = false;

    mockLoginMutation.mutateAsync.mockReset();
    mockLoginMutation.mutateAsync.mockImplementation(async () => {});
    mockLoginMutation.isPending = false;
    mockLoginMutation.isError = false;
  });

  describe("rendering", () => {
    it("renders all form fields", () => {
      renderForm();

      expect(screen.getByLabelText("Имя")).toBeInTheDocument();
      expect(screen.getByLabelText("Фамилия")).toBeInTheDocument();
      expect(screen.getByLabelText("Логин")).toBeInTheDocument();
      expect(screen.getByLabelText("Пароль")).toBeInTheDocument();
      expect(screen.getByLabelText("Повтори пароль")).toBeInTheDocument();
    });

    it("renders the submit button", () => {
      renderForm();

      expect(
        screen.getByRole("button", { name: "Зарегистрироваться" }),
      ).toBeInTheDocument();
    });

    it("renders the switch to login button", () => {
      renderForm();

      expect(screen.getByRole("button", { name: "Войти" })).toBeInTheDocument();
    });

    it("does not render an error message initially", () => {
      renderForm();

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
  });

  describe("validation", () => {
    it("shows validation errors when submitting an empty form", async () => {
      const user = userEvent.setup();

      renderForm();

      await user.click(
        screen.getByRole("button", { name: "Зарегистрироваться" }),
      );

      expect(await screen.findByText("Введите имя")).toBeInTheDocument();
      expect(screen.getByText("Введите фамилию")).toBeInTheDocument();
      expect(
        screen.getByText("Логин должен содержать минимум 3 символа"),
      ).toBeInTheDocument();
      expect(
        await screen.findAllByText(
          "Пароль должен содержать минимум 8 символов",
        ),
      ).toHaveLength(2);

      expect(mockCreateUserMutation.mutateAsync).not.toHaveBeenCalled();
      expect(mockLoginMutation.mutateAsync).not.toHaveBeenCalled();
    });

    it("does not submit the form when the login is too short", async () => {
      renderForm();

      const user = await fillValidForm();

      await user.clear(screen.getByLabelText("Логин"));
      await user.type(screen.getByLabelText("Логин"), "ab");

      await user.click(
        screen.getByRole("button", { name: "Зарегистрироваться" }),
      );

      expect(
        await screen.findByText("Логин должен содержать минимум 3 символа"),
      ).toBeInTheDocument();

      expect(mockCreateUserMutation.mutateAsync).not.toHaveBeenCalled();
    });

    it("does not submit the form when the password is invalid", async () => {
      renderForm();

      const user = await fillValidForm();

      await user.clear(screen.getByLabelText("Пароль"));
      await user.type(screen.getByLabelText("Пароль"), "password1!");

      await user.clear(screen.getByLabelText("Повтори пароль"));
      await user.type(screen.getByLabelText("Повтори пароль"), "password1!");

      await user.click(
        screen.getByRole("button", { name: "Зарегистрироваться" }),
      );

      expect(
        await screen.findAllByText(
          "Пароль должен содержать хотя бы одну заглавную латинскую букву",
        ),
      ).toHaveLength(2);

      expect(mockCreateUserMutation.mutateAsync).not.toHaveBeenCalled();
    });
  });

  describe("registration", () => {
    it("creates a user with the entered data", async () => {
      renderForm();

      const user = await fillValidForm();

      await user.click(
        screen.getByRole("button", { name: "Зарегистрироваться" }),
      );

      await waitFor(() => {
        expect(mockCreateUserMutation.mutateAsync).toHaveBeenCalledWith({
          firstName: "Ann",
          lastName: "Ued",
          login: "user123",
          password: "Password1!",
        });
      });
    });

    it("logs in after successfully creating a user", async () => {
      renderForm();

      const user = await fillValidForm();

      await user.click(
        screen.getByRole("button", { name: "Зарегистрироваться" }),
      );

      await waitFor(() => {
        expect(mockLoginMutation.mutateAsync).toHaveBeenCalledWith({
          login: "user123",
          password: "Password1!",
        });
      });
    });

    it("calls onSuccess after successful registration and login", async () => {
      renderForm();

      const user = await fillValidForm();

      await user.click(
        screen.getByRole("button", { name: "Зарегистрироваться" }),
      );

      await waitFor(() => {
        expect(onSuccess).toHaveBeenCalledTimes(1);
      });
    });

    it("shows an error when user creation fails", async () => {
      mockCreateUserMutation.mutateAsync.mockImplementation(async () => {
        throw new Error("User creation failed");
      });

      renderForm();

      const user = await fillValidForm();

      await user.click(
        screen.getByRole("button", { name: "Зарегистрироваться" }),
      );

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Не удалось создать аккаунт. Возможно, такой логин уже занят.",
      );

      expect(mockLoginMutation.mutateAsync).not.toHaveBeenCalled();
      expect(onSuccess).not.toHaveBeenCalled();
    });

    it("shows an error when login fails after user creation", async () => {
      mockLoginMutation.mutateAsync.mockImplementation(async () => {
        throw new Error("Login failed");
      });

      renderForm();

      const user = await fillValidForm();

      await user.click(
        screen.getByRole("button", { name: "Зарегистрироваться" }),
      );

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Аккаунт создан, но не удалось выполнить вход. Попробуй войти вручную.",
      );

      expect(mockCreateUserMutation.mutateAsync).toHaveBeenCalledTimes(1);
      expect(mockLoginMutation.mutateAsync).toHaveBeenCalledTimes(1);
      expect(onSuccess).not.toHaveBeenCalled();
    });
  });

  describe("pending state", () => {
    it("disables the submit button while user creation is pending", () => {
      mockCreateUserMutation.isPending = true;

      renderForm();

      expect(
        screen.getByRole("button", { name: "Создаём аккаунт..." }),
      ).toBeDisabled();
    });

    it("disables the submit button while login is pending", () => {
      mockLoginMutation.isPending = true;

      renderForm();

      expect(
        screen.getByRole("button", { name: "Создаём аккаунт..." }),
      ).toBeDisabled();
    });

    it("enables the submit button when mutations are not pending", () => {
      renderForm();

      expect(
        screen.getByRole("button", { name: "Зарегистрироваться" }),
      ).toBeEnabled();
    });
  });

  describe("navigation", () => {
    it("calls onSwitchToLogin when the login button is clicked", async () => {
      const user = userEvent.setup();

      renderForm();

      await user.click(screen.getByRole("button", { name: "Войти" }));

      expect(onSwitchToLogin).toHaveBeenCalledTimes(1);
    });
  });
});
