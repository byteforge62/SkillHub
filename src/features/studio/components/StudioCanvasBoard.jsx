import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Check,
  FolderTree,
  Minus,
  Plus,
} from "lucide-react";

import { cn } from "@/lib/cn";
import {
  MAX_ZOOM,
  MIN_ZOOM,
  ZOOM_STEP,
  getPanButtonOffset,
  getPanScroll,
  getScrollForZoom,
  getWheelZoom,
  getZoomFocus,
} from "../utils/canvasViewUtils";

export const NODE_WIDTH = 252;
export const TOPIC_HEIGHT = 84;
export const LESSON_HEIGHT = 70;
export const LESSON_GAP = 20;

const nodeHeight = (node) =>
  node.kind === "topic" ? TOPIC_HEIGHT : LESSON_HEIGHT;

const structurePath = (fromPos, toPos, fromHeight) => {
  const x1 = fromPos.x + NODE_WIDTH / 2;
  const y1 = fromPos.y + fromHeight;
  const x2 = toPos.x + NODE_WIDTH / 2;
  const y2 = toPos.y;
  const pull = Math.max(Math.abs(y2 - y1) * 0.45, 36);

  return `M ${x1} ${y1} C ${x1} ${y1 + pull}, ${x2} ${y2 - pull}, ${x2} ${y2}`;
};

const linkPath = (fromPos, fromHeight, toPos, toHeight) => {
  const x1 = fromPos.x + NODE_WIDTH / 2;
  const y1 = fromPos.y + fromHeight / 2;
  const x2 = toPos.x + NODE_WIDTH / 2;
  const y2 = toPos.y + toHeight / 2;
  const direction = x2 >= x1 ? 1 : -1;
  const pull = Math.max(Math.abs(x2 - x1) * 0.4, 60) * direction;

  return `M ${x1} ${y1} C ${x1 + pull} ${y1}, ${x2 - pull} ${y2}, ${x2} ${y2}`;
};

/**
 * The studio canvas: a large dotted workspace with topic and lesson nodes.
 * Node positions come from the parent so they can be saved per course.
 */
