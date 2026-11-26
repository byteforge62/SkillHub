import { cn } from "@/lib/cn";

const variantStyles = {
  sage: "bg-sage text-primary-strong",
  forest: "bg-primary text-on-primary",
  outline: "border border-line bg-surface text-text-secondary",
  glass: "border border-line bg-surface/80 text-text-secondary",
  soft: "bg-sage-100 text-primary-strong",
  warning: "bg-warning-soft text-warning",
  success: "bg-success-soft text-success",
  danger: "bg-error-soft text-error",
  neutral: "border border-line bg-surface text-text-muted",
  live: "bg-success-soft text-success",
  rating: "border border-line bg-surface text-text-primary",
};

const sizeStyles = {
  sm: "gap-1 px-1.5 py-0.5 text-[11.5px]",
  md: "gap-1.5 px-2 py-0.5 text-[12px]",
  lg: "gap-1.5 px-2.5 py-1 text-[12.5px]",
};

/**
 * Metadata tag. Deliberately a soft-cornered label rather than a pill — pills
 * are reserved for avatars and status dots so tags stay subordinate to titles.
 */
export const Badge = ({
  children,
  className,
  variant = "sage",
  size = "md",
  dot = false,
  icon: Icon,
  ...props
}) => (
  <span
    className={cn(
      "inline-flex items-center rounded-[6px] font-medium leading-[1.45]",
      variantStyles[variant] ?? variantStyles.sage,
      sizeStyles[size] ?? sizeStyles.md,
      className,
    )}
    {...props}
  >
    {dot && (
      <span
        className="h-1.5 w-1.5 rounded-full bg-current"
        aria-hidden="true"
      />
    )}
    {Icon && <Icon size={11} strokeWidth={2} aria-hidden="true" />}
    {children}
  </span>
);

export const PillBadge = Badge;

export default Badge;
