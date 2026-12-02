import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/shared/lib/utils";

type DropdownRenderProps = {
  isOpen: boolean;
  toggle: () => void;
  close: () => void;
};

type DropdownProps = {
  trigger: (props: DropdownRenderProps) => ReactNode;
  children: (props: DropdownRenderProps) => ReactNode;
  align?: "left" | "right";
  contentClassName?: string;
  className?: string;
  openClassName?: string;
};

export function Dropdown({
  trigger,
  children,
  align = "right",
  contentClassName,
  className,
  openClassName,
}: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  function toggle() {
    setIsOpen((current) => !current);
  }

  function close() {
    setIsOpen(false);
  }

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        close();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isOpen]);

  const renderProps: DropdownRenderProps = {
    isOpen,
    toggle,
    close,
  };

  return (
    <div
      ref={dropdownRef}
      className={cn(
        "relative inline-flex items-center",
        className,
        isOpen && openClassName,
      )}
    >
      {trigger(renderProps)}

      {isOpen && (
        <div
          className={cn(
            "absolute top-full z-50 mt-2",
            align === "right" ? "right-0" : "left-0",
            contentClassName,
          )}
        >
          {children(renderProps)}
        </div>
      )}
    </div>
  );
}
