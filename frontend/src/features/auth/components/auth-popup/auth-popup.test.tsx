import { jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const mockLoginForm = jest.fn();
const mockRegisterForm = jest.fn();

jest.unstable_mockModule("./login-form", () => ({
  LoginForm: (props: {
    onSwitchToRegister: () => void;
    onSuccess: () => void;
  }) => {
    mockLoginForm(props);

    return (
      <div>
        <span>Форма входа</span>
        <button onClick={props.onSwitchToRegister}>
          Перейти к регистрации
        </button>
        <button onClick={props.onSuccess}>Успешный вход</button>
      </div>
    );
  },
}));

jest.unstable_mockModule("./register-form", () => ({
  RegisterForm: (props: {
    onSwitchToLogin: () => void;
    onSuccess: () => void;
  }) => {
    mockRegisterForm(props);

    return (
      <div>
        <span>Форма регистрации</span>
        <button onClick={props.onSwitchToLogin}>Перейти ко входу</button>
        <button onClick={props.onSuccess}>Успешная регистрация</button>
      </div>
    );
  },
}));

const { AuthPopup: AuthPopupComponent } = await import("./auth-popup");

describe("AuthPopup", () => {
  const onClose = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("rendering", () => {
    it("renders login form by default", () => {
      render(<AuthPopupComponent onClose={onClose} />);

      expect(
        screen.getByRole("heading", { name: "Вход в Nexora" }),
      ).toBeInTheDocument();

      expect(
        screen.getByText("Войди в аккаунт, чтобы продолжить."),
      ).toBeInTheDocument();

      expect(screen.getByText("Форма входа")).toBeInTheDocument();
      expect(screen.queryByText("Форма регистрации")).not.toBeInTheDocument();
    });

    it("renders dialog with correct accessibility attributes", () => {
      render(<AuthPopupComponent onClose={onClose} />);

      expect(screen.getByRole("dialog")).toHaveAttribute("aria-modal", "true");
      expect(screen.getByRole("dialog")).toHaveAttribute(
        "aria-labelledby",
        "auth-popup-title",
      );
    });
  });

  describe("mode switching", () => {
    it("switches to register form", async () => {
      const user = userEvent.setup();

      render(<AuthPopupComponent onClose={onClose} />);

      await user.click(
        screen.getByRole("button", { name: "Перейти к регистрации" }),
      );

      expect(
        screen.getByRole("heading", { name: "Регистрация в Nexora" }),
      ).toBeInTheDocument();

      expect(
        screen.getByText("Создай аккаунт, чтобы начать работу с Nexora."),
      ).toBeInTheDocument();

      expect(screen.getByText("Форма регистрации")).toBeInTheDocument();
      expect(screen.queryByText("Форма входа")).not.toBeInTheDocument();
    });

    it("switches back to login form", async () => {
      const user = userEvent.setup();

      render(<AuthPopupComponent onClose={onClose} />);

      await user.click(
        screen.getByRole("button", { name: "Перейти к регистрации" }),
      );

      await user.click(
        screen.getByRole("button", { name: "Перейти ко входу" }),
      );

      expect(
        screen.getByRole("heading", { name: "Вход в Nexora" }),
      ).toBeInTheDocument();

      expect(screen.getByText("Форма входа")).toBeInTheDocument();
    });
  });

  describe("closing", () => {
    it("calls onClose when close button is clicked", async () => {
      const user = userEvent.setup();

      render(<AuthPopupComponent onClose={onClose} />);

      await user.click(screen.getByRole("button", { name: "Закрыть" }));

      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("calls onClose when backdrop is clicked", () => {
      const { container } = render(<AuthPopupComponent onClose={onClose} />);

      const backdrop = container.firstChild as HTMLElement;

      fireEvent.mouseDown(backdrop);

      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("does not call onClose when dialog content is clicked", () => {
      render(<AuthPopupComponent onClose={onClose} />);

      fireEvent.mouseDown(screen.getByRole("dialog"));

      expect(onClose).not.toHaveBeenCalled();
    });

    it("calls onClose after successful login", async () => {
      const user = userEvent.setup();

      render(<AuthPopupComponent onClose={onClose} />);

      await user.click(screen.getByRole("button", { name: "Успешный вход" }));

      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("calls onClose after successful registration", async () => {
      const user = userEvent.setup();

      render(<AuthPopupComponent onClose={onClose} />);

      await user.click(
        screen.getByRole("button", { name: "Перейти к регистрации" }),
      );

      await user.click(
        screen.getByRole("button", { name: "Успешная регистрация" }),
      );

      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });
});
