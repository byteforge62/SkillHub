import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Maximize2, Minus, Plus } from "lucide-react";

import { cn } from "@/lib/cn";

import { layoutGraph, legendTone } from "../roadmapGraph";

const clampScale = (value) => Math.min(1.6, Math.max(0.18, value));

const LEGEND_DOT = {
  recommended: "bg-primary",
  alternative: "bg-warning",
  flexible: "bg-border-strong",
};

const RENDER_ORDER = {
  section: 0,
  horizontal: 1,
  vertical: 2,
  paragraph: 3,
  label: 4,
  topic: 5,
  subtopic: 6,
};

/**
 * Interactive roadmap.sh graph. Nodes sit where roadmap.sh draws them and can
 * be clicked to mark them done. Drag the canvas to move, scroll to zoom.
 */
export const RoadmapGraph = ({ graph, done, onToggle }) => {
  const layout = useMemo(() => layoutGraph(graph), [graph]);
  const orderedNodes = useMemo(
    () =>
      [...layout.nodes].sort(
        (left, right) =>
          (RENDER_ORDER[left.kind] ?? 9) - (RENDER_ORDER[right.kind] ?? 9),
      ),
    [layout.nodes],
  );
  const containerRef = useRef(null);
  const [view, setView] = useState({ x: 12, y: 16, scale: 0.6 });
  const viewRef = useRef(view);
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef(null);

  const applyView = useCallback((next) => {
    viewRef.current = next;
    setView(next);
  }, []);

  const fit = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const width = el.clientWidth;
    if (!width) return;

    const fitWidth = (width - 24) / Math.max(layout.width, 1);
    const scale = clampScale(Math.min(fitWidth, 1));
    const scaledWidth = layout.width * scale;
    const x = scaledWidth <= width - 24 ? (width - scaledWidth) / 2 : 12;
    applyView({ x, y: 16, scale });
  }, [applyView, layout.width]);

  useEffect(() => {
    fit();
  }, [fit]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onWheel = (event) => {
      event.preventDefault();
      const rect = el.getBoundingClientRect();
      const px = event.clientX - rect.left;
      const py = event.clientY - rect.top;
      const current = viewRef.current;
      const factor = event.deltaY < 0 ? 1.12 : 1 / 1.12;
      const nextScale = clampScale(current.scale * factor);
      if (nextScale === current.scale) return;

      const worldX = (px - current.x) / current.scale;
      const worldY = (py - current.y) / current.scale;
      applyView({
        scale: nextScale,
        x: px - worldX * nextScale,
        y: py - worldY * nextScale,
      });
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [applyView]);

  const zoomBy = (factor) => {
    const el = containerRef.current;
    if (!el) return;
    const current = viewRef.current;
    const nextScale = clampScale(current.scale * factor);
    const cx = el.clientWidth / 2;
    const cy = el.clientHeight / 2;
    const worldX = (cx - current.x) / current.scale;
    const worldY = (cy - current.y) / current.scale;
    applyView({
      scale: nextScale,
      x: cx - worldX * nextScale,
      y: cy - worldY * nextScale,
    });
  };

  const handlePointerDown = (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (event.target.closest("button")) return;

    dragRef.current = {
      px: event.clientX,
      py: event.clientY,
      x: viewRef.current.x,
      y: viewRef.current.y,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  };

  const handlePointerMove = (event) => {
    const drag = dragRef.current;
    if (!drag) return;
    applyView({
      ...viewRef.current,
      x: drag.x + event.clientX - drag.px,
      y: drag.y + event.clientY - drag.py,
    });
  };

  const endDrag = (event) => {
    if (!dragRef.current) return;
    dragRef.current = null;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setDragging(false);
  };

  const renderNode = (node) => {
    const box = {
      left: node.x,
      top: node.y,
      width: node.width,
      height: node.height,
    };

    if (node.kind === "section") {
      return (
        <div
          key={node.id}
          style={box}
          className="absolute rounded-[18px] border border-line bg-surface/45"
        />
      );
    }

    if (node.kind === "horizontal") {
      return (
        <div
          key={node.id}
          style={{
            left: node.x,
            top: node.y + node.height / 2,
            width: node.width,
          }}
          className="absolute border-t-2 border-dashed border-primary/25"
        />
      );
    }

    if (node.kind === "vertical") {
      return (
        <div
          key={node.id}
          style={{
            left: node.x + node.width / 2,
            top: node.y,
            height: node.height,
          }}
          className="absolute border-l-2 border-dashed border-primary/25"
        />
      );
    }

    if (node.kind === "label") {
      return (
        <div
          key={node.id}
          style={box}
          className="absolute flex items-center whitespace-nowrap font-display text-[15px] font-semibold tracking-[-0.02em] text-text-primary"
        >
          {node.label}
        </div>
      );
    }

    if (node.kind === "paragraph") {
      return (
        <p
          key={node.id}
          style={box}
          className="absolute text-[13px] leading-[1.5] text-text-muted"
        >
          {node.label}
        </p>
      );
    }

    if (node.kind !== "topic" && node.kind !== "subtopic") return null;

    const isTopic = node.kind === "topic";
    const isDone = done?.has(node.id);

    return (
      <button
        key={node.id}
        type="button"
        aria-pressed={isDone}
        aria-label={
          isDone
            ? `Mark ${node.label} as not done`
            : `Mark ${node.label} as done`
        }
        title={isDone ? "Done. Click to clear." : "Mark as done"}
        onClick={() => onToggle?.(node.id)}
        style={box}
        className={cn(
          "absolute flex cursor-pointer items-center justify-center gap-1.5 border px-2 text-center leading-[1.15] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1",
          isTopic
            ? "rounded-[11px] text-[13.5px] font-semibold"
            : "rounded-[9px] text-[12.5px] font-medium",
          isDone
            ? "border-primary bg-primary text-on-primary shadow-[0_6px_16px_-8px_rgba(23,121,90,0.8)]"
            : isTopic
              ? "border-border-strong bg-surface text-text-primary hover:border-primary"
              : "border-line bg-surface text-text-secondary hover:border-primary hover:text-text-primary",
        )}
      >
        {isDone && (
          <Check
            size={isTopic ? 14 : 12}
            strokeWidth={2.6}
            aria-hidden="true"
            className="shrink-0"
          />
        )}
        <span className="min-w-0 break-words">{node.label}</span>
        {node.legend && !isDone && (
          <span
            aria-hidden="true"
            className={cn(
              "absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-background-subtle",
              LEGEND_DOT[legendTone(node.legend)],
            )}
          />
        )}
      </button>
    );
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      className={cn(
        "relative h-[560px] max-h-[70vh] min-h-[380px] w-full touch-none select-none overflow-hidden rounded-[12px] border border-line bg-background-subtle",
        dragging ? "cursor-grabbing" : "cursor-grab",
      )}
    >
      <div
        className="absolute left-0 top-0 origin-top-left"
        style={{
          width: layout.width,
          height: layout.height,
          transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
        }}
      >
        {orderedNodes
          .filter((node) => node.kind === "section")
          .map(renderNode)}
        <svg
          className="pointer-events-none absolute left-0 top-0 overflow-visible text-primary/45"
          width={layout.width}
          height={layout.height}
          aria-hidden="true"
        >
          {layout.edges.map((edge) => (
            <path
              key={edge.id}
              d={edge.d}
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeDasharray={edge.dashed ? "1 8" : undefined}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
        {orderedNodes
          .filter((node) => node.kind !== "section")
          .map(renderNode)}
      </div>

      <div
        className="absolute right-3 top-3 flex items-center gap-0.5 rounded-full border border-line bg-surface/95 p-1 shadow-[var(--shadow-card)]"
        onPointerDown={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          aria-label="Zoom out"
          title="Zoom out"
          onClick={() => zoomBy(1 / 1.25)}
          className="inline-flex h-7 w-7 items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-mint-soft hover:text-primary-strong"
        >
          <Minus size={14} aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Zoom in"
          title="Zoom in"
          onClick={() => zoomBy(1.25)}
          className="inline-flex h-7 w-7 items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-mint-soft hover:text-primary-strong"
        >
          <Plus size={14} aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Fit graph to view"
          title="Fit to view"
          onClick={fit}
          className="inline-flex h-7 w-7 items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-mint-soft hover:text-primary-strong"
        >
          <Maximize2 size={13} aria-hidden="true" />
        </button>
      </div>

      <p className="pointer-events-none absolute bottom-2.5 left-3 rounded-full bg-surface/90 px-2.5 py-1 text-[11px] text-text-muted">
        Drag to move. Scroll to zoom. Click a step to mark it done.
      </p>
    </div>
  );
};

/** Small drawing of the roadmap graph, used as the card background. */
export const RoadmapPreviewGraph = ({ graph }) => {
  const layout = useMemo(() => layoutGraph(graph), [graph]);
  if (layout.nodes.length === 0) return null;

  const viewHeight = Math.max(
    1,
    Math.min(layout.height, layout.width * 0.55),
  );

  return (
    <svg
      viewBox={`0 0 ${layout.width} ${viewHeight}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="absolute inset-0 h-full w-full"
    >
      {layout.edges.map((edge) => (
        <path
          key={edge.id}
          d={edge.d}
          fill="none"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth={Math.max(2, layout.width / 380)}
          strokeLinecap="round"
          strokeDasharray={edge.dashed ? "1 9" : undefined}
        />
      ))}
      {layout.nodes.map((node) => {
        const common = {
          x: node.x,
          y: node.y,
          width: node.width,
          height: node.height,
        };

        if (node.kind === "section") {
          return (
            <rect
              key={node.id}
              {...common}
              rx={18}
              fill="rgba(255,255,255,0.03)"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth={2}
            />
          );
        }

        if (node.kind === "topic") {
          return (
            <rect
              key={node.id}
              {...common}
              rx={11}
              fill="rgba(255,255,255,0.17)"
              stroke="rgba(255,255,255,0.3)"
              strokeWidth={2}
            />
          );
        }

        if (node.kind === "subtopic") {
          return (
            <rect
              key={node.id}
              {...common}
              rx={9}
              fill="rgba(255,255,255,0.1)"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth={1.5}
            />
          );
        }

        if (node.kind === "label" || node.kind === "paragraph") {
          return (
            <rect
              key={node.id}
              {...common}
              rx={Math.min(8, node.height / 3)}
              fill="rgba(255,255,255,0.14)"
            />
          );
        }

        return null;
      })}
    </svg>
  );
};

export default RoadmapGraph;
