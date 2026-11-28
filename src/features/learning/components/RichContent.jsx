import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Check,
  CircleAlert,
  Copy,
  ExternalLink,
  FlaskConical,
  Info,
  KeyRound,
  Lightbulb,
  ListChecks,
  StickyNote,
  TriangleAlert,
  Video,
} from "lucide-react";
import { oneLight } from "react-syntax-highlighter/dist/esm/styles/prism";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";

import { cn } from "@/lib/cn";
import { normalizeCodeLanguage, SyntaxHighlighter } from "@/lib/syntax";
import { useTheme } from "@/app/providers/useTheme";
import { getSafeExternalUrl } from "./lessonBlockUtils";
import { detectVideoSource } from "../utils/videoEmbed";

/* ---------------------------------------------------------------
   Markdown
   --------------------------------------------------------------- */

const proseComponents = {
  // Block code is handled by CodeBlock so it gets a chrome bar and a copy
  // action; unwrap the default <pre> so we never nest pre elements.
  pre: ({ children }) => <>{children}</>,
  code: ({ className, children }) => {
    const text = String(children ?? "");
    const languageMatch = /language-([\w-]+)/.exec(className || "");
    const isBlock = Boolean(languageMatch) || text.includes("\n");

    if (!isBlock) {
      return <code className="lesson-inline-code">{children}</code>;
    }

    return (
      <CodeBlock
        code={text.replace(/\n$/, "")}
        language={languageMatch?.[1] || ""}
      />
    );
  },
  a: ({ href, children }) => {
    const safe = getSafeExternalUrl(href);
    if (!safe) return <span>{children}</span>;

    return (
      <a href={safe} target="_blank" rel="noopener noreferrer nofollow">
        {children}
      </a>
    );
  },
  img: ({ src, alt }) => {
    const safe = getSafeExternalUrl(src);
    if (!safe) return null;

    return <img src={safe} alt={alt || ""} loading="lazy" decoding="async" />;
  },
  table: ({ children }) => (
    <div className="lesson-table-wrap">
      <table>{children}</table>
    </div>
  ),
};

/**
 * Markdown is rendered without raw-HTML plugins, so embedded HTML is shown as
 * text instead of being executed. Emoji pass through untouched.
 */
export const Markdown = ({ children, className }) => {
  if (typeof children !== "string" || !children.trim()) return null;

  return (
    <div className={cn("lesson-prose", className)}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={proseComponents}>
        {children}
      </ReactMarkdown>
    </div>
  );
};

/* ---------------------------------------------------------------
   Code
   --------------------------------------------------------------- */

export const CodeBlock = ({ code, language, className }) => {
  const { resolvedTheme } = useTheme();
  const [copied, setCopied] = useState(false);
  const value = String(code ?? "");
  const label = language || "code";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard access can be denied; the code stays selectable.
    }
  };

  return (
    <div className={cn("lesson-code", className)}>
      <div className="lesson-code-bar">
        <span className="lesson-code-lang">{label}</span>
        <button
          type="button"
          onClick={copy}
          className="lesson-code-copy"
          aria-label={copied ? "Code copied" : "Copy code"}
        >
          {copied ? (
            <Check size={12} aria-hidden="true" />
          ) : (
            <Copy size={12} aria-hidden="true" />
          )}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      <SyntaxHighlighter
        language={normalizeCodeLanguage(label)}
        style={resolvedTheme === "dark" ? vscDarkPlus : oneLight}
        customStyle={{
          margin: 0,
          padding: "1rem 1.15rem",
          background: "transparent",
          fontSize: "13px",
          lineHeight: 1.75,
          overflowX: "auto",
        }}
        codeTagProps={{
          style: {
            fontFamily: "var(--font-mono)",
            whiteSpace: "pre",
          },
        }}
      >
        {value}
      </SyntaxHighlighter>
    </div>
  );
};

/* ---------------------------------------------------------------
   Video
   --------------------------------------------------------------- */

