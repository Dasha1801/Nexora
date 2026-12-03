import { jest } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const mockLoginMutation = {
  mutate: jest.fn(),
  mutateAsync: jest.fn(),
  isPending: false,
  isError: false,
};

jest.unstable_mockModule("../../api/auth.hooks", () => ({
  useLoginMutation: () => mockLoginMutation,
}));

const { LoginForm } = await import("./login-form");

describe("LoginForm", () => {
  const onSwitchToRegister = jest.fn();
  const onSuccess = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockLoginMutation.mutate.mockReset();
    mockLoginMutation.mutateAsync.mockReset();
    mockLoginMutation.isPending = false;
    mockLoginMutation.isError = false;
  });

  function renderForm() {
    render(
      <LoginForm
        onSwitchToRegister={onSwitchToRegister}
        onSuccess={onSuccess}
      />,
    );
  }

  describe("rendering", () => {
    it("renders the login and password fields", () => {
      renderForm();

      expect(screen.getByLabelText("Логин")).toBeInTheDocument();
      expect(screen.getByLabelText("Пароль")).toBeInTheDocument();
    });

    it("renders a submit button labelled Войти", () => {
      renderForm();

      expect(screen.getByRole("button", { name: "Войти" })).toBeInTheDocument();
    });

    it("renders a link to switch to registration", () => {
      renderForm();

      expect(
        screen.getByRole("button", { name: "Зарегистрироваться" }),
      ).toBeInTheDocument();
    });
  });

  describe("validation", () => {
    it("shows an error when the login is too short", async () => {
      const user = userEvent.setup();
      renderForm();

      await user.type(screen.getByLabelText("Логин"), "ab");
      await user.type(screen.getByLabelText("Пароль"), "Password1!");
      await user.click(screen.getByRole("button", { name: "Войти" }));

      expect(
        await screen.findByText("Логин должен содержать минимум 3 символа"),
      ).toBeInTheDocument();
      expect(mockLoginMutation.mutate).not.toHaveBeenCalled();
    });

    it("shows an error when the password does not meet the requirements", async () => {
      const user = userEvent.setup();
      renderForm();

      await user.type(screen.getByLabelText("Логин"), "user123");
      await user.type(screen.getByLabelText("Пароль"), "password");
      await user.click(screen.getByRole("button", { name: "Войти" }));

      expect(
        await screen.findByText(
          "Пароль должен содержать хотя бы одну заглавную латинскую букву",
        ),
      ).toBeInTheDocument();
      expect(mockLoginMutation.mutate).not.toHaveBeenCalled();
    });

    it("does not submit when the fields are invalid", async () => {
      const user = userEvent.setup();
      renderForm();

      await user.click(screen.getByRole("button", { name: "Войти" }));

      expect(
        await screen.findByText("Логин должен содержать минимум 3 символа"),
      ).toBeInTheDocument();
      expect(
        await screen.findByText("Пароль должен содержать минимум 8 символов"),
      ).toBeInTheDocument();
      expect(mockLoginMutation.mutate).not.toHaveBeenCalled();
    });
  });

  describe("submission", () => {
    it("calls the login mutation with the entered credentials", async () => {
      const user = userEvent.setup();
      renderForm();

      await user.type(screen.getByLabelText("Логин"), "user123");
      await user.type(screen.getByLabelText("Пароль"), "Password1!");
      await user.click(screen.getByRole("button", { name: "Войти" }));

      expect(mockLoginMutation.mutate).toHaveBeenCalledWith(
        { login: "user123", password: "Password1!" },
        { onSuccess },
      );
    });

    it("does not show a submission error by default", () => {
      renderForm();

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
  });

  describe("mutation state", () => {
    it("shows an error alert when the login mutation fails", () => {
      mockLoginMutation.isError = true;
      renderForm();

      expect(screen.getByRole("alert")).toHaveTextContent(
        "Не удалось войти. Проверь логин и пароль.",
      );
    });

    it("disables the submit button and shows a pending label while submitting", () => {
      mockLoginMutation.isPending = true;
      renderForm();

      expect(screen.getByRole("button", { name: "Входим..." })).toBeDisabled();
    });
  });

  describe("interactions", () => {
    it("calls onSwitchToRegister when the register link is clicked", async () => {
      const user = userEvent.setup();
      renderForm();

      await user.click(
        screen.getByRole("button", { name: "Зарегистрироваться" }),
      );

      expect(onSwitchToRegister).toHaveBeenCalledTimes(1);
    });
  });
});
