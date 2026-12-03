import { cn } from "@/shared/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { CircleAlert, Eye, EyeOff } from "lucide-react";
import { useId, useState } from "react";

const inputVariants = cva(
  "flex w-full min-w-0 border bg-background text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
  {
    variants: {
      variant: {
        default:
          "border-input focus-visible:border-amber-400 focus-visible:ring-2 focus-visible:ring-amber-400/30",
        outline:
          "border-border bg-transparent focus-visible:border-amber-400 focus-visible:ring-2 focus-visible:ring-amber-400/30",
      },
      size: {
        default: "h-10 rounded-xl px-3 py-2",
        sm: "h-8 rounded-lg px-2.5 py-1.5 text-xs",
        lg: "h-12 rounded-xl px-4 py-3",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

type InputProps = Omit<React.ComponentProps<"input">, "size"> &
  VariantProps<typeof inputVariants> & {
    label?: string;
    error?: string;
  };

function Input({
  id,
  label,
  error,
  className,
  variant = "default",
  size = "default",
  type = "text",
  ...props
}: InputProps) {
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === "password";
  const inputType = isPassword && showPassword ? "text" : type;
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div className="relative w-full">
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium">
          {label}
        </label>
      )}

      <div className="relative">
        <input
          {...props}
          id={inputId}
          data-slot="input"
          type={inputType}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? errorId : props["aria-describedby"]}
          className={cn(
            inputVariants({ variant, size }),
            isPassword && "pr-10",
            className,
          )}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Скрыть пароль" : "Показать пароль"}
            className="absolute inset-y-0 right-3 flex items-center text-muted-foreground transition-colors hover:text-foreground"
          >
            {showPassword ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
          </button>
        )}
      </div>

      {error && (
        <p
          id={errorId}
          role="alert"
          className="absolute left-0 top-full z-10 mt-1 flex items-start gap-1.5 text-xs text-destructive"
        >
          <CircleAlert className="size-3.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

export { Input };
