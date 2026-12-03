import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Input } from "./input";

describe("Input", () => {
  describe("rendering", () => {
    it("renders an input element with the data-slot attribute", () => {
      render(<Input />);

      expect(screen.getByRole("textbox")).toHaveAttribute("data-slot", "input");
    });

    it("applies the default variant and size classes", () => {
      render(<Input />);

      const input = screen.getByRole("textbox");

      expect(input).toHaveClass("border-input", "h-10", "rounded-xl");
    });

    it("applies the outline variant and a custom size", () => {
      render(<Input variant="outline" size="lg" />);

      const input = screen.getByRole("textbox");

      expect(input).toHaveClass("border-border", "h-12", "rounded-xl");
    });

    it("merges a custom className with the variant classes", () => {
      render(<Input className="custom-class" />);

      const input = screen.getByRole("textbox");

      expect(input).toHaveClass("custom-class", "h-10");
    });

    it("forwards standard input props", () => {
      render(<Input placeholder="Type here" defaultValue="hello" />);

      const input = screen.getByPlaceholderText("Type here");

      expect(input).toHaveValue("hello");
    });
  });

  describe("label", () => {
    it("renders a label associated with the input", () => {
      render(<Input label="Email" />);

      const label = screen.getByText("Email");
      const input = screen.getByRole("textbox");

      expect(label).toBeInTheDocument();
      expect(label).toHaveAttribute("for", input.id);
    });

    it("uses a provided id for the label association", () => {
      render(<Input label="Email" id="email" />);

      expect(screen.getByText("Email")).toHaveAttribute("for", "email");
      expect(screen.getByRole("textbox")).toHaveAttribute("id", "email");
    });

    it("does not render a label when the label prop is absent", () => {
      const { container } = render(<Input />);

      expect(container.querySelector("label")).not.toBeInTheDocument();
    });
  });

  describe("error", () => {
    it("renders an error message and marks the input as invalid", () => {
      render(<Input label="Email" id="email" error="Email is required" />);

      const alert = screen.getByRole("alert");
      const input = screen.getByRole("textbox");

      expect(alert).toHaveTextContent("Email is required");
      expect(alert).toHaveAttribute("id", "email-error");
      expect(input).toHaveAttribute("aria-invalid", "true");
      expect(input).toHaveAttribute("aria-describedby", "email-error");
    });

    it("does not render an error message when the error prop is absent", () => {
      render(<Input />);

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(screen.getByRole("textbox")).not.toHaveAttribute("aria-invalid");
    });

    it("preserves a provided aria-describedby when there is no error", () => {
      render(<Input aria-describedby="help-text" />);

      expect(screen.getByRole("textbox")).toHaveAttribute(
        "aria-describedby",
        "help-text",
      );
    });
  });

  describe("password toggle", () => {
    it("toggles the password visibility", async () => {
      const user = userEvent.setup();
      const { container } = render(<Input type="password" />);

      const input = container.querySelector("input")!;

      expect(input).toHaveAttribute("type", "password");
      expect(
        container.querySelector("button")?.querySelector("svg"),
      ).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: "Показать пароль" }));

      expect(input).toHaveAttribute("type", "text");
      expect(
        screen.getByRole("button", { name: "Скрыть пароль" }),
      ).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: "Скрыть пароль" }));

      expect(input).toHaveAttribute("type", "password");
    });

    it("does not render the password toggle for non-password inputs", () => {
      const { container } = render(<Input type="text" />);

      expect(container.querySelector("button")).not.toBeInTheDocument();
    });
  });
});
