import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ChevronDown,
  ChevronRight,
  Copy,
  LayoutGrid,
  Pencil,
  Plus,
  Redo2,
  Trash2,
  Undo2,
} from "lucide-react";

import Button from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import VisualLessonExplorer from "@/features/learning/components/visual/VisualLessonExplorer";
import VisualErrorBoundary from "@/features/learning/components/visual/VisualErrorBoundary";
import NodeGlyph from "@/features/learning/components/visual/visualNodeIcons";
import { BASE_DIAGRAMS, mergeDiagrams } from "./visualSceneLibrary";
import {
  applyVisualRedo,
  applyVisualUndo,
  pushVisualHistory,
} from "../utils/visualHistoryUtils";
import {
  MAX_VISUAL_EDGES,
  MAX_VISUAL_NODES,
  NODE_CATEGORIES,
  VISUAL_MODES,
  validateVisualScene,
  visualModeLabel,
} from "@/features/learning/components/visual/visualSceneUtils";

const fieldClass =
  "h-9 w-full rounded-[8px] border border-line bg-surface px-2.5 text-[12.5px] text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15";

const compactFieldClass = cn(fieldClass, "h-8 px-2 text-[12px]");

// Collapsible form section. Sections that are not needed stay closed, so the
// editor shows a short form instead of a long scroll.
const Section = ({ title, meta, action, defaultOpen = true, children }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="rounded-[10px] border border-line">
      <div className="flex min-h-8 items-center justify-between gap-2 py-0.5 pl-2 pr-1">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((previous) => !previous)}
          className="flex min-w-0 flex-1 items-center gap-1.5 rounded-[6px] py-1 text-left"
        >
          {open ? (
            <ChevronDown size={13} className="shrink-0 text-text-muted" aria-hidden="true" />
          ) : (
            <ChevronRight size={13} className="shrink-0 text-text-muted" aria-hidden="true" />
          )}
          <span className="truncate text-[11.5px] font-semibold uppercase tracking-[0.1em] text-text-muted">
            {title}
          </span>
          {meta && (
            <span className="shrink-0 text-[11px] tabular-nums text-text-muted">
              {meta}
            </span>
          )}
        </button>
        {action}
      </div>
      {open && <div className="border-t border-border-subtle p-2.5">{children}</div>}
    </section>
  );
};

const CANVAS_MIN_WIDTH = 760;
const CANVAS_MIN_HEIGHT = 420;
const CANVAS_NODE_WIDTH = 196;
const CANVAS_NODE_HEIGHT = 64;
const DRAG_TYPE = "application/x-visual-node";

const nextNodeId = (nodes) => {
  let index = nodes.length + 1;
  const ids = new Set(nodes.map((node) => node.id));
  while (ids.has(`node-${index}`)) index += 1;
  return `node-${index}`;
};

const blankScene = () => ({
  visualMode: "network-flow",
  title: "",
  nodes: [
    {
      id: "node-1",
      label: "",
      category: "client",
      x: 90,
      y: 140,
      hoverSummary: "",
      deepDetail: "",
      codeSnippet: "",
    },
  ],
  edges: [],
});

