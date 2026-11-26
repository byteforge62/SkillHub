import { cn } from "@/lib/cn";

const sizeStyles = {
  sm: "h-8 px-2.5 text-[12.5px]",
  md: "h-9 px-3 text-[13px]",
  lg: "h-10 px-4 text-[13.5px]",
};

/**
 * Segmented filter control. Used for category and status filters where the
 * options are equal-weight views of the same list.
 *
 * items: [{ value, label, count?, icon? }]
 */
export const Tabs = ({
  items = [],
  value,
  onChange,
  size = "md",
  className,
  ariaLabel = "View",
}) => {
  const handleKeyDown = (event) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;

    const index = items.findIndex((item) => item.value === value);
    if (index === -1) return;

    event.preventDefault();
    const offset = event.key === "ArrowRight" ? 1 : -1;
    const next = items[(index + offset + items.length) % items.length];
    if (next) onChange?.(next.value);
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
      className={cn(
        "inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-[10px] border border-line bg-surface p-0.5 no-scrollbar",
        className,
      )}
    >
      {items.map((item) => {
        const active = item.value === value;
        const Icon = item.icon;

        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange?.(item.value)}
            className={cn(
              "relative inline-flex shrink-0 items-center justify-center gap-1.5 rounded-[8px] font-medium transition-[background-color,color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
              sizeStyles[size] ?? sizeStyles.md,
              active
                ? "bg-mint text-primary-strong shadow-[inset_0_0_0_1px_rgba(11,107,82,0.10)]"
                : "text-text-secondary hover:bg-sage/70 hover:text-text-primary",
            )}
          >
            {Icon && <Icon size={13} strokeWidth={2} aria-hidden="true" />}
            {item.label}

            {item.count != null && (
              <span
                className={cn(
                  "text-[11px] font-semibold tabular-nums",
                  active ? "text-primary-strong" : "text-text-muted",
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default Tabs;
