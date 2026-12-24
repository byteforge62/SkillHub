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
    <section className="border-b border-line">
      <div className="container-wide py-10 sm:py-14">
        <Link
          to="/tools"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-text-muted transition-colors hover:text-primary-strong"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          All tools
        </Link>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <GlassPill>
            <Wrench size={12} aria-hidden="true" className="text-primary-strong" />
            {category}
          </GlassPill>
          <GlassPill>Runs in your browser</GlassPill>
        </div>

        <h1 className="mt-4 max-w-3xl font-display text-[clamp(2rem,4vw,3rem)] font-semibold leading-[1.05] tracking-[-0.035em] text-text-primary">
          {title}
        </h1>

        <p className="text-lead mt-4 max-w-2xl">{description}</p>

        {usefulFor.length > 0 && (
          <div className="mt-5">
            <p className="text-[12.5px] font-medium text-text-muted">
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