const VisualSceneEditor = ({ value, onChange }) => {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [selectedLibrary, setSelectedLibrary] = useState(() => new Set());
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [draggingId, setDraggingId] = useState(null);
  const [connectingFrom, setConnectingFrom] = useState(null);
  const [connectionPoint, setConnectionPoint] = useState(null);
  const [connectionTargetId, setConnectionTargetId] = useState(null);
  const [isPanning, setIsPanning] = useState(false);
  const canvasRef = useRef(null);
  const dragRef = useRef(null);
  const panRef = useRef(null);
  const [history, setHistory] = useState([]);
  const [future, setFuture] = useState([]);
  const [expandedNodeId, setExpandedNodeId] = useState(null);
  const [contextMenu, setContextMenu] = useState(null);
  const menuRef = useRef(null);

  const error = useMemo(() => validateVisualScene(value), [value]);

  const clearConnectionDraft = () => {
    setConnectingFrom(null);
    setConnectionTargetId(null);
    setConnectionPoint(null);
  };

  // Every edit saves the scene before the change, so Undo can restore it. A new
  // edit also drops the redo stack, because the old redo path is now stale.
  // Dragging a node saves one snapshot when the drag starts, not on every move.
  const recordChange = (next) => {
    setHistory((past) => pushVisualHistory(past, value));
    setFuture([]);
    onChange(next);
  };

  const undo = () => {
    const step = applyVisualUndo(history, future, value);
    if (!step) return;
    setHistory(step.past);
    setFuture(step.future);
    clearConnectionDraft();
    onChange(step.next);
  };

  const redo = () => {
    const step = applyVisualRedo(history, future, value);
    if (!step) return;
    setHistory(step.past);
    setFuture(step.future);
    clearConnectionDraft();
    onChange(step.next);
  };

  const patch = (fields) =>
    recordChange({ ...blankScene(), ...value, ...fields });

  const patchNode = (index, fields, options = {}) => {
    const nodes = value.nodes.map((node, nodeIndex) =>
      nodeIndex === index ? { ...node, ...fields } : node,
    );
    const next = { ...value, nodes };
    if (options.record === false) onChange(next);
    else recordChange(next);
  };

  const addNodeAt = (category = "server", x, y) => {
    if (value.nodes.length >= MAX_VISUAL_NODES) return;
    const nodes = [
      ...value.nodes,
      {
        id: nextNodeId(value.nodes),
        label: "",
        category,
        x:
          Number.isFinite(x)
            ? Math.max(0, Math.round(x))
            : 90 + (value.nodes.length % 3) * 260,
        y:
          Number.isFinite(y)
            ? Math.max(0, Math.round(y))
            : 140 + Math.floor(value.nodes.length / 3) * 150,
        hoverSummary: "",
        deepDetail: "",
        codeSnippet: "",
      },
    ];
    setSelectedNodeId(nodes[nodes.length - 1].id);
    setExpandedNodeId(nodes[nodes.length - 1].id);
    recordChange({ ...value, nodes });
  };

  const addNode = (category = "server") => addNodeAt(category);

  const handleNodePointerDown = (event, node, index) => {
    if (event.button !== 0) return;
    event.stopPropagation();
    dragRef.current = {
      id: node.id,
      index,
      startX: event.clientX,
      startY: event.clientY,
      originX: Number(node.x) || 0,
      originY: Number(node.y) || 0,
      snapshot: value,
      recorded: false,
    };
    setSelectedNodeId(node.id);
    setDraggingId(node.id);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handleNodePointerMove = (event) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.recorded) {
      setHistory((past) => pushVisualHistory(past, drag.snapshot));
      setFuture([]);
      drag.recorded = true;
    }
    patchNode(
      drag.index,
      {
        x: Math.max(0, Math.round(drag.originX + dx)),
        y: Math.max(0, Math.round(drag.originY + dy)),
      },
      { record: false },
    );
  };

  const handleNodePointerUp = (event) => {
    if (!dragRef.current) return;
    dragRef.current = null;
    setDraggingId(null);
    event.currentTarget.releasePointerCapture?.(event.pointerId);
  };

  const startConnection = (event, nodeId) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();

    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();

    setConnectingFrom(nodeId);
    setConnectionTargetId(null);
    setConnectionPoint({
      x: event.clientX - rect.left + canvas.scrollLeft,
      y: event.clientY - rect.top + canvas.scrollTop,
    });
  };

  // While a connection is being dragged, follow the pointer and find the node
  // under it. Releasing over another node adds the edge.
  useEffect(() => {
    if (!connectingFrom) return undefined;

    const canvasPoint = (event) => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      return {
        x: event.clientX - rect.left + canvas.scrollLeft,
        y: event.clientY - rect.top + canvas.scrollTop,
      };
    };

    const targetNodeId = (event) => {
      const element = document.elementFromPoint(event.clientX, event.clientY);
      const target = element?.closest?.("[data-visual-node-id]");
      return target?.getAttribute("data-visual-node-id") || null;
    };

    const handleMove = (event) => {
      setConnectionPoint(canvasPoint(event));
      const targetId = targetNodeId(event);
      setConnectionTargetId(
        targetId && targetId !== connectingFrom ? targetId : null,
      );
    };

    const handleUp = (event) => {
      const targetId = targetNodeId(event);
      if (
        targetId &&
        targetId !== connectingFrom &&
        value.edges.length < MAX_VISUAL_EDGES &&
        !value.edges.some(
          (edge) => edge.from === connectingFrom && edge.to === targetId,
        )
      ) {
        setHistory((past) => pushVisualHistory(past, value));
        setFuture([]);
        onChange({
          ...value,
          edges: [
            ...value.edges,
            {
              from: connectingFrom,
              to: targetId,
              label: "",
              stepOrder: value.edges.length + 1,
            },
          ],
        });
      }
      clearConnectionDraft();
    };

    const handleCancel = () => {
      clearConnectionDraft();
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleCancel);

    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleCancel);
    };
  }, [connectingFrom, value, onChange]);

  const handleDrop = (event) => {
    event.preventDefault();
    const category =
      event.dataTransfer.getData(DRAG_TYPE) ||
      event.dataTransfer.getData("text/plain");

    if (!NODE_CATEGORIES.some((item) => item.value === category)) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();

    addNodeAt(
      category,
      event.clientX - rect.left + canvas.scrollLeft - CANVAS_NODE_WIDTH / 2,
      event.clientY - rect.top + canvas.scrollTop - CANVAS_NODE_HEIGHT / 2,
    );
  };

  const canvasSize = useMemo(() => {
    const nodes = value?.nodes || [];
    const maxX = nodes.reduce((largest, node) => Math.max(largest, Number(node.x) || 0), 0);
    const maxY = nodes.reduce((largest, node) => Math.max(largest, Number(node.y) || 0), 0);
    return {
      width: Math.max(CANVAS_MIN_WIDTH, maxX + CANVAS_NODE_WIDTH + 140),
      height: Math.max(CANVAS_MIN_HEIGHT, maxY + CANVAS_NODE_HEIGHT + 120),
    };
  }, [value]);

  const removeNode = (index) => {
    const node = value.nodes[index];
    if (expandedNodeId === node.id) setExpandedNodeId(null);
    const nodes = value.nodes.filter((_, nodeIndex) => nodeIndex !== index);
    const edges = value.edges.filter(
      (edge) => edge.from !== node.id && edge.to !== node.id,
    );
    recordChange({ ...value, nodes, edges });
  };

  const duplicateNode = (node) => {
    if (value.nodes.length >= MAX_VISUAL_NODES) return;
    const copy = {
      ...node,
      id: nextNodeId(value.nodes),
      x: (Number(node.x) || 0) + 40,
      y: (Number(node.y) || 0) + 40,
    };
    setSelectedNodeId(copy.id);
    setExpandedNodeId(copy.id);
    recordChange({ ...value, nodes: [...value.nodes, copy] });
  };

  // Close the node right-click menu on Escape, a click outside, or scrolling.
  useEffect(() => {
    if (!contextMenu) return undefined;
    const close = (event) => {
      if (event.type === "keydown" && event.key !== "Escape") return;
      if (event.type === "pointerdown" && menuRef.current?.contains(event.target)) {
        return;
      }
      setContextMenu(null);
    };
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", close);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", close);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [contextMenu]);

  const contextNodeIndex = contextMenu
    ? value?.nodes.findIndex((node) => node.id === contextMenu.nodeId) ?? -1
    : -1;
  const contextNode = contextNodeIndex >= 0 ? value.nodes[contextNodeIndex] : null;

  const patchEdge = (index, fields) => {
    const edges = value.edges.map((edge, edgeIndex) =>
      edgeIndex === index ? { ...edge, ...fields } : edge,
    );
    recordChange({ ...value, edges });
  };

  const addEdge = () => {
    if (value.nodes.length < 2 || value.edges.length >= MAX_VISUAL_EDGES) return;
    recordChange({
      ...value,
      edges: [
        ...value.edges,
        {
          from: value.nodes[0].id,
          to: value.nodes[1].id,
          label: "",
          stepOrder: value.edges.length + 1,
        },
      ],
    });
  };

  const removeEdge = (index) => {
    recordChange({
      ...value,
      edges: value.edges.filter((_, edgeIndex) => edgeIndex !== index),
    });
  };

  if (!value) {
    return (
      <div className="rounded-[12px] border border-dashed border-line bg-surface p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-[13px] font-semibold text-text-primary">
              <LayoutGrid size={14} className="text-primary-strong" aria-hidden="true" />
              Interactive visual
            </p>
            <p className="mt-1 text-[12px] leading-5 text-text-muted">
              Attach a hover-and-click system diagram or architecture walkthrough
              to this lesson. Lessons without one stay exactly as they are.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              className={cn(fieldClass, "h-9")}
              value=""
              onChange={(event) => {
                const diagram = BASE_DIAGRAMS.find((item) => item.id === event.target.value);
                if (diagram) onChange(diagram.build());
              }}
              aria-label="Start from a base diagram"
            >
              <option value="">Start from the store…</option>
              {BASE_DIAGRAMS.map((diagram) => (
                <option key={diagram.id} value={diagram.id}>
                  {diagram.label}
                </option>
              ))}
            </select>
            <Button size="sm" variant="secondary" iconLeft={Plus} onClick={() => onChange(blankScene())}>
              Blank
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="rounded-[12px] border border-line bg-surface"
      onKeyDown={(event) => {
        if (!(event.ctrlKey || event.metaKey)) return;
        const key = event.key.toLowerCase();
        const isUndo = key === "z" && !event.shiftKey;
        const isRedo =
          (key === "z" && event.shiftKey) || (key === "y" && !event.shiftKey);
        if (!isUndo && !isRedo) return;
        const target = event.target;
        const tag = target?.tagName?.toLowerCase();
        if (
          tag === "input" ||
          tag === "textarea" ||
          tag === "select" ||
          target?.isContentEditable
        ) {
          return;
        }
        event.preventDefault();
        if (isUndo) undo();
        else redo();
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle px-4 py-3">
        <div>
          <p className="flex items-center gap-1.5 text-[13px] font-semibold text-text-primary">
            <LayoutGrid size={14} className="text-primary-strong" aria-hidden="true" />
            Interactive visual
          </p>
          <p className="mt-0.5 text-[11.5px] text-text-muted">
            {value.nodes.length} node{value.nodes.length === 1 ? "" : "s"} ·{" "}
            {value.edges.length} connection{value.edges.length === 1 ? "" : "s"}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant="ghost"
            iconLeft={Undo2}
            disabled={history.length === 0}
            onClick={undo}
            title="Undo the last change (Ctrl+Z)"
          >
            Undo
          </Button>
          <Button
            size="sm"
            variant="ghost"
            iconLeft={Redo2}
            disabled={future.length === 0}
            onClick={redo}
            title="Redo the last undone change (Ctrl+Shift+Z)"
          >
            Redo
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setPreviewOpen((open) => !open)}
          >
            {previewOpen ? "Hide preview" : "Preview"}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => onChange(null)}>
            Remove
          </Button>
        </div>
      </div>

      <div className="space-y-3 px-3 py-3">
        <div className="grid gap-3 sm:grid-cols-[200px_minmax(0,1fr)]">
          <label className="block">
            <span className="text-[12px] font-medium text-text-secondary">Mode</span>
            <select
              className={cn(fieldClass, "mt-1.5")}
              value={value.visualMode}
              onChange={(event) => patch({ visualMode: event.target.value })}
            >
              {VISUAL_MODES.map((mode) => (
                <option key={mode} value={mode}>
                  {visualModeLabel(mode)}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-[12px] font-medium text-text-secondary">
              Visual title
            </span>
            <input
              className={cn(fieldClass, "mt-1.5")}
              value={value.title}
              onChange={(event) => patch({ title: event.target.value })}
              maxLength={120}
              placeholder="How a request reaches the database"
            />
          </label>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-text-muted">
              Node library
            </p>
            <span className="text-[11px] tabular-nums text-text-muted">
              {value.nodes.length}/{MAX_VISUAL_NODES}
            </span>
          </div>

          <div className="flex overflow-hidden rounded-[12px] border border-line bg-canvas/50">
            <div
              role="list"
              aria-label="Node types"
              className="flex w-12 shrink-0 flex-col items-center gap-1 border-r border-line bg-surface p-1.5"
            >
              {NODE_CATEGORIES.map((category) => (
                <button
                  key={category.value}
                  type="button"
                  role="listitem"
                  draggable={value.nodes.length < MAX_VISUAL_NODES}
                  disabled={value.nodes.length >= MAX_VISUAL_NODES}
                  onClick={() => addNode(category.value)}
                  onDragStart={(event) => {
                    event.dataTransfer.setData(DRAG_TYPE, category.value);
                    event.dataTransfer.setData("text/plain", category.value);
                    event.dataTransfer.effectAllowed = "copy";
                  }}
                  aria-label={`Add ${category.label} node`}
                  title={`Drag to place or click to add: ${category.label}`}
                  className="flex h-8 w-8 shrink-0 cursor-grab items-center justify-center rounded-[8px] border border-line bg-surface transition-colors hover:border-border-strong active:cursor-grabbing disabled:opacity-40"
                  style={{ color: category.ink, background: category.surface }}
                >
                  <NodeGlyph category={category.value} size={15} />
                </button>
              ))}
            </div>

            <div
              ref={canvasRef}
              onDragOver={(event) => {
                event.preventDefault();
                event.dataTransfer.dropEffect = "copy";
              }}
              onDrop={handleDrop}
              onPointerDown={(event) => {
                if (event.target !== event.currentTarget && event.target.dataset?.visualCanvasBg !== "true") return;
                if (event.button !== 0 || connectingFrom) return;
                const canvas = canvasRef.current;
                if (!canvas) return;
                panRef.current = {
                  startX: event.clientX,
                  startY: event.clientY,
                  scrollLeft: canvas.scrollLeft,
                  scrollTop: canvas.scrollTop,
                  moved: false,
                };
                setIsPanning(true);
                event.currentTarget.setPointerCapture?.(event.pointerId);
              }}
              onPointerMove={(event) => {
                const pan = panRef.current;
                const canvas = canvasRef.current;
                if (!pan || !canvas) return;
                const dx = event.clientX - pan.startX;
                const dy = event.clientY - pan.startY;
                if (!pan.moved && Math.hypot(dx, dy) > 3) pan.moved = true;
                canvas.scrollLeft = pan.scrollLeft - dx;
                canvas.scrollTop = pan.scrollTop - dy;
              }}
              onPointerUp={(event) => {
                if (!panRef.current) return;
                panRef.current = null;
                setIsPanning(false);
                event.currentTarget.releasePointerCapture?.(event.pointerId);
              }}
              onPointerCancel={() => {
                panRef.current = null;
                setIsPanning(false);
              }}
              onClick={(event) => {
                if (
                  !panRef.current &&
                  (event.target === event.currentTarget ||
                    event.target.dataset?.visualCanvasBg === "true")
                ) {
                  setSelectedNodeId(null);
                }
              }}
              className={cn(
                "relative h-[280px] min-w-0 flex-1 overflow-auto",
                isPanning ? "cursor-grabbing" : "cursor-grab",
              )}
              style={{
                backgroundImage:
                  "radial-gradient(circle, rgba(16, 35, 27, 0.12) 1px, transparent 1px)",
                backgroundSize: "22px 22px",
              }}
            >
              <div
                data-visual-canvas-bg="true"
                className="relative"
                style={{ width: canvasSize.width, height: canvasSize.height }}
              >
                <svg
                  width={canvasSize.width}
                  height={canvasSize.height}
                  className="pointer-events-none absolute inset-0"
                  aria-hidden="true"
                >
                  <defs>
                    <marker
                      id="visual-scene-arrow"
                      viewBox="0 0 10 10"
                      refX="9"
                      refY="5"
                      markerWidth="7"
                      markerHeight="7"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--color-sage-deep)" />
                    </marker>
                  </defs>
                  {value.edges.map((edge, index) => {
                    const fromIndex = value.nodes.findIndex((node) => node.id === edge.from);
                    const toIndex = value.nodes.findIndex((node) => node.id === edge.to);
                    if (fromIndex < 0 || toIndex < 0) return null;
                    const from = value.nodes[fromIndex];
                    const to = value.nodes[toIndex];
                    return (
                      <line
                        key={`${edge.from}-${edge.to}-${index}`}
                        x1={(Number(from.x) || 0) + CANVAS_NODE_WIDTH}
                        y1={(Number(from.y) || 0) + CANVAS_NODE_HEIGHT / 2}
                        x2={Number(to.x) || 0}
                        y2={(Number(to.y) || 0) + CANVAS_NODE_HEIGHT / 2}
                        stroke="var(--color-sage-deep)"
                        strokeWidth="1.6"
                        markerEnd="url(#visual-scene-arrow)"
                      />
                    );
                  })}

                  {connectingFrom &&
                    connectionPoint &&
                    (() => {
                      const source = value.nodes.find(
                        (node) => node.id === connectingFrom,
                      );
                      if (!source) return null;
                      return (
                        <line
                          x1={(Number(source.x) || 0) + CANVAS_NODE_WIDTH}
                          y1={(Number(source.y) || 0) + CANVAS_NODE_HEIGHT / 2}
                          x2={connectionPoint.x}
                          y2={connectionPoint.y}
                          stroke="var(--color-primary)"
                          strokeWidth="1.8"
                          strokeDasharray="5 5"
                          markerEnd="url(#visual-scene-arrow)"
                        />
                      );
                    })()}
                </svg>

                {value.nodes.length === 0 && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6 text-center text-[12px] leading-5 text-text-muted">
                    Drag a node type here from the sidebar to start your visual.
                  </div>
                )}

                {value.nodes.map((node, index) => {
                  const meta = NODE_CATEGORIES.find(
                    (category) => category.value === node.category,
                  );
                  const isSelected = selectedNodeId === node.id;
                  const isConnectionSource = connectingFrom === node.id;
                  const isConnectionTarget = connectionTargetId === node.id;
                  return (
                    <div
                      key={node.id}
                      role="button"
                      tabIndex={0}
                      data-visual-node-id={node.id}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          setSelectedNodeId(node.id);
                        }
                      }}
                      onPointerDown={(event) => handleNodePointerDown(event, node, index)}
                      onPointerMove={handleNodePointerMove}
                      onPointerUp={handleNodePointerUp}
                      onPointerCancel={handleNodePointerUp}
                      onContextMenu={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        setSelectedNodeId(node.id);
                        setContextMenu({
                          nodeId: node.id,
                          x: event.clientX,
                          y: event.clientY,
                        });
                      }}
                      aria-label={`Move ${node.label || meta?.label || "node"} node`}
                      className={cn(
                        "group/node absolute flex cursor-grab touch-none select-none items-center gap-2 rounded-[10px] border bg-surface px-2.5 text-left shadow-[var(--shadow-sm)] transition-[border-color,box-shadow] active:cursor-grabbing",
                        isConnectionTarget
                          ? "border-primary ring-2 ring-primary/40"
                          : isConnectionSource
                            ? "border-primary ring-2 ring-primary/25"
                            : isSelected
                              ? "border-primary ring-2 ring-primary/25"
                              : "border-line hover:border-border-strong",
                        draggingId === node.id && "opacity-85 shadow-[var(--shadow-md)]",
                      )}
                      style={{
                        left: Number(node.x) || 0,
                        top: Number(node.y) || 0,
                        width: CANVAS_NODE_WIDTH,
                        height: CANVAS_NODE_HEIGHT,
                      }}
                    >
                      <span
                        aria-hidden="true"
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px]"
                        style={{
                          background: meta?.surface || "#eaf3ed",
                          color: meta?.ink || "#153f32",
                        }}
                      >
                        <NodeGlyph category={node.category} size={14} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12px] font-semibold text-text-primary">
                          {node.label || "Untitled node"}
                        </span>
                        <span className="mt-0.5 block truncate text-[10px] uppercase tracking-[0.08em] text-text-muted">
                          {meta?.label || node.category}
                        </span>
                      </span>

                      {(node.hoverSummary || node.deepDetail) && (
                        <span
                          role="tooltip"
                          className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 hidden w-[220px] -translate-x-1/2 whitespace-normal rounded-[10px] border border-line bg-surface px-3 py-2 text-[11.5px] font-normal leading-5 text-text-secondary shadow-[var(--shadow-lg)] group-hover/node:block group-focus-visible/node:block"
                        >
                          <span
                            className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.1em]"
                            style={{ color: meta?.ink || "#153f32" }}
                          >
                            {meta?.label || node.category}
                          </span>
                          {node.hoverSummary || node.deepDetail}
                        </span>
                      )}

                      <button
                        type="button"
                        aria-label={`Connect from ${node.label || meta?.label || "node"}`}
                        title="Drag to another node to connect"
                        onPointerDown={(event) => startConnection(event, node.id)}
                        onClick={(event) => event.stopPropagation()}
                        className="absolute -right-2 top-1/2 z-10 flex h-4 w-4 -translate-y-1/2 touch-none items-center justify-center rounded-full border-2 border-surface bg-primary shadow-sm transition-transform hover:scale-125 cursor-crosshair"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <p className="mt-2 text-[11.5px] leading-5 text-text-muted">
            Click a node type to add it. Drag a node to move it, or drag the
            round dot to connect two nodes. Use Undo and Redo below the canvas
            header to fix mistakes.
          </p>
        </div>

        <Section
          title="Base diagram store"
          meta={`${selectedLibrary.size} selected`}
          defaultOpen={false}
        >
          <p className="mb-2 text-[11.5px] leading-5 text-text-muted">
            Pick one or several pre-built diagrams and merge them into this
            scene. Their nodes and connections are added side by side.
          </p>

          <div className="grid gap-2 sm:grid-cols-2">
            {BASE_DIAGRAMS.map((diagram) => {
              const checked = selectedLibrary.has(diagram.id);
              return (
                <label
                  key={diagram.id}
                  className={cn(
                    "flex cursor-pointer items-start gap-2.5 rounded-[10px] border p-3 transition-colors",
                    checked
                      ? "border-primary bg-mint/40"
                      : "border-line bg-canvas/50 hover:border-primary/40 hover:bg-sage/40",
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      setSelectedLibrary((previous) => {
                        const next = new Set(previous);
                        if (next.has(diagram.id)) next.delete(diagram.id);
                        else next.add(diagram.id);
                        return next;
                      })
                    }
                    className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
                  />
                  <span className="min-w-0">
                    <span className="block text-[12.5px] font-semibold text-text-primary">
                      {diagram.label}
                    </span>
                    <span className="mt-0.5 block text-[11.5px] leading-4 text-text-muted">
                      {diagram.description}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              disabled={selectedLibrary.size === 0}
              onClick={() => {
                const chosen = BASE_DIAGRAMS.filter((diagram) =>
                  selectedLibrary.has(diagram.id),
                );
                const merged = mergeDiagrams(chosen, value);
                recordChange(merged);
                setSelectedLibrary(new Set());
              }}
            >
              Merge selected into scene
            </Button>
            <Button
              size="sm"
              variant="ghost"
              disabled={selectedLibrary.size === 0}
              onClick={() => {
                const chosen = BASE_DIAGRAMS.filter((diagram) =>
                  selectedLibrary.has(diagram.id),
                );
                const merged = mergeDiagrams(chosen, null);
                recordChange(merged);
                setSelectedLibrary(new Set());
              }}
            >
              Replace with selected
            </Button>
          </div>
        </Section>

        <Section
          title="Nodes"
          meta={`${value.nodes.length}/${MAX_VISUAL_NODES}`}
          action={
            <Button
              size="sm"
              variant="ghost"
              iconLeft={Plus}
              disabled={value.nodes.length >= MAX_VISUAL_NODES}
              onClick={() => addNode()}
            >
              Add node
            </Button>
          }
        >
          <div className="space-y-2">
            {value.nodes.map((node, index) => {
              const meta = NODE_CATEGORIES.find(
                (category) => category.value === node.category,
              );
              const isOpen = expandedNodeId === node.id;
              return (
                <div
                  key={`${node.id}-${index}`}
                  className={cn(
                    "rounded-[10px] border bg-canvas/60",
                    isOpen ? "border-primary/50" : "border-line",
                  )}
                >
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => {
                        setExpandedNodeId(isOpen ? null : node.id);
                        setSelectedNodeId(node.id);
                      }}
                      className="flex min-w-0 flex-1 items-center gap-2 rounded-[8px] px-2 py-1.5 text-left hover:bg-surface"
                    >
                      {isOpen ? (
                        <ChevronDown
                          size={13}
                          className="shrink-0 text-text-muted"
                          aria-hidden="true"
                        />
                      ) : (
                        <ChevronRight
                          size={13}
                          className="shrink-0 text-text-muted"
                          aria-hidden="true"
                        />
                      )}
                      <span
                        aria-hidden="true"
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px]"
                        style={{
                          background: meta?.surface || "#eaf3ed",
                          color: meta?.ink || "#153f32",
                        }}
                      >
                        <NodeGlyph category={node.category} size={13} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12px] font-semibold text-text-primary">
                          {node.label || "Untitled node"}
                        </span>
                        <span className="block truncate text-[10.5px] text-text-muted">
                          {meta?.label || node.category} · x {Number(node.x) || 0}, y{" "}
                          {Number(node.y) || 0}
                        </span>
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove node ${index + 1}`}
                      disabled={value.nodes.length === 1}
                      onClick={() => removeNode(index)}
                      className="mr-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-text-muted hover:bg-error-soft hover:text-error disabled:opacity-30"
                    >
                      <Trash2 size={13} aria-hidden="true" />
                    </button>
                  </div>

                  {isOpen && (
                    <div className="space-y-2 border-t border-border-subtle p-2">
                      <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_130px_68px_68px]">
                        <input
                          className={compactFieldClass}
                          value={node.label}
                          onChange={(event) =>
                            patchNode(index, { label: event.target.value })
                          }
                          maxLength={120}
                          placeholder={`Node ${index + 1} label`}
                          aria-label={`Node ${index + 1} label`}
                        />
                        <select
                          className={compactFieldClass}
                          value={node.category}
                          onChange={(event) =>
                            patchNode(index, { category: event.target.value })
                          }
                          aria-label={`Node ${index + 1} category`}
                        >
                          {NODE_CATEGORIES.map((category) => (
                            <option key={category.value} value={category.value}>
                              {category.label}
                            </option>
                          ))}
                        </select>
                        <input
                          type="number"
                          className={cn(compactFieldClass, "tabular-nums")}
                          value={node.x}
                          onChange={(event) =>
                            patchNode(index, { x: Number(event.target.value) })
                          }
                          aria-label={`Node ${index + 1} x position`}
                        />
                        <input
                          type="number"
                          className={cn(compactFieldClass, "tabular-nums")}
                          value={node.y}
                          onChange={(event) =>
                            patchNode(index, { y: Number(event.target.value) })
                          }
                          aria-label={`Node ${index + 1} y position`}
                        />
                      </div>

                      <div className="grid gap-2 sm:grid-cols-2">
                        <label className="block">
                          <span className="text-[11px] text-text-muted">
                            Hover summary (one line)
                          </span>
                          <input
                            className={cn(compactFieldClass, "mt-1")}
                            value={node.hoverSummary}
                            onChange={(event) =>
                              patchNode(index, { hoverSummary: event.target.value })
                            }
                            maxLength={280}
                            placeholder="The browser sends an HTTPS request"
                          />
                        </label>

                        <label className="block">
                          <span className="text-[11px] text-text-muted">
                            Code snippet (optional)
                          </span>
                          <input
                            className={cn(
                              compactFieldClass,
                              "mt-1 font-mono text-[11.5px]",
                            )}
                            value={node.codeSnippet}
                            onChange={(event) =>
                              patchNode(index, { codeSnippet: event.target.value })
                            }
                            maxLength={4000}
                            placeholder="GET /api/courses"
                          />
                        </label>
                      </div>

                      <label className="block">
                        <span className="text-[11px] text-text-muted">
                          Deep detail (inspector)
                        </span>
                        <textarea
                          className={cn(
                            compactFieldClass,
                            "mt-1 h-16 resize-y py-1.5 leading-5",
                          )}
                          value={node.deepDetail}
                          onChange={(event) =>
                            patchNode(index, { deepDetail: event.target.value })
                          }
                          maxLength={2000}
                          placeholder="What happens inside this step, and why it matters."
                        />
                      </label>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Section>

        <Section
          title="Connections"
          meta={`${value.edges.length}/${MAX_VISUAL_EDGES}`}
          action={
            <Button
              size="sm"
              variant="ghost"
              iconLeft={Plus}
              disabled={
                value.nodes.length < 2 || value.edges.length >= MAX_VISUAL_EDGES
              }
              onClick={addEdge}
            >
              Add connection
            </Button>
          }
        >
          {value.edges.length === 0 ? (
            <p className="rounded-[8px] border border-dashed border-line px-3 py-2 text-[12px] text-text-muted">
              No connections yet. Add at least two nodes, then link them in the
              order the system runs.
            </p>
          ) : (
            <div className="space-y-1.5">
              {value.edges.map((edge, index) => (
                <div
                  key={`${edge.from}-${edge.to}-${index}`}
                  className="grid gap-1.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_60px_32px]"
                >
                  <select
                    className={compactFieldClass}
                    value={edge.from}
                    onChange={(event) =>
                      patchEdge(index, { from: event.target.value })
                    }
                    aria-label={`Connection ${index + 1} source`}
                  >
                    {value.nodes.map((node) => (
                      <option key={node.id} value={node.id}>
                        {node.label || node.id}
                      </option>
                    ))}
                  </select>

                  <select
                    className={compactFieldClass}
                    value={edge.to}
                    onChange={(event) => patchEdge(index, { to: event.target.value })}
                    aria-label={`Connection ${index + 1} target`}
                  >
                    {value.nodes.map((node) => (
                      <option key={node.id} value={node.id}>
                        {node.label || node.id}
                      </option>
                    ))}
                  </select>

                  <input
                    className={compactFieldClass}
                    value={edge.label}
                    onChange={(event) =>
                      patchEdge(index, { label: event.target.value })
                    }
                    maxLength={120}
                    placeholder="HTTPS request"
                    aria-label={`Connection ${index + 1} label`}
                  />

                  <input
                    type="number"
                    min={1}
                    className={cn(compactFieldClass, "tabular-nums")}
                    value={edge.stepOrder}
                    onChange={(event) =>
                      patchEdge(index, { stepOrder: Number(event.target.value) })
                    }
                    aria-label={`Connection ${index + 1} step order`}
                  />

                  <button
                    type="button"
                    aria-label={`Remove connection ${index + 1}`}
                    onClick={() => removeEdge(index)}
                    className="flex h-8 items-center justify-center rounded-[8px] text-text-muted hover:bg-error-soft hover:text-error"
                  >
                    <Trash2 size={13} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </Section>

        {error && (
          <p className="flex items-start gap-1.5 text-[12px] leading-5 text-warning" role="status">
            <AlertCircle size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
            {error}
          </p>
        )}

      </div>

      {previewOpen && !error && (
        <div className="border-t border-border-subtle px-4 py-4">
          <VisualErrorBoundary>
            <VisualLessonExplorer scene={value} compact />
          </VisualErrorBoundary>
        </div>
      )}

      {contextMenu && contextNode && (
        <div
          ref={menuRef}
          role="menu"
          aria-label="Node actions"
          onContextMenu={(event) => event.preventDefault()}
          className="fixed z-50 w-44 rounded-[10px] border border-line bg-surface p-1 shadow-[var(--shadow-lg)]"
          style={{
            left: Math.max(8, Math.min(contextMenu.x, window.innerWidth - 184)),
            top: Math.max(8, Math.min(contextMenu.y, window.innerHeight - 132)),
          }}
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setSelectedNodeId(contextNode.id);
              setExpandedNodeId(contextNode.id);
              setContextMenu(null);
            }}
            className="flex w-full items-center gap-2 rounded-[7px] px-2 py-1.5 text-left text-[12px] font-medium text-text-primary hover:bg-sage/50"
          >
            <Pencil size={13} aria-hidden="true" />
            Edit node
          </button>
          <button
            type="button"
            role="menuitem"
            disabled={value.nodes.length >= MAX_VISUAL_NODES}
            onClick={() => {
              duplicateNode(contextNode);
              setContextMenu(null);
            }}
            className="flex w-full items-center gap-2 rounded-[7px] px-2 py-1.5 text-left text-[12px] font-medium text-text-primary hover:bg-sage/50 disabled:opacity-40"
          >
            <Copy size={13} aria-hidden="true" />
            Duplicate node
          </button>
          <button
            type="button"
            role="menuitem"
            disabled={value.nodes.length === 1}
            onClick={() => {
              removeNode(contextNodeIndex);
              setContextMenu(null);
            }}
            className="flex w-full items-center gap-2 rounded-[7px] px-2 py-1.5 text-left text-[12px] font-medium text-error hover:bg-error-soft disabled:opacity-40"
          >
            <Trash2 size={13} aria-hidden="true" />
            Remove node
          </button>
        </div>
      )}
    </div>
  );
};

export default VisualSceneEditor;
