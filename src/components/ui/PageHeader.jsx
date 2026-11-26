import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import { cn } from "@/lib/cn";

/**
 * Workspace page heading. The title is the strongest element on the page;
 * the optional eyebrow is plain sentence-case context (breadcrumb or section)
 * introduced by a short emerald rule, never a decorative uppercase label.
 */
export const PageHeader = ({
  eyebrow,
  title,
  description,
  action,
  backTo,
  backLabel = "Back",
  className,
}) => (
  <header className={cn("flex flex-col gap-3", className)}>
    {backTo && (
      <Link
        to={backTo}
        className="inline-flex w-fit items-center gap-1.5 text-[13px] font-medium text-text-muted transition-colors hover:text-primary-strong"
      >
        <ArrowLeft size={13} aria-hidden="true" />
        {backLabel}
      </Link>
    )}

    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 max-w-2xl">
        {eyebrow && (
          <p className="mb-2 inline-flex items-center gap-2 text-[13px] text-text-muted">
            <span className="accent-rule" aria-hidden="true" />
            {eyebrow}
          </p>
        )}

        <h1 className="font-display text-[28px] font-bold leading-[1.15] tracking-[-0.032em] text-text-primary sm:text-[32px]">
          {title}
        </h1>

        {description && (
          <p className="mt-2.5 text-[15px] leading-[1.65] text-text-secondary">
            {description}
          </p>
        )}
      </div>

      {action && <div className="shrink-0 sm:pt-1">{action}</div>}
    </div>
  </header>
);

export default PageHeader;
