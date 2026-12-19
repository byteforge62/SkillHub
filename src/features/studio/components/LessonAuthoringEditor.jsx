import { useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Bold,
  Code2,
  Eye,
  Globe,
  Heading2,
  ImagePlus,
  Italic,
  LayoutGrid,
  Link2,
  List,
  ListOrdered,
  MessageSquareQuote,
  Quote,
  Smile,
  Trash2,
  Type,
  Video,
} from "lucide-react";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { SUPPORTED_CODE_LANGUAGES } from "@/lib/syntax";
import { ContentBlock } from "@/features/learning/components/RichContent";
import { validateVisualScene } from "@/features/learning/components/visual/visualSceneUtils";
import LessonImportPanel from "./LessonImportPanel";
import VisualSceneEditor from "./VisualSceneEditor";
import {
  detectVideoSource,
  formatTimecode,
  parseTimecode,
} from "@/features/learning/utils/videoEmbed";

const fieldClass =
  "h-10 w-full rounded-xl border border-line bg-background px-3 text-[13px] text-text-primary shadow-[inset_0_1px_2px_rgba(16,35,27,0.04)] transition-colors placeholder:text-text-muted hover:border-border-strong focus:border-primary focus:bg-surface focus:outline-none focus:ring-4 focus:ring-primary/10";

const BLOCK_TYPES = [
  { type: "text", label: "Text", icon: Type },
  { type: "code", label: "Code", icon: Code2 },
  { type: "video", label: "Video", icon: Video },
  { type: "image", label: "Image", icon: ImagePlus },
  { type: "callout", label: "Callout", icon: MessageSquareQuote },
  { type: "visual", label: "Flow chart", icon: LayoutGrid },
];

const CALLOUT_VARIANTS = [
  { value: "note", label: "Note" },
  { value: "tip", label: "Tip" },
  { value: "warning", label: "Warning" },
  { value: "important", label: "Important" },
  { value: "key", label: "Key concept" },
  { value: "example", label: "Example" },
  { value: "summary", label: "Summary" },
];

const EMOJIS = [
  "💡", "✅", "⚠️", "🎯", "🚀", "📌", "🔍", "🧠",
  "⚙️", "🧪", "📦", "🔗", "⭐", "🐛", "🔥", "📝",
  "👉", "🙌", "🤝", "⏱️", "📊", "🧭", "🛠️", "🎉",
];

let blockKeySeed = 0;
const nextKey = () => {
  blockKeySeed += 1;
  return `block-${blockKeySeed}`;
};

const newBlock = (type) => {
  const base = { key: nextKey(), type };

  switch (type) {
    case "code":
      return { ...base, language: "javascript", code: "" };
    case "video":
      return { ...base, url: "", title: "", thumbnail: "", start: "", end: "" };
    case "image":
      return { ...base, url: "", alt: "", caption: "" };
    case "callout":
      return { ...base, variant: "note", title: "", content: "" };
    case "visual":
      return { ...base, scene: null };
    default:
      return { ...base, content: "" };
  }
};

/* ---------------------------------------------------------------
   Existing lesson → editable draft
   --------------------------------------------------------------- */

const LINKED_TYPES = ["resource", "quiz", "tool"];

const toEditableBlocks = (lesson) => {
  const source = Array.isArray(lesson?.blocks)
    ? [...lesson.blocks].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    : [];

  const blocks = source.map((block) => {
    const data = block.data || {};

    switch (block.type) {
      case "code":
        return {
          key: nextKey(),
          type: "code",
          language: data.language || "javascript",
          code: data.code || "",
        };
      case "video":
        return {
          key: nextKey(),
          type: "video",
          url: data.url || "",
          title: data.title || "",
          thumbnail: data.thumbnail || "",
          // Stored as seconds, edited as timecodes so the author reads "14:20".
          start:
            typeof data.startSeconds === "number"
              ? formatTimecode(data.startSeconds)
              : "",
          end:
            typeof data.endSeconds === "number"
              ? formatTimecode(data.endSeconds)
              : "",
        };
      case "image":
        return {
          key: nextKey(),
          type: "image",
          url: data.url || "",
          alt: data.alt || "",
          caption: data.caption || "",
        };
      case "callout":
        return {
          key: nextKey(),
          type: "callout",
          variant: data.variant || "note",
          title: data.title || "",
          content: data.content || "",
        };
      case "text":
        return { key: nextKey(), type: "text", content: data.content || "" };
      case "visual":
        return { key: nextKey(), type: "visual", scene: data || null };
      default:
        return {
          key: nextKey(),
          type: block.type,
          linked: LINKED_TYPES.includes(block.type),
          originalData: data,
        };
    }
  });

  return blocks.length > 0 ? blocks : [newBlock("text")];
};

