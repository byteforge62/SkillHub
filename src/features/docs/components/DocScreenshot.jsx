import { useEffect, useState } from "react";
import { ImageOff, Maximize2, X } from "lucide-react";

import { cn } from "@/lib/cn";

/**
 * Turns a served path like "/docs/dashboard-overview.png" into the place on
 * disk where the author should drop the real file: "/public/docs/...".
 */
const placeholderPathOf = (src) => {
  const file = String(src || "")
    .replace(/^\/+/, "")
    .replace(/^docs\//, "");

  return `/public/docs/${file}`;
};

const fileNameOf = (src) => String(src || "").split("/").pop() || "screenshot.png";

/**
 * A framed screenshot with an optional numbered annotation layer, a click-to-
 * zoom lightbox and an italic caption. When the PNG is missing it shows a
 * styled placeholder with the exact path to save the file to.
 */
export const DocScreenshot = ({
  src,
  alt = "",
  caption,
  description = "",
  annotations = [],
}) => {
  // Remember which src failed so a new src starts fresh without an effect.
  const [failedSrc, setFailedSrc] = useState(null);
  const [open, setOpen] = useState(false);
  const failed = failedSrc === src;

  useEffect(() => {
    if (!open) return undefined;

    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const ready = !failed;

  return (
    <figure className="not-prose my-7" data-doc-screenshot>
      {/* Browser-style frame */}
      <div
        className={cn(
          "overflow-hidden rounded-[14px] border border-line bg-surface shadow-[var(--shadow-card)]",
          failed && "border-dashed",
        )}
      >
        <div className="flex items-center gap-2 border-b border-line bg-background-subtle px-3.5 py-2">
          <span className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
            <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
            <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
          </span>
          <span className="ml-1 min-w-0 truncate rounded-[5px] border border-line bg-surface px-2 py-0.5 font-mono text-[10.5px] text-text-muted">
            {placeholderPathOf(src)}
          </span>
        </div>

        {failed ? (
          <div className="dot-grid flex flex-col items-center justify-center gap-2 bg-canvas px-5 py-10 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-text-muted">
              <ImageOff size={18} aria-hidden="true" />
            </span>
            <p className="mt-1 text-[13px] font-semibold text-text-primary">
              Screenshot needed
            </p>
            <p className="text-[12.5px] leading-5 text-text-secondary">
              Drop the image at{" "}
              <code className="rounded-[5px] border border-line bg-surface px-1.5 py-0.5 font-mono text-[11.5px] text-primary-strong">
                {placeholderPathOf(src)}
              </code>
            </p>
            {description && (
              <p className="mt-1 max-w-md text-[12.5px] leading-5 text-text-muted">
                What to capture: {description}
              </p>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={`Open larger view of ${alt || fileNameOf(src)}`}
            className="group relative block w-full cursor-zoom-in bg-canvas text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <img
              src={src}
              alt={alt}
              loading="lazy"
              onError={() => setFailedSrc(src)}
              className="block w-full"
            />

            {annotations.map((annotation, index) => {
              const number = annotation.number ?? index + 1;
              const x = annotation.x ?? 50;
              const y = annotation.y ?? 50;

              return (
                <span
                  key={`${number}-${annotation.label || index}`}
                  style={{ left: `${x}%`, top: `${y}%` }}
                  className="pointer-events-none absolute flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-primary text-[11px] font-bold text-on-primary shadow-[var(--shadow-md)]"
                >
                  {number}
                </span>
              );
            })}

            <span
              aria-hidden="true"
              className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full border border-line bg-surface/90 text-text-secondary opacity-0 shadow-[var(--shadow-sm)] transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
            >
              <Maximize2 size={13} />
            </span>
          </button>
        )}
      </div>

      {annotations.length > 0 && (
        <ol className="mt-3 grid gap-1.5 rounded-[10px] border border-line bg-surface px-3.5 py-3 sm:grid-cols-2">
          {annotations.map((annotation, index) => (
            <li
              key={`${annotation.number ?? index + 1}-legend`}
              className="flex items-start gap-2 text-[12.5px] leading-5 text-text-secondary"
            >
              <span className="mt-px flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-on-primary">
                {annotation.number ?? index + 1}
              </span>
              {annotation.label}
            </li>
          ))}
        </ol>
      )}

      {caption && (
        <figcaption className="mt-2.5 text-center text-[12.5px] italic leading-5 text-text-muted">
          {caption}
        </figcaption>
      )}

      {/* Lightbox */}
      {open && ready && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={alt || "Screenshot preview"}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-forest-deep/85 p-4 backdrop-blur-sm sm:p-8"
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close preview"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <X size={18} aria-hidden="true" />
          </button>

          <div
            onClick={(event) => event.stopPropagation()}
            className="max-h-full w-full max-w-[1100px] overflow-hidden rounded-[14px] border border-white/15 bg-surface shadow-[var(--shadow-2xl)]"
          >
            <img
              src={src}
              alt={alt}
              className="mx-auto max-h-[78vh] w-auto max-w-full object-contain"
            />
            {caption && (
              <p className="border-t border-line px-4 py-3 text-center text-[12.5px] italic text-text-muted">
                {caption}
              </p>
            )}
          </div>
        </div>
      )}
    </figure>
  );
};

export default DocScreenshot;
