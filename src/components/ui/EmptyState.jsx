import { cn } from "@/lib/cn";

/**
 * Empty and error states. The icon is a plain inline mark rather than a tile,
 * so the title and the single action stay the focus.
 */
export const EmptyState = ({
  icon: Icon,
  title,
  description,
  action,
  className,
  tone = "default",
}) => (
  <div
    className={cn(
      "flex flex-col items-start gap-3 rounded-[12px] border border-line bg-surface px-6 py-10",
      tone === "error" && "border-error/30 bg-error-soft/40",
      className,
    )}
  >
    <span
      aria-hidden="true"
      className={cn("accent-rule", tone === "error" && "bg-error")}
    />

    {Icon && (
      <Icon
        size={20}
        strokeWidth={1.8}
        aria-hidden="true"
        className={tone === "error" ? "text-error" : "text-primary-strong"}
      />
    )}

    {title && (
      <h3 className="font-display text-[17px] font-semibold tracking-[-0.02em] text-text-primary">
        {title}
      </h3>
    )}

    {description && (
      <p className="max-w-lg text-[14px] leading-6 text-text-secondary">
        {description}
      </p>
    )}

    {action && <div className="mt-2">{action}</div>}
  </div>
);

export default EmptyState;