const StudioCanvasBoard = ({
  nodes,
  edges,
  positions,
  activeTool,
  selection,
  connectionSource,
  onMoveNode,
  onNodeClick,
  onBackgroundClick,
  overlay = null,
}) => {
  const containerRef = useRef(null);
  const dragRef = useRef(null);
  const movedRef = useRef(false);
  const suppressClickRef = useRef(false);
  const zoomRef = useRef(1);
  const zoomFocusRef = useRef(null);
  const panRef = useRef(null);
  const [isPanning, setIsPanning] = useState(false);
  const [draggingId, setDraggingId] = useState(null);
  const [pointerPos, setPointerPos] = useState(null);
  const [zoom, setZoom] = useState(1);

  const zoomAtPoint = (nextZoom, clientX, clientY) => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const result = getZoomFocus({
      currentZoom: zoomRef.current,
      nextZoom,
      scrollLeft: container.scrollLeft,
      scrollTop: container.scrollTop,
      viewportX: clientX - rect.left,
      viewportY: clientY - rect.top,
    });
    if (!result) return;

    zoomFocusRef.current = result.focus;
    zoomRef.current = result.zoom;
    setZoom(result.zoom);
  };

  // After the scaled canvas is painted, scroll so the point under the pointer
  // (or the centre for button clicks) stays in the same place.
  useEffect(() => {
    const container = containerRef.current;
    const focus = zoomFocusRef.current;
    zoomRef.current = zoom;
    if (!container || !focus) return;

    const nextScroll = getScrollForZoom(focus, zoom);
    container.scrollLeft = nextScroll.scrollLeft;
    container.scrollTop = nextScroll.scrollTop;
    zoomFocusRef.current = null;
  }, [zoom]);

  // The mouse wheel zooms the canvas around the cursor.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const handleWheel = (event) => {
      event.preventDefault();
      zoomAtPoint(
        getWheelZoom(zoomRef.current, event.deltaY),
        event.clientX,
        event.clientY,
      );
    };

    container.addEventListener("wheel", handleWheel, { passive: false });
    return () => container.removeEventListener("wheel", handleWheel);
  }, []);

  const nodeMap = useMemo(() => {
    const map = new Map();
    nodes.forEach((node) => map.set(node.id, node));
    return map;
  }, [nodes]);

  const bounds = useMemo(() => {
    let maxX = 1200;
    let maxY = 720;

    nodes.forEach((node) => {
      const position = positions[node.id];
      if (!position) return;
      maxX = Math.max(maxX, position.x + NODE_WIDTH + 180);
      maxY = Math.max(maxY, position.y + nodeHeight(node) + 180);
    });

    return { width: maxX, height: maxY };
  }, [nodes, positions]);

  const canvasPoint = (event) => {
    const container = containerRef.current;
    if (!container) return { x: 0, y: 0 };
    const rect = container.getBoundingClientRect();

    return {
      x: (event.clientX - rect.left + container.scrollLeft) / zoom,
      y: (event.clientY - rect.top + container.scrollTop) / zoom,
    };
  };

  const handlePointerDown = (event, node) => {
    if (activeTool !== "node" || event.button !== 0) return;
    const position = positions[node.id] || { x: 0, y: 0 };
    dragRef.current = {
      id: node.id,
      startX: event.clientX,
      startY: event.clientY,
      originX: position.x,
      originY: position.y,
    };
    movedRef.current = false;
    setDraggingId(node.id);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handlePointerMove = (event, node) => {
    if (!dragRef.current || dragRef.current.id !== node.id) return;
    const dx = event.clientX - dragRef.current.startX;
    const dy = event.clientY - dragRef.current.startY;

    if (!movedRef.current && Math.hypot(dx, dy) > 4) {
      movedRef.current = true;
    }
    if (!movedRef.current) return;

    onMoveNode(node.id, {
      x: Math.max(16, dragRef.current.originX + dx / zoom),
      y: Math.max(16, dragRef.current.originY + dy / zoom),
    });
  };

  const handlePointerUp = (event, node) => {
    if (!dragRef.current || dragRef.current.id !== node.id) return;
    const wasMoved = movedRef.current;
    dragRef.current = null;
    movedRef.current = false;
    setDraggingId(null);
    event.currentTarget.releasePointerCapture?.(event.pointerId);

    // A drag must not also count as a click on the node it started from.
    if (wasMoved) suppressClickRef.current = true;
  };

  const handleCanvasPointerMove = (event) => {
    const container = containerRef.current;
    const pan = panRef.current;
    if (container && pan) {
      const dx = event.clientX - pan.startX;
      const dy = event.clientY - pan.startY;
      if (!pan.moved && Math.hypot(dx, dy) > 3) pan.moved = true;
      const nextScroll = getPanScroll({
        startScrollLeft: pan.scrollLeft,
        startScrollTop: pan.scrollTop,
        startX: pan.startX,
        startY: pan.startY,
        clientX: event.clientX,
        clientY: event.clientY,
      });
      container.scrollLeft = nextScroll.scrollLeft;
      container.scrollTop = nextScroll.scrollTop;
      return;
    }

    if (activeTool !== "node" || !connectionSource) return;
    setPointerPos(canvasPoint(event));
  };

  const endPan = (event) => {
    if (!panRef.current) return;
    panRef.current = null;
    setIsPanning(false);
    event.currentTarget.releasePointerCapture?.(event.pointerId);
  };

  const panBy = (direction) => {
    const container = containerRef.current;
    if (!container) return;
    const { dx, dy } = getPanButtonOffset(direction);
    container.scrollBy({ left: dx, top: dy, behavior: "smooth" });
  };

  const sourceNode = connectionSource ? nodeMap.get(connectionSource) : null;
  const sourcePosition = sourceNode ? positions[sourceNode.id] : null;

  return (
    <div className="relative flex min-h-[46vh] flex-1 flex-col overflow-hidden bg-paper lg:min-h-0">
    <div
      ref={containerRef}
      onPointerMove={handleCanvasPointerMove}
      onPointerLeave={() => setPointerPos(null)}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget || event.target.dataset?.canvasBg) {
          onBackgroundClick?.();
          if (event.button !== 0) return;
          const container = containerRef.current;
          if (!container) return;
          panRef.current = {
            startX: event.clientX,
            startY: event.clientY,
            scrollLeft: container.scrollLeft,
            scrollTop: container.scrollTop,
            moved: false,
          };
          setIsPanning(true);
          event.currentTarget.setPointerCapture?.(event.pointerId);
        }
      }}
      onPointerUp={endPan}
      onPointerCancel={endPan}
      className={cn(
        "relative min-h-0 flex-1 overflow-auto",
        draggingId || isPanning ? "cursor-grabbing" : "cursor-grab",
      )}
      style={{
        backgroundImage:
          "radial-gradient(circle, rgba(16, 35, 27, 0.12) 1px, transparent 1px)",
        backgroundSize: `${22 * zoom}px ${22 * zoom}px`,
      }}
      title="Scroll to zoom"
    >
      <div
        data-canvas-bg="true"
        style={{
          width: bounds.width * zoom,
          height: bounds.height * zoom,
        }}
      >
        <div
          data-canvas-bg="true"
          className="relative"
          style={{
            width: bounds.width,
            height: bounds.height,
            transform: `scale(${zoom})`,
            transformOrigin: "top left",
          }}
        >
          <svg
            data-canvas-bg="true"
            width={bounds.width}
            height={bounds.height}
            className="pointer-events-none absolute left-0 top-0"
            aria-hidden="true"
          >
            {edges.map((edge) => {
              const fromNode = nodeMap.get(edge.from);
              const toNode = nodeMap.get(edge.to);
              const fromPos = positions[edge.from];
              const toPos = positions[edge.to];
              if (!fromNode || !toNode || !fromPos || !toPos) return null;

              const highlighted =
                selection?.kind === "lesson"
                  ? edge.to === `lesson:${selection.id}` ||
                    (edge.kind === "custom" &&
                      (edge.from === `lesson:${selection.id}` ||
                        edge.to === `lesson:${selection.id}`))
                  : selection?.kind === "topic"
                    ? edge.from === `topic:${selection.id}`
                    : connectionSource === edge.from || connectionSource === edge.to;

              const path =
                edge.kind === "structure"
                  ? structurePath(fromPos, toPos, nodeHeight(fromNode))
                  : linkPath(
                      fromPos,
                      nodeHeight(fromNode),
                      toPos,
                      nodeHeight(toNode),
                    );

              return (
                <path
                  key={edge.id}
                  d={path}
                  fill="none"
                  stroke={
                    highlighted
                      ? "var(--color-primary)"
                      : edge.kind === "custom"
                        ? "var(--color-text-muted)"
                        : "var(--color-sage-deep)"
                  }
                  strokeWidth={highlighted ? 2.2 : 1.6}
                  strokeDasharray={edge.kind === "custom" ? "6 5" : undefined}
                  strokeLinecap="round"
                />
              );
            })}

            {sourceNode && sourcePosition && pointerPos && (
              <path
                d={`M ${sourcePosition.x + NODE_WIDTH / 2} ${
                  sourcePosition.y + nodeHeight(sourceNode) / 2
                } L ${pointerPos.x} ${pointerPos.y}`}
                fill="none"
                stroke="var(--color-primary)"
                strokeWidth="1.8"
                strokeDasharray="5 5"
                strokeLinecap="round"
              />
            )}
          </svg>

          {nodes.map((node) => {
            const position = positions[node.id] || { x: 0, y: 0 };
            const isTopic = node.kind === "topic";
            const isSelected =
              (selection?.kind === "lesson" &&
                node.id === `lesson:${selection.id}`) ||
              (selection?.kind === "topic" && node.id === `topic:${selection.id}`);
            const isConnectionSource = connectionSource === node.id;
            const height = nodeHeight(node);

            return (
              <button
                key={node.id}
                type="button"
                aria-label={`${isTopic ? "Topic" : "Lesson"}: ${node.title}`}
                aria-pressed={isSelected || isConnectionSource}
                onClick={() => {
                  if (suppressClickRef.current) {
                    suppressClickRef.current = false;
                    return;
                  }
                  onNodeClick(node);
                }}
                onPointerDown={(event) => handlePointerDown(event, node)}
                onPointerMove={(event) => handlePointerMove(event, node)}
                onPointerUp={(event) => handlePointerUp(event, node)}
                style={{
                  left: position.x,
                  top: position.y,
                  width: NODE_WIDTH,
                  height,
                  touchAction: activeTool === "node" ? "none" : undefined,
                }}
                className={cn(
                  "absolute flex select-none items-center gap-2.5 overflow-hidden rounded-[12px] border bg-surface px-3 text-left shadow-[var(--shadow-sm)] transition-[border-color,box-shadow,opacity]",
                  isTopic ? "border-l-[4px] border-l-primary" : "pl-4",
                  isSelected || isConnectionSource
                    ? "border-primary ring-2 ring-primary/30 shadow-[var(--shadow-card)]"
                    : "border-line hover:border-border-strong hover:shadow-[var(--shadow-card)]",
                  draggingId === node.id && "opacity-80 shadow-[var(--shadow-lg)]",
                  activeTool === "node"
                    ? "cursor-grab active:cursor-grabbing"
                    : "cursor-pointer",
                )}
              >
                {!isTopic && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 top-0 w-[3px] bg-sage-deep"
                  />
                )}

                <span
                  className={cn(
                    "flex shrink-0 items-center justify-center rounded-[9px]",
                    isTopic
                      ? "h-8 w-8 bg-forest-deep text-white"
                      : "h-7 w-7 bg-sage text-primary-strong",
                  )}
                >
                  {isTopic ? (
                    <FolderTree size={15} aria-hidden="true" />
                  ) : (
                    <BookOpen size={13} aria-hidden="true" />
                  )}
                </span>

                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      "block truncate font-semibold tracking-[-0.01em] text-text-primary",
                      isTopic ? "text-[12.5px]" : "text-[12px]",
                    )}
                  >
                    {node.title}
                  </span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-[10.5px] text-text-muted">
                    <span className="truncate">{node.meta}</span>
                    {!isTopic && node.status === "published" && (
                      <span className="inline-flex items-center gap-0.5 text-success">
                        <Check size={10} aria-hidden="true" />
                        Published
                      </span>
                    )}
                  </span>
                </span>

                {isConnectionSource && (
                  <span className="absolute right-2 top-2 rounded-[5px] bg-primary px-1.5 py-0.5 text-[9.5px] font-semibold text-white">
                    From
                  </span>
                )}

                {activeTool === "node" && (
                  <span
                    aria-hidden="true"
                    className="absolute -right-1.5 -top-1.5 h-3 w-3 rounded-full border-2 border-surface bg-primary"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

    </div>

      {overlay && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center p-6">
          {overlay}
        </div>
      )}

      {nodes.length > 0 && !overlay && (
        <div className="pointer-events-none absolute left-3 top-3 z-10 max-w-[calc(100%-1.5rem)] rounded-full border border-line bg-surface/90 px-3 py-1 text-[11.5px] text-text-muted shadow-[var(--shadow-xs)]">
          {activeTool === "node"
            ? "Drag a node to move it. Click one node, then another, to connect or disconnect them."
            : activeTool === "lesson"
              ? "Click a lesson node to edit it. Use Add lesson on the top bar."
              : activeTool === "topic"
                ? "Click a topic node to edit it. Use Add topic on the top bar."
                : "Your course canvas. Switch tools on the top bar."}
        </div>
      )}

      <div className="absolute bottom-3 right-3 z-10 flex items-end gap-2">
      <div className="grid grid-cols-3 grid-rows-3 gap-0.5 rounded-2xl border border-line bg-surface/95 p-1 shadow-[var(--shadow-md)]">
        <span aria-hidden="true" />
        <button
          type="button"
          aria-label="Pan up"
          title="Pan up"
          onClick={() => panBy("up")}
          className="flex h-7 w-7 items-center justify-center rounded-lg text-text-secondary hover:bg-sage hover:text-primary-strong"
        >
          <ArrowUp size={13} aria-hidden="true" />
        </button>
        <span aria-hidden="true" />
        <button
          type="button"
          aria-label="Pan left"
          title="Pan left"
          onClick={() => panBy("left")}
          className="flex h-7 w-7 items-center justify-center rounded-lg text-text-secondary hover:bg-sage hover:text-primary-strong"
        >
          <ArrowLeft size={13} aria-hidden="true" />
        </button>
        <span aria-hidden="true" />
        <button
          type="button"
          aria-label="Pan right"
          title="Pan right"
          onClick={() => panBy("right")}
          className="flex h-7 w-7 items-center justify-center rounded-lg text-text-secondary hover:bg-sage hover:text-primary-strong"
        >
          <ArrowRight size={13} aria-hidden="true" />
        </button>
        <span aria-hidden="true" />
        <button
          type="button"
          aria-label="Pan down"
          title="Pan down"
          onClick={() => panBy("down")}
          className="flex h-7 w-7 items-center justify-center rounded-lg text-text-secondary hover:bg-sage hover:text-primary-strong"
        >
          <ArrowDown size={13} aria-hidden="true" />
        </button>
        <span aria-hidden="true" />
      </div>

      <div className="flex w-fit items-center gap-1 rounded-full border border-line bg-surface/95 p-1 shadow-[var(--shadow-md)]">
        <button
          type="button"
          aria-label="Zoom out"
          title="Zoom out"
          disabled={zoom <= MIN_ZOOM}
          onClick={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            zoomAtPoint(
              zoom - ZOOM_STEP,
              rect.left + rect.width / 2,
              rect.top + rect.height / 2,
            );
          }}
          className="flex h-7 w-7 items-center justify-center rounded-full text-text-secondary hover:bg-sage hover:text-primary-strong disabled:opacity-40"
        >
          <Minus size={13} aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Reset zoom to 100%"
          title="Reset zoom"
          onClick={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            zoomAtPoint(1, rect.left + rect.width / 2, rect.top + rect.height / 2);
          }}
          className="min-w-[46px] rounded-full px-2 py-1 text-[11.5px] font-medium tabular-nums text-text-secondary hover:bg-sage"
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          type="button"
          aria-label="Zoom in"
          title="Zoom in"
          disabled={zoom >= MAX_ZOOM}
          onClick={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            zoomAtPoint(
              zoom + ZOOM_STEP,
              rect.left + rect.width / 2,
              rect.top + rect.height / 2,
            );
          }}
          className="flex h-7 w-7 items-center justify-center rounded-full text-text-secondary hover:bg-sage hover:text-primary-strong disabled:opacity-40"
        >
          <Plus size={13} aria-hidden="true" />
        </button>
      </div>
      </div>
    </div>
  );
};

export default StudioCanvasBoard;
