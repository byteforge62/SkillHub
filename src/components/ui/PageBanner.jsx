import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import { cn } from "@/lib/cn";

/** Frosted pill for short labels and links on the dark forest banner. */
export const GlassPill = ({ children, className }) => (
  <span
    className={cn(
      "inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11.5px] font-medium text-text-on-dark backdrop-blur",
      className,
    )}
  >
    {children}
  </span>
);

/** One count chip for the banner stat row. */
export const BannerStat = ({ label, value }) => (
  <div className="inline-flex items-baseline gap-2 rounded-[8px] border border-white/15 bg-white/10 px-2.5 py-1.5 text-[12px] text-text-on-dark-secondary backdrop-blur">
    <dt>{label}</dt>
    <dd className="font-semibold tabular-nums text-white">{value}</dd>
  </div>
);

/**
 * Dark forest page banner, the same shell as the roadmap and skill path
 * headers: deep gradient, two soft radial glows, white display title and
 * frosted pills. Use children for stat rows, search forms or filters.
 */
export const PageBanner = ({
  eyebrow,
  eyebrowIcon: EyebrowIcon,
  title,
  description,
  action,
  backTo,
  backLabel = "Back",
  art,
  className,
  children,
}) => (
  <section
    className={cn(
      "relative overflow-hidden rounded-[14px] border border-line bg-forest-deep text-text-on-dark shadow-[var(--shadow-card)]",
      className,
    )}
  >
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <div className="absolute inset-0 bg-gradient-to-br from-[#08241c]/95 via-[#0b3025]/90 to-[#08241c]/80" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_90%_6%,rgba(63,201,163,0.22),transparent_58%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_6%_100%,rgba(251,146,60,0.12),transparent_55%)]" />
      {art}
    </div>

    <div className="relative px-5 py-5 sm:px-7 sm:py-6">
      {backTo && (
        <Link
          to={backTo}
          className="inline-flex w-fit items-center gap-1.5 text-[12.5px] font-medium text-text-on-dark-secondary transition-colors hover:text-white"
        >
          <ArrowLeft size={13} aria-hidden="true" />
          {backLabel}
        </Link>
      )}

      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0 max-w-2xl">
          {eyebrow && (
            <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-text-on-dark-secondary">
              {EyebrowIcon ? (
                <EyebrowIcon
                  size={13}
                  aria-hidden="true"
                  className="shrink-0 text-primary-light"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="accent-rule bg-primary-light"
                />
              )}
              {eyebrow}
            </p>
          )}

          <h1
            className={cn(
              "font-display text-[26px] font-bold leading-[1.15] tracking-[-0.03em] text-white sm:text-[30px]",
              eyebrow && "mt-1.5",
            )}
          >
            {title}
          </h1>

          {description && (
            <p className="mt-1.5 max-w-xl text-[13.5px] leading-[1.6] text-text-on-dark-secondary">
              {description}
            </p>
          )}
        </div>

        {action && <div className="shrink-0 md:pt-1">{action}</div>}
      </div>

      {children}
    </div>
  </section>
);

export default PageBanner;
