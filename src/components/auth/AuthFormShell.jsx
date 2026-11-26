import { cn } from "@/lib/cn";

/**
 * The single form surface for sign in, register and recovery flows.
 * Keeps the card, heading rhythm and footer slot identical across pages.
 */
export const AuthFormShell = ({ title, subtitle, children, footer, className }) => (
  <div
    className={cn(
      "rounded-[16px] border border-line bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8",
      className,
    )}
  >
    <header>
      <span className="accent-rule" aria-hidden="true" />

      <h1 className="mt-3 font-display text-[27px] font-bold leading-[1.15] tracking-[-0.032em] text-text-primary sm:text-[30px]">
        {title}
      </h1>

      {subtitle && (
        <p className="mt-2 text-[14px] leading-6 text-text-secondary">{subtitle}</p>
      )}
    </header>

    <div className="mt-7">{children}</div>

    {footer && <div className="mt-6">{footer}</div>}
  </div>
);

export default AuthFormShell;
