import { useEffect, useRef, useState, type ReactNode } from "react";
import { FaEllipsisH } from "react-icons/fa";

export interface ActionMenuItem {
  key: string;
  label: string;
  icon?: ReactNode;
  danger?: boolean;
  onSelect: () => void;
}

interface ActionMenuProps {
  items: ActionMenuItem[];
  label?: string;
  variant?: "plain" | "outline";
  className?: string;
  align?: "left" | "right";
}

function ActionMenu({
  items,
  label = "More actions",
  variant = "plain",
  className = "",
  align = "right",
}: ActionMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointer = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("keydown", handleKey);
    containerRef.current
      ?.querySelector<HTMLButtonElement>('[role="menuitem"]')
      ?.focus();
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const triggerStyle =
    variant === "outline"
      ? "size-10 lg:size-auto lg:p-1.5 flex items-center justify-center rounded-full lg:rounded-lg border border-ui-border bg-ui-surface hover:border-ui-border-bold"
      : "size-10 lg:size-auto lg:p-1.5 flex items-center justify-center rounded-full lg:rounded-lg";

  return (
    <div ref={containerRef} className={`relative inline-flex ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        title={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`${triggerStyle} text-ui-text-muted hover:text-ui-text hover:bg-ui-hover transition-colors cursor-pointer`}
      >
        <FaEllipsisH size={11} />
      </button>
      {open && (
        <div
          role="menu"
          className={`absolute ${align === "left" ? "left-0" : "right-0"} top-full z-40 mt-1.5 min-w-44 rounded-xl border border-ui-border bg-ui-surface shadow-2xl p-1 flex flex-col gap-0.5`}
        >
          {items.map((item) => (
            <button
              key={item.key}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                item.onSelect();
              }}
              className={`w-full px-3 py-2.5 lg:py-1.5 rounded-lg text-left text-sm lg:text-xs xl:text-sm flex items-center gap-2 transition-colors cursor-pointer select-none hover:bg-ui-hover focus:outline-hidden focus:bg-ui-hover ${
                item.danger ? "text-ui-danger" : "text-ui-text"
              }`}
            >
              {item.icon && <span className="shrink-0">{item.icon}</span>}
              <span className="truncate">{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default ActionMenu;
