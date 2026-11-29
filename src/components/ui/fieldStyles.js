import { cn } from "@/lib/cn";

/**
 * Form controls: 44px tall, 10px radius (the control step), white fill,
 * warm hairline border, emerald focus border + soft ring.
 */
export const fieldStyles = (error) =>
  cn(
    "w-full rounded-[10px] border bg-surface px-3.5 text-[14.5px] text-text-primary",
    "placeholder:text-text-muted",
    "transition-[border-color,box-shadow] duration-200",
    "focus:outline-none disabled:cursor-not-allowed disabled:bg-background-subtle disabled:text-text-muted",
    error
      ? "border-error focus:border-error focus:ring-2 focus:ring-error/15"
      : "border-line hover:border-border-strong focus:border-primary focus:ring-2 focus:ring-primary/15",
  );

export default fieldStyles;