const buildPayload = ({
  title,
  description,
  minutes,
  isPreview,
  blocks,
  visualScene,
}) => ({
  title: title.trim(),
  description: description.trim(),
  duration: Math.max(0, Math.round(Number(minutes) || 0)),
  isPreview: Boolean(isPreview),
  // null is the explicit "no visual" value, so clearing a scene persists.
  visualScene: visualScene ?? null,
  blocks: blocks
    .map((block) => {
      if (block.linked) {
        return { type: block.type, data: block.originalData };
      }
      if (block.type === "code") {
        return { type: "code", data: { language: block.language, code: block.code } };
      }
      if (block.type === "video") {
        const startSeconds = parseTimecode(block.start);
        const endSeconds = parseTimecode(block.end);

        return {
          type: "video",
          data: {
            url: block.url.trim(),
            provider: detectVideoSource(block.url).provider,
            title: block.title.trim(),
            thumbnail: block.thumbnail.trim(),
            ...(startSeconds !== null ? { startSeconds } : {}),
            ...(endSeconds !== null ? { endSeconds } : {}),
          },
        };
      }
      if (block.type === "image") {
        return {
          type: "image",
          data: {
            url: block.url.trim(),
            alt: block.alt.trim(),
            caption: block.caption.trim(),
          },
        };
      }
      if (block.type === "callout") {
        return {
          type: "callout",
          data: {
            variant: block.variant,
            title: block.title.trim(),
            content: block.content,
          },
        };
      }
      if (block.type === "visual") {
        return { type: "visual", data: block.scene };
      }
      return { type: "text", data: { content: block.content } };
    })
    .map((block, index) => ({ ...block, order: index + 1 })),
});

/* ---------------------------------------------------------------
   Markdown toolbar
   --------------------------------------------------------------- */

const TOOLBAR = [
  { label: "Heading", icon: Heading2, before: "## ", after: "" },
  { label: "Bold", icon: Bold, before: "**", after: "**" },
  { label: "Italic", icon: Italic, before: "*", after: "*" },
  { label: "Bulleted list", icon: List, before: "- ", after: "" },
  { label: "Numbered list", icon: ListOrdered, before: "1. ", after: "" },
  { label: "Link", icon: Link2, before: "[", after: "](https://)" },
  { label: "Inline code", icon: Code2, before: "`", after: "`" },
  { label: "Code block", icon: Code2, before: "\n```\n", after: "\n```\n" },
  { label: "Quote", icon: Quote, before: "> ", after: "" },
];

