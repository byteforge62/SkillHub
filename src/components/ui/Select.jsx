import { forwardRef, useId } from "react";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/cn";
import { FieldShell } from "./Input";

/**
 * Design-system select: native `<select>` for keyboard and mobile behaviour,
 * shell and chevron from the same tokens as `Input`.
 */
export const Select = forwardRef(function Select(
  {
    id,
    label,
    error,
    hint,
    className,
    containerClassName,
    options = [],
    placeholder,
    disabled,
    children,
    ...props
  },
  ref,
) {
  const autoId = useId();
  const selectId = id || autoId;

  return (
    <FieldShell id={selectId} label={label} error={error} hint={hint}>
      <div className={cn("relative", containerClassName)}>
        <select
          ref={ref}
          id={selectId}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? `${selectId}-error` : hint ? `${selectId}-hint` : undefined
          }
          className={cn(
            "h-11 w-full appearance-none rounded-[10px] border bg-surface px-3.5 pr-10 text-[14.5px] text-text-primary",
            "transition-[border-color,box-shadow] duration-200 focus:outline-none",
            "disabled:cursor-not-allowed disabled:bg-background-subtle disabled:text-text-muted",
            error
              ? "border-error focus:border-error focus:ring-2 focus:ring-error/15"
              : "border-line hover:border-border-strong focus:border-primary focus:ring-2 focus:ring-primary/20",
            className,
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}

          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}

          {children}
        </select>

        <ChevronDown
          size={15}
          strokeWidth={1.9}
          aria-hidden="true"
          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-text-muted"
        />
      </div>
    </FieldShell>
  );
});

export default Select;