export const VideoEmbed = ({ data, title, className }) => {
  const source = detectVideoSource(data?.url, {
    startSeconds: data?.startSeconds,
    endSeconds: data?.endSeconds,
  });
  const heading = data?.title || title || "";
  const thumbnail =
    getSafeExternalUrl(data?.thumbnail) || source.thumbnail || null;

  if (!source.watchUrl) {
    return (
      <div className={cn("lesson-media-note", className)} role="status">
        <Video size={16} aria-hidden="true" />
        <p>{source.message || "This video link is not valid."}</p>
      </div>
    );
  }

  const usesIframe = source.provider === "youtube" || source.provider === "vimeo";

  return (
    <figure className={cn("lesson-video", className)}>
      <div className="lesson-video-frame" style={{ aspectRatio: source.aspectRatio }}>
        {usesIframe ? (
          <iframe
            src={source.embedUrl}
            title={heading || `${source.providerLabel} video`}
            loading="lazy"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
          />
        ) : source.provider === "direct" ? (
          <video controls preload="metadata" poster={thumbnail || undefined}>
            <source src={source.embedUrl} />
            Your browser cannot play this video file.
          </video>
        ) : (
          <div className="lesson-video-fallback">
            {thumbnail ? (
              <img src={thumbnail} alt="" loading="lazy" decoding="async" />
            ) : null}
            <div className="lesson-video-fallback-copy">
              <Video size={18} aria-hidden="true" />
              <p>
                {source.message ||
                  "This source cannot be embedded. Open it in a new tab to watch."}
              </p>
            </div>
          </div>
        )}
      </div>

      <figcaption className="lesson-video-caption">
        <span className="min-w-0">
          {heading && (
            <span className="block truncate font-medium text-text-primary">
              {heading}
            </span>
          )}
          <span className="flex flex-wrap items-center gap-x-1.5 text-[12px] text-text-muted">
            <span>{source.providerLabel}</span>
            {source.rangeLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-text-secondary tabular-nums">
                  {source.rangeLabel}
                </span>
              </>
            )}
          </span>
        </span>

        <a
          href={source.watchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 text-[12.5px] font-medium text-primary-strong hover:underline"
        >
          Open source
          <ExternalLink size={12} aria-hidden="true" />
        </a>
      </figcaption>
    </figure>
  );
};

/* ---------------------------------------------------------------
   Callouts
   --------------------------------------------------------------- */

const calloutVariants = {
  info: { label: "Note", icon: Info, tone: "info" },
  note: { label: "Note", icon: StickyNote, tone: "info" },
  tip: { label: "Tip", icon: Lightbulb, tone: "tip" },
  warning: { label: "Warning", icon: TriangleAlert, tone: "warning" },
  important: { label: "Important", icon: CircleAlert, tone: "warning" },
  key: { label: "Key concept", icon: KeyRound, tone: "key" },
  example: { label: "Example", icon: FlaskConical, tone: "example" },
  summary: { label: "Summary", icon: ListChecks, tone: "summary" },
};

export const Callout = ({ data, className }) => {
  const variant = calloutVariants[data?.variant] || calloutVariants.info;
  const Icon = variant.icon;

  return (
    <aside className={cn("lesson-callout", `lesson-callout-${variant.tone}`, className)}>
      <div className="lesson-callout-head">
        <Icon size={14} strokeWidth={2} aria-hidden="true" />
        <span>{data?.title || variant.label}</span>
      </div>
      {data?.content && <Markdown className="lesson-callout-body">{data.content}</Markdown>}
    </aside>
  );
};

/* ---------------------------------------------------------------
   Images
   --------------------------------------------------------------- */

const ImageBlock = ({ data }) => {
  const imageUrl = getSafeExternalUrl(data?.url);

  if (!imageUrl) {
    return (
      <div className="lesson-media-note" role="status">
        <CircleAlert size={15} aria-hidden="true" />
        <p>This image is unavailable.</p>
      </div>
    );
  }

  return (
    <figure className="lesson-figure">
      <img
        src={imageUrl}
        alt={data?.alt || ""}
        loading="lazy"
        decoding="async"
      />
      {data?.caption && <figcaption>{data.caption}</figcaption>}
    </figure>
  );
};

/* ---------------------------------------------------------------
   Dispatcher
   --------------------------------------------------------------- */

/**
 * Renders the blocks that carry authored content. Interactive blocks (quiz,
 * resource, tool) are handled by the caller because they own their own data
 * fetching. The authoring preview uses this same component, so published output
 * cannot drift from what the author reviewed.
 */
export const ContentBlock = ({ block }) => {
  if (!block) return null;

  switch (block.type) {
    case "text":
      return <Markdown>{block.data?.content}</Markdown>;
    case "code":
      return (
        <CodeBlock code={block.data?.code} language={block.data?.language} />
      );
    case "image":
      return <ImageBlock data={block.data} />;
    case "video":
      return <VideoEmbed data={block.data} />;
    case "callout":
      return <Callout data={block.data} />;
    default:
      return null;
  }
};

export default ContentBlock;