const MarkdownField = ({ value, onChange, placeholder, rows }) => {
  const ref = useRef(null);
  const [emojiOpen, setEmojiOpen] = useState(false);

  const insert = (before, after = "") => {
    const node = ref.current;
    if (!node) {
      onChange(`${value}${before}${after}`);
      return;
    }

    const start = node.selectionStart ?? value.length;
    const end = node.selectionEnd ?? value.length;
    const selected = value.slice(start, end);
    const nextValue = `${value.slice(0, start)}${before}${selected}${after}${value.slice(end)}`;

    onChange(nextValue);

    // Restore the caret around the inserted text after React re-renders.
    window.requestAnimationFrame(() => {
      node.focus();
      const caret = start + before.length + selected.length;
      node.setSelectionRange(caret, caret);
    });
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-1 rounded-t-xl border border-b-0 border-line bg-background px-2 py-1.5">
        {TOOLBAR.map((tool) => (
          <button
            key={tool.label}
            type="button"
            title={tool.label}
            aria-label={tool.label}
            onClick={() => insert(tool.before, tool.after)}
            className="flex h-7 w-7 items-center justify-center rounded-[6px] text-text-secondary transition-colors hover:bg-surface hover:text-primary-strong"
          >
            <tool.icon size={13} aria-hidden="true" />
          </button>
        ))}

        <span className="mx-1 h-4 w-px bg-line" aria-hidden="true" />

        <div className="relative">
          <button
            type="button"
            title="Insert emoji"
            aria-label="Insert emoji"
            aria-expanded={emojiOpen}
            onClick={() => setEmojiOpen((open) => !open)}
            className="flex h-7 w-7 items-center justify-center rounded-[6px] text-text-secondary transition-colors hover:bg-surface hover:text-primary-strong"
          >
            <Smile size={13} aria-hidden="true" />
          </button>

          {emojiOpen && (
            <div className="absolute left-0 top-full z-20 mt-1 grid w-[236px] grid-cols-8 gap-0.5 rounded-[10px] border border-line bg-surface p-1.5 shadow-[var(--shadow-lg)]">
              {EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  aria-label={`Insert ${emoji}`}
                  onClick={() => {
                    insert(emoji);
                    setEmojiOpen(false);
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded-[5px] text-[15px] hover:bg-sage"
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}
        </div>

        <span className="ml-auto pr-1 text-[11px] text-text-muted">Markdown</span>
      </div>

      <textarea
        ref={ref}
        className={cn(
          "w-full resize-y rounded-b-xl border border-line bg-surface px-3.5 py-3 text-[13px] leading-6 text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10",
        )}
        rows={rows}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
};

/* ---------------------------------------------------------------
   Block editors
   --------------------------------------------------------------- */

const BlockFields = ({ block, onChange }) => {
  const set = (patch) => onChange({ ...block, ...patch });

  if (block.linked) {
    return (
      <div className="rounded-[10px] border border-line bg-sage/50 p-4">
        <p className="text-[13px] font-medium text-text-primary">
          Linked {block.type} block
        </p>
        <p className="mt-1 text-[12.5px] leading-6 text-text-muted">
          This block points at existing {block.type} content and is kept as-is.
          Edit it from its own module, or remove it if it no longer belongs here.
        </p>
      </div>
    );
  }

  switch (block.type) {
    case "code":
      return (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-[160px_minmax(0,1fr)]">
            <label className="block">
              <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-text-muted">Language</span>
              <select
                className={cn(fieldClass, "mt-1.5")}
                value={block.language}
                onChange={(event) => set({ language: event.target.value })}
              >
                {SUPPORTED_CODE_LANGUAGES.map((language) => (
                  <option key={language} value={language}>
                    {language}
                  </option>
                ))}
              </select>
            </label>

            <p className="self-end pb-2 text-[12px] leading-5 text-text-muted">
              Indentation and line breaks are stored exactly as typed.
            </p>
          </div>

          <textarea
            className={cn(fieldClass, "h-48 resize-y py-2.5 font-mono text-[12.5px] leading-6")}
            value={block.code}
            spellCheck={false}
            onChange={(event) => set({ code: event.target.value })}
            placeholder={"const total = items.reduce((sum, item) => sum + item.price, 0);"}
          />
        </div>
      );

    case "video": {
      const startSeconds = block.start.trim() ? parseTimecode(block.start) : null;
      const endSeconds = block.end.trim() ? parseTimecode(block.end) : null;
      const rangeInvalid =
        (startSeconds !== null && endSeconds !== null && endSeconds <= startSeconds) ||
        (startSeconds === null && endSeconds !== null);
      const source = detectVideoSource(block.url, {
        startSeconds: rangeInvalid ? null : startSeconds,
        endSeconds: rangeInvalid ? null : endSeconds,
      });

      return (
        <div className="space-y-3">
          <label className="block">
            <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-text-muted">Video URL</span>
            <input
              className={cn(fieldClass, "mt-1.5")}
              value={block.url}
              onChange={(event) => set({ url: event.target.value })}
              placeholder="https://www.youtube.com/watch?v=… or https://vimeo.com/…"
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-text-muted">
                Start at (optional)
              </span>
              <input
                className={cn(fieldClass, "mt-1.5 tabular-nums")}
                value={block.start}
                onChange={(event) => set({ start: event.target.value })}
                placeholder="14:20"
                inputMode="numeric"
                maxLength={9}
              />
            </label>

            <label className="block">
              <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-text-muted">
                Stop at (optional)
              </span>
              <input
                className={cn(fieldClass, "mt-1.5 tabular-nums")}
                value={block.end}
                onChange={(event) => set({ end: event.target.value })}
                placeholder="28:10"
                inputMode="numeric"
                maxLength={9}
              />
            </label>
          </div>

          {(block.start.trim() || block.end.trim()) && (
            <p className="text-[11.5px] leading-5 text-text-muted">
              mm:ss or h:mm:ss. Learners start at the clip and stop at its end;
              the player is never rewound to the beginning of the upload.
            </p>
          )}

          {rangeInvalid && (
            <p className="text-[12.5px] text-error" role="alert">
              The clip needs a start time, and the end must come after it.
            </p>
          )}

          {block.url.trim() && (
            <div
              className={cn(
                "rounded-[10px] border px-3.5 py-2.5 text-[12.5px] leading-6",
                source.embeddable
                  ? "border-primary/25 bg-mint/50 text-primary-strong"
                  : "border-warning/30 bg-warning-soft text-warning",
              )}
              role="status"
            >
              {source.embeddable
                ? source.rangeLabel
                  ? `Detected ${source.providerLabel}. Learners watch ${source.rangeLabel}.`
                  : `Detected ${source.providerLabel}. The video will play inside the lesson.`
                : source.message}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-text-muted">
                Video title (optional)
              </span>
              <input
                className={cn(fieldClass, "mt-1.5")}
                value={block.title}
                onChange={(event) => set({ title: event.target.value })}
                placeholder="Shown under the player"
                maxLength={200}
              />
            </label>

            <label className="block">
              <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-text-muted">
                Poster image URL (optional)
              </span>
              <input
                className={cn(fieldClass, "mt-1.5")}
                value={block.thumbnail}
                onChange={(event) => set({ thumbnail: event.target.value })}
                placeholder="https://…"
              />
            </label>
          </div>

          {block.url.trim() && (
            <div>
              <p className="mb-1.5 text-[12px] font-medium text-text-muted">Preview</p>
              <ContentBlock
                block={{
                  type: "video",
                  data: {
                    url: block.url,
                    title: block.title,
                    thumbnail: block.thumbnail,
                    ...(rangeInvalid
                      ? {}
                      : {
                          ...(startSeconds !== null ? { startSeconds } : {}),
                          ...(endSeconds !== null ? { endSeconds } : {}),
                        }),
                  },
                }}
              />
            </div>
          )}
        </div>
      );
    }

    case "image":
      return (
        <div className="space-y-3">
          <label className="block">
            <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-text-muted">Image URL</span>
            <input
              className={cn(fieldClass, "mt-1.5")}
              value={block.url}
              onChange={(event) => set({ url: event.target.value })}
              placeholder="https://…"
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-text-muted">
                Alt text (required for accessibility)
              </span>
              <input
                className={cn(fieldClass, "mt-1.5")}
                value={block.alt}
                onChange={(event) => set({ alt: event.target.value })}
                maxLength={200}
              />
            </label>

            <label className="block">
              <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-text-muted">Caption</span>
              <input
                className={cn(fieldClass, "mt-1.5")}
                value={block.caption}
                onChange={(event) => set({ caption: event.target.value })}
                maxLength={300}
              />
            </label>
          </div>

          {block.url.trim() && (
            <ContentBlock block={{ type: "image", data: block }} />
          )}
        </div>
      );

    case "callout":
      return (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-text-muted">Kind</span>
              <select
                className={cn(fieldClass, "mt-1.5")}
                value={block.variant}
                onChange={(event) => set({ variant: event.target.value })}
              >
                {CALLOUT_VARIANTS.map((variant) => (
                  <option key={variant.value} value={variant.value}>
                    {variant.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-text-muted">
                Title (optional)
              </span>
              <input
                className={cn(fieldClass, "mt-1.5")}
                value={block.title}
                onChange={(event) => set({ title: event.target.value })}
                maxLength={150}
              />
            </label>
          </div>

          <MarkdownField
            value={block.content}
            onChange={(content) => set({ content })}
            rows={5}
            placeholder="Keep this short — one idea per callout."
          />
        </div>
      );

    case "visual":
      return (
        <div className="space-y-3">
          <VisualSceneEditor value={block.scene} onChange={(scene) => set({ scene })} />
        </div>
      );

    default:
      return (
        <MarkdownField
          value={block.content}
          onChange={(content) => set({ content })}
          rows={12}
          placeholder={
            "## Why this matters\n\nWrite in **Markdown** — headings, lists, `inline code`,\n\n```js\nconst example = true;\n```\n\nand emoji all render for learners."
          }
        />
      );
  }
};

/* ---------------------------------------------------------------
   Editor
   --------------------------------------------------------------- */

const LessonAuthoringEditor = ({
  lesson,
  onSubmit,
  onCancel,
  isSaving,
  submitLabel = "Save lesson",
}) => {
  const initial = useMemo(() => toEditableBlocks(lesson), [lesson]);
  const [title, setTitle] = useState(lesson?.title || "");
  const [description, setDescription] = useState(lesson?.description || "");
  const [minutes, setMinutes] = useState(String(lesson?.duration ?? 10));
  const [isPreview, setIsPreview] = useState(Boolean(lesson?.isPreview));
  const [blocks, setBlocks] = useState(initial);
  const [visualScene, setVisualScene] = useState(lesson?.visualScene ?? null);
  const [activeKey, setActiveKey] = useState(initial[0]?.key || null);
  const [showPreview, setShowPreview] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [error, setError] = useState("");

  const activeBlock = blocks.find((block) => block.key === activeKey) || blocks[0];

  const updateBlock = (key, next) =>
    setBlocks((previous) => previous.map((block) => (block.key === key ? next : block)));

  const moveBlock = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= blocks.length) return;

    setBlocks((previous) => {
      const next = [...previous];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const removeBlock = (key) => {
    setBlocks((previous) => {
      const next = previous.filter((block) => block.key !== key);
      if (next.length === 0) {
        const replacement = newBlock("text");
        setActiveKey(replacement.key);
        return [replacement];
      }
      if (key === activeKey) setActiveKey(next[0].key);
      return next;
    });
  };

  const addBlock = (type) => {
    const block = newBlock(type);
    setBlocks((previous) => [...previous, block]);
    setActiveKey(block.key);
    setShowPreview(false);
  };

  /**
   * Fills the form from a source on the web. The imported text becomes one
   * Markdown block; a draft that already has content keeps it and receives the
   * source as an extra block, so importing never silently discards writing.
   */
  const applyImportedDraft = (draft) => {
    if (!draft) return;

    setTitle(String(draft.title || "").slice(0, 200));
    setDescription(String(draft.description || "").slice(0, 1000));
    setMinutes(String(draft.durationMinutes ?? 10));

    const imported = { ...newBlock("text"), content: String(draft.content || "") };

    setBlocks((previous) => {
      const written = previous.filter(
        (block) => String(block.content || block.code || block.url || "").trim() !== "",
      );

      return written.length > 0 ? [...written, imported] : [imported];
    });

    setActiveKey(imported.key);
    setShowPreview(false);
    setImportOpen(false);
    setError("");
  };

  const submit = (event) => {
    event.preventDefault();

    if (title.trim().length < 2) {
      setError("Give the lesson a title of at least 2 characters.");
      return;
    }

    for (const block of blocks) {
      if (block.linked) continue;

      if (block.type === "text" && !block.content.trim()) {
        setError("Every text block needs content. Remove it if you don't need it.");
        return;
      }
      if (block.type === "code" && !block.code.trim()) {
        setError("A code block needs some code.");
        return;
      }
      if (block.type === "video") {
        if (!block.url.trim()) {
          setError("A video block needs a URL.");
          return;
        }

        const startSeconds = block.start.trim() ? parseTimecode(block.start) : null;
        const endSeconds = block.end.trim() ? parseTimecode(block.end) : null;

        if (block.start.trim() && startSeconds === null) {
          setError("The start time is not a valid timecode. Use mm:ss or h:mm:ss.");
          return;
        }
        if (block.end.trim() && endSeconds === null) {
          setError("The end time is not a valid timecode. Use mm:ss or h:mm:ss.");
          return;
        }
        if (endSeconds !== null && startSeconds === null) {
          setError("Set a start time before an end time.");
          return;
        }
        if (startSeconds !== null && endSeconds !== null && endSeconds <= startSeconds) {
          setError("The end time must come after the start time.");
          return;
        }
      }
      if (block.type === "image" && !block.url.trim()) {
        setError("An image block needs an image URL.");
        return;
      }
      if (block.type === "callout" && !block.content.trim()) {
        setError("A callout needs content.");
        return;
      }
      if (block.type === "visual" && !block.scene) {
        setError("A flow chart block needs a diagram. Use the central store or build one.");
        return;
      }
    }

    if (visualScene) {
      const sceneError = validateVisualScene(visualScene);
      if (sceneError) {
        setError(sceneError);
        return;
      }
    }

    setError("");
    onSubmit(
      buildPayload({ title, description, minutes, isPreview, blocks, visualScene }),
    );
  };

  const previewBlocks = buildPayload({
    title,
    description,
    minutes,
    isPreview,
    blocks,
    visualScene,
  }).blocks;

  return (
    <form onSubmit={submit} className="mt-3 space-y-4">
      <div className="rounded-2xl border border-line bg-background/50 p-3.5 sm:p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11.5px] text-text-muted">
          Write the lesson yourself, or start from a source on the web.
        </p>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          iconLeft={Globe}
          onClick={() => setImportOpen((open) => !open)}
        >
          {importOpen ? "Hide import" : "Import from the web"}
        </Button>
      </div>

      {importOpen && <LessonImportPanel onApply={applyImportedDraft} />}

      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_120px_150px]">
        <label className="block">
          <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-text-muted">Lesson title</span>
          <input
            className={cn(fieldClass, "mt-1.5")}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={200}
            placeholder="e.g. Reading a stack trace"
          />
        </label>

        <label className="block">
          <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-text-muted">Minutes</span>
          <input
            type="number"
            min={0}
            className={cn(fieldClass, "mt-1.5 tabular-nums")}
            value={minutes}
            onChange={(event) => setMinutes(event.target.value)}
          />
        </label>

        <label className="block">
          <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-text-muted">Free preview</span>
          <select
            className={cn(fieldClass, "mt-1.5")}
            value={isPreview ? "yes" : "no"}
            onChange={(event) => setIsPreview(event.target.value === "yes")}
          >
            <option value="no">No</option>
            <option value="yes">Yes</option>
          </select>
        </label>
      </div>

      <label className="mt-3 block">
        <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-text-muted">Summary</span>
        <textarea
          className={cn(fieldClass, "mt-1.5 h-20 resize-y py-2.5")}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          maxLength={1000}
          placeholder="One line under the lesson title"
        />
      </label>
      </div>

      <div className="rounded-2xl border border-line bg-background/50 p-3.5 sm:p-4">
      <div className="grid gap-4">
        {/* Outline */}
        <div className="rounded-xl border border-line bg-surface p-2.5 shadow-[var(--shadow-xs)]">
          <p className="px-1.5 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-text-muted">
            Lesson blocks
          </p>

          <ul className="space-y-1">
            {blocks.map((block, index) => (
              <li key={block.key}>
                <div
                  className={cn(
                    "flex items-center gap-1 rounded-[7px] px-1.5 py-1.5",
                    block.key === activeBlock?.key ? "bg-mint/70" : "hover:bg-sage/70",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setActiveKey(block.key)}
                    className="min-w-0 flex-1 truncate text-left text-[12.5px] font-medium text-text-primary"
                  >
                    <span className="mr-1 text-[11px] tabular-nums text-text-muted">
                      {index + 1}.
                    </span>
                    {block.type === "text"
                      ? block.content.trim().split("\n")[0].slice(0, 34) || "Text"
                      : block.type}
                  </button>

                  <button
                    type="button"
                    aria-label={`Move block ${index + 1} up`}
                    disabled={index === 0}
                    onClick={() => moveBlock(index, -1)}
                    className="rounded-[5px] p-1 text-text-muted hover:bg-surface hover:text-primary-strong disabled:opacity-30"
                  >
                    <ArrowUp size={11} aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    aria-label={`Move block ${index + 1} down`}
                    disabled={index === blocks.length - 1}
                    onClick={() => moveBlock(index, 1)}
                    className="rounded-[5px] p-1 text-text-muted hover:bg-surface hover:text-primary-strong disabled:opacity-30"
                  >
                    <ArrowDown size={11} aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    aria-label={`Remove block ${index + 1}`}
                    onClick={() => removeBlock(block.key)}
                    className="rounded-[5px] p-1 text-text-muted hover:bg-error-soft hover:text-error"
                  >
                    <Trash2 size={11} aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-2 border-t border-border-subtle pt-2">
            <p className="px-1.5 pb-1 text-[11px] text-text-muted">Add a block</p>
            <div className="grid grid-cols-2 gap-1">
              {BLOCK_TYPES.map((type) => (
                <button
                  key={type.type}
                  type="button"
                  onClick={() => addBlock(type.type)}
                  className="flex items-center gap-1.5 rounded-lg border border-transparent px-2 py-2 text-[12px] font-medium text-text-secondary transition-colors hover:border-primary/20 hover:bg-sage hover:text-primary-strong"
                >
                  <type.icon size={12} aria-hidden="true" />
                  {type.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Active block / preview */}
        <div className="min-w-0">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-text-muted">
              {showPreview ? "Learner preview" : "Editing block"}
            </p>

            <button
              type="button"
              onClick={() => setShowPreview((open) => !open)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-[12px] font-medium text-text-secondary shadow-[var(--shadow-xs)] transition-colors hover:border-border-strong hover:text-primary-strong"
            >
              <Eye size={12} aria-hidden="true" />
              {showPreview ? "Edit" : "Preview"}
            </button>
          </div>

          {showPreview ? (
            <div className="max-h-[420px] space-y-4 overflow-y-auto rounded-xl border border-line bg-surface p-4">
              {previewBlocks.length === 0 ? (
                <p className="text-[13px] text-text-muted">Nothing to preview yet.</p>
              ) : (
                previewBlocks.map((block) => (
                  <ContentBlock key={`${block.type}-${block.order}`} block={block} />
                ))
              )}
            </div>
          ) : activeBlock ? (
            <div className="rounded-xl border border-line bg-surface p-3.5 shadow-[var(--shadow-xs)]">
              <BlockFields
                block={activeBlock}
                onChange={(next) => updateBlock(activeBlock.key, next)}
              />
            </div>
          ) : (
            <p className="text-[13px] text-text-muted">Add a block to start writing.</p>
          )}

          <p className="mt-2 text-[11.5px] leading-5 text-text-muted">
            Tip: start a line with <code className="lesson-inline-code">#</code> for a heading,
            wrap text in <code className="lesson-inline-code">**</code> for bold, and use
            triple backticks for a code fence.
          </p>
        </div>
      </div>

      </div>

      <div className="rounded-2xl border border-line bg-background/50 p-3.5 sm:p-4">
        <VisualSceneEditor value={visualScene} onChange={setVisualScene} />
      </div>

      {error && (
        <p
          className="flex items-center gap-2 rounded-xl border border-error/20 bg-error-soft px-3 py-2.5 text-[12px] font-medium text-error"
          role="alert"
        >
          <AlertCircle size={14} aria-hidden="true" />
          {error}
        </p>
      )}

      <div className="sticky bottom-0 z-10 -mx-4 -mb-4 flex flex-wrap items-center justify-end gap-2 border-t border-line bg-surface/95 px-4 py-3 backdrop-blur">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="sm" loading={isSaving}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
};

export default LessonAuthoringEditor;
