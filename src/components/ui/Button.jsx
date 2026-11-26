import { forwardRef } from "react";
import { Loader2 } from "lucide-react";

import { cn } from "@/lib/cn";

/**
 * One button primitive for the whole product.
 *
 * Shape carries meaning: controls are 8–10px, hero CTAs 12px, and only true
 * circular targets (icon buttons) stay fully round. Primary is the only
 * brand-filled level; everything else recedes.
 */
const baseStyles =
  "group/button inline-flex select-none items-center justify-center whitespace-nowrap font-body text-[13.5px] font-medium leading-none tracking-[-0.006em] transition-[background-color,border-color,color,box-shadow,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas active:translate-y-px disabled:pointer-events-none";

const variantStyles = {
  primary:
    "border border-primary bg-primary text-on-primary shadow-[var(--shadow-xs)] hover:border-primary-hover hover:bg-primary-hover hover:shadow-[var(--shadow-brand)] active:bg-primary-pressed disabled:border-sage-deep disabled:bg-sage-deep disabled:text-text-muted disabled:shadow-none",
  secondary:
    "border border-line bg-surface text-text-primary hover:border-border-strong hover:bg-mint-soft disabled:border-border-subtle disabled:text-text-muted",
  tonal:
    "border border-transparent bg-primary-soft text-primary-strong hover:bg-primary-muted disabled:bg-sage disabled:text-text-muted",
  outline:
    "border border-border-strong bg-transparent text-text-primary hover:border-primary hover:bg-mint-soft disabled:border-border-subtle disabled:text-text-muted",
  icon:
    "border border-line bg-surface text-text-secondary hover:border-border-strong hover:bg-mint-soft hover:text-text-primary disabled:text-text-muted",
  ghost:
    "border border-transparent bg-transparent text-text-secondary hover:bg-sage hover:text-text-primary disabled:text-text-muted",
  danger:
    "border border-error bg-error text-white hover:bg-[#a93123] disabled:border-error/40 disabled:bg-error/40 disabled:text-white",
  onDark:
    "border border-white/25 bg-white/10 text-white hover:border-white/40 hover:bg-white/15",
  link: "h-auto border-0 bg-transparent p-0 text-primary-strong underline-offset-4 hover:underline",
};

const sizeStyles = {
  sm: "h-9 gap-2 px-3.5 text-[13px]",
  md: "h-10 gap-2 px-4",
  lg: "h-11 gap-2.5 px-5 text-[14.5px]",
  icon: "h-9 w-9 p-0",
};

const Button = forwardRef(function Button(
  {
    children,
    className,
    variant = "primary",
    size = "md",
    loading = false,
    disabled = false,
    fullWidth = false,
    iconLeft: IconLeft,
    iconRight: IconRight,
    as,
    type = "button",
    ...props
  },
  ref,
) {
  const Component = as || "button";
  const isNativeButton = Component === "button";

  const rounded =
    variant === "link"
      ? "rounded-none"
      : size === "icon" || variant === "icon"
        ? "rounded-full"
        : size === "lg"
          ? "rounded-[12px]"
          : size === "sm"
            ? "rounded-[8px]"
            : "rounded-[10px]";

  return (
    <Component
      ref={ref}
      {...(isNativeButton ? { type, disabled: disabled || loading } : {})}
      aria-busy={loading || undefined}
      aria-disabled={!isNativeButton && (disabled || loading) ? true : undefined}
      className={cn(
        baseStyles,
        rounded,
        variantStyles[variant] ?? variantStyles.primary,
        sizeStyles[size] ?? sizeStyles.md,
        variant === "link" && "h-auto p-0",
        fullWidth && "w-full",
        (disabled || loading) && "pointer-events-none",
        className,
      )}
      {...props}
    >
      {loading ? (
        <Loader2 size={15} className="animate-spin" aria-hidden="true" />
      ) : (
        IconLeft && <IconLeft size={15} strokeWidth={2} aria-hidden="true" />
      )}

      <span>{children}</span>

      {!loading && IconRight && (
        <IconRight
          size={15}
          strokeWidth={2}
          aria-hidden="true"
          className="transition-transform duration-150 group-hover/button:translate-x-0.5"
        />
      )}
    </Component>
  );
});

export default Button;
export { Button };
