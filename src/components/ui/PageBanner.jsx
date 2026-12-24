import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import { cn } from "@/lib/cn";

/** Quiet chip for short labels and links inside a light masthead. */
export const GlassPill = ({ children, className }) => (
  <span
    className={cn(
      "inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-[12px] font-medium text-text-secondary",
      className,
    )}
  >
    {children}
  </span>
);

/** One count chip for the masthead stat row. */
export const BannerStat = ({ label, value }) => (
  <div className="inline-flex items-baseline gap-2 rounded-[8px] bg-background-subtle px-2.5 py-1.5 text-[12px] text-text-muted">
    <dt>{label}</dt>
    <dd className="font-semibold tabular-nums text-text-primary">{value}</dd>
  </div>
);

/**
 * Page masthead: a hairline rule under a large display title, quiet
 * metadata and actions. No card shell, no gradient, no glow — the title is
 * the strongest element and everything else sits on the chalk canvas.
 */
export const PageBanner = ({
  eyebrow,
  eyebrowIcon: EyebrowIcon,
  title,
  description,
  action,
  backTo,
  backLabel = "Back",
  className,
  children,
}) => (
  <section className={cn("border-b border-line pb-6", className)}>
    {backTo && (
      <Link
        to={backTo}
        className="mb-3 inline-flex w-fit items-center gap-1.5 text-[13px] font-medium text-text-muted transition-colors hover:text-primary-strong"
      >
        <ArrowLeft size={13} aria-hidden="true" />
        {backLabel}
      </Link>
    )}

    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 max-w-2xl">
        {eyebrow && (
          <p className="mb-2.5 flex items-center gap-2.5 text-[12.5px] font-medium text-text-muted">
            {EyebrowIcon ? (
              <EyebrowIcon
                size={14}
                aria-hidden="true"
                className="shrink-0 text-primary-strong"
              />
            ) : (
              <span className="accent-rule" aria-hidden="true" />
            )}
            {eyebrow}
          </p>
        )}

        <h1 className="font-display text-[30px] font-semibold leading-[1.08] tracking-[-0.03em] text-text-primary sm:text-[36px]">
          {title}
        </h1>

        {description && (
          <p className="mt-2.5 max-w-[62ch] text-[15px] leading-[1.65] text-text-secondary">
            {description}
          </p>
        )}
      </div>

      {action && <div className="shrink-0">{action}</div>}
    </div>

    {children}
  </section>
);

export default PageBanner;
