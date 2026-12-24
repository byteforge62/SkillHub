import { Link } from "react-router-dom";
import { ArrowLeft, Wrench } from "lucide-react";

import { GlassPill } from "@/components/ui/PageBanner";

export const ToolPageLayout = ({
  title,
  description,
  category,
  usefulFor = [],
  children,
}) => (
  <main>
    <section className="relative overflow-hidden border-b border-line bg-forest-deep text-text-on-dark">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-gradient-to-br from-[#08241c]/95 via-[#0b3025]/90 to-[#08241c]/80" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_90%_6%,rgba(63,201,163,0.22),transparent_58%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_6%_100%,rgba(251,146,60,0.12),transparent_55%)]" />
        <span className="architectural-grid absolute inset-0" />
      </div>

      <div className="container-wide relative py-10 sm:py-14">
        <Link
          to="/tools"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-text-on-dark-secondary transition-colors hover:text-white"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          All tools
        </Link>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <GlassPill>
            <Wrench size={12} aria-hidden="true" className="text-primary-light" />
            {category}
          </GlassPill>
          <GlassPill>Runs in your browser</GlassPill>
        </div>

        <h1 className="mt-4 max-w-3xl font-display text-[clamp(1.9rem,4vw,2.9rem)] font-bold leading-[1.05] tracking-[-0.04em] text-white">
          {title}
        </h1>

        <p className="text-lead-on-dark mt-4 max-w-2xl">{description}</p>

        {usefulFor.length > 0 && (
          <div className="mt-5">
            <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-text-on-dark-muted">
              Useful for
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {usefulFor.map((item) => (
                <GlassPill key={item}>{item}</GlassPill>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>

    <section className="container-wide py-10 sm:py-14">{children}</section>
  </main>
);

export default ToolPageLayout;
