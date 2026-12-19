import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import {
  Background,
  Controls,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from "lucide-react";

import { cn } from "@/lib/cn";
import VisualErrorBoundary from "./VisualErrorBoundary";
import VisualSceneSvg from "./VisualSceneSvg";
import NodeGlyph from "./visualNodeIcons";
import {
  buildVisualSteps,
  categoryMeta,
  normalizeVisualScene,
  visualModeLabel,
} from "./visualSceneUtils";

// Three.js is only pulled in when a learner asks for the 3D view, so it lands
// in its own async chunk and never runs in the initial route bundle.
const VisualDiorama3D = lazy(() => import("./VisualDiorama3D"));

const NODE_WIDTH = 220;

/**
 * A single diagram node. The hover summary is revealed by CSS alone so it
 * appears the instant the pointer enters, with no React re-render.
 */
const SceneNode = ({ data }) => {
  const meta = categoryMeta(data.category);

  return (
    <div className="group/node relative" style={{ width: NODE_WIDTH }}>
      <Handle
        type="target"
        position={Position.Left}
        style={{ width: 8, height: 8, background: meta.accent, border: "2px solid #ffffff" }}
      />
      <Handle
        type="source"
        position={Position.Right}
        style={{ width: 8, height: 8, background: meta.accent, border: "2px solid #ffffff" }}
      />

      {/* Live halo: the ring pulses only while this node is the current step. */}
      {data.isActive && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1 rounded-[15px] border border-primary/40 motion-safe:animate-pulse"
        />
      )}

      <div
        className={cn(
          "rounded-[12px] border bg-surface px-3.5 py-3 transition-all duration-200",
          data.isActive
            ? "border-primary shadow-[var(--shadow-hover)]"
            : "border-line shadow-[var(--shadow-xs)] group-hover/node:border-[color:var(--color-border-strong)] group-hover/node:shadow-[var(--shadow-md)]",
        )}
        style={
          data.isActive
            ? { boxShadow: `0 0 0 3px ${meta.surface}, 0 10px 24px rgba(21, 63, 50, 0.12)` }
            : undefined
        }
      >
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[7px]"
            style={{ background: meta.surface, color: meta.ink }}
          >
            <NodeGlyph category={data.category} size={13} />
          </span>
          <span
            className="truncate text-[10px] font-semibold uppercase tracking-[0.14em]"
            style={{ color: meta.ink }}
          >
            {meta.label}
          </span>
          {data.step ? (
            <span className="ml-auto shrink-0 rounded-full bg-sage px-1.5 py-0.5 text-[9.5px] font-semibold tabular-nums text-primary-strong">
              {data.step}
            </span>
          ) : null}
        </div>

        <p className="mt-1.5 text-[13px] font-semibold leading-5 text-text-primary">
          {data.label}
        </p>
        <p className="mt-1 line-clamp-2 text-[11.5px] leading-4 text-text-muted">
          {data.hoverSummary}
        </p>
      </div>

      {/* Hover tooltip — immediate, keyboard-independent, pointer-events none. */}
      <div
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 hidden w-[240px] -translate-x-1/2 rounded-[10px] border border-line bg-surface px-3 py-2 text-[11.5px] leading-5 text-text-secondary shadow-[var(--shadow-lg)] group-hover/node:block group-focus-within/node:block"
      >
        <span
          className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.14em]"
          style={{ color: meta.ink }}
        >
          {meta.label}
        </span>
        {data.hoverSummary}
      </div>
    </div>
  );
};

const nodeTypes = { scene: SceneNode };

const VisualLessonExplorer = ({ scene, compact = false, className }) => {
  const normalized = useMemo(() => normalizeVisualScene(scene), [scene]);
  const steps = useMemo(() => buildVisualSteps(scene), [scene]);
  const prefersReducedMotion = useReducedMotion();

  const [selectedId, setSelectedId] = useState(null);
  const [stepIndex, setStepIndex] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [viewMode, setViewMode] = useState("diagram");

  // A missing WebGL context or a lost GPU context falls back to the 2D map
  // instead of leaving an empty canvas.
  const handleUnsupported = useCallback(() => setViewMode("diagram"), []);

  // The 3D view reports the node id it hit; selecting it is the same action as
  // clicking a node on the 2D map, so the inspector stays in sync either way.
  const handleNodeClick3D = useCallback((nodeId) => {
    setPlaying(false);
    setStepIndex(-1);
    setSelectedId(nodeId);
  }, []);

  const activeStep = stepIndex >= 0 ? steps[stepIndex] : null;

  useEffect(() => {
    if (!playing) return undefined;

    const timer = setTimeout(() => {
      if (stepIndex >= steps.length - 1) {
        setPlaying(false);
        return;
      }
      setStepIndex((current) => current + 1);
    }, prefersReducedMotion ? 600 : 1700);

    return () => clearTimeout(timer);
  }, [playing, stepIndex, steps.length, prefersReducedMotion]);

  const activeNodeIds = useMemo(() => {
    if (!activeStep) return new Set();
    return new Set([activeStep.edge.from, activeStep.edge.to]);
  }, [activeStep]);

  const activeNodeIdList = useMemo(() => [...activeNodeIds], [activeNodeIds]);

  const focusNode = useMemo(() => {
    if (!normalized) return null;
    if (activeStep) return activeStep.to;
    if (selectedId) {
      return normalized.nodes.find((node) => node.id === selectedId) || null;
    }
    return normalized.nodes[0] || null;
  }, [normalized, activeStep, selectedId]);

  const flowNodes = useMemo(() => {
    if (!normalized) return [];
    return normalized.nodes.map((node) => ({
      id: node.id,
      type: "scene",
      position: { x: node.x, y: node.y },
      width: NODE_WIDTH,
      data: {
        label: node.label,
        category: node.category,
        hoverSummary: node.hoverSummary,
        isActive: activeNodeIds.has(node.id) || node.id === focusNode?.id,
        step:
          activeStep && activeStep.edge.to === node.id ? activeStep.step : null,
      },
    }));
  }, [normalized, activeNodeIds, focusNode, activeStep]);

  const flowEdges = useMemo(() => {
    if (!normalized) return [];
    const byId = new Map(normalized.nodes.map((node) => [node.id, node]));

    return normalized.edges.map((edge, index) => {
      const isActive =
        activeStep &&
        activeStep.edge.from === edge.from &&
        activeStep.edge.to === edge.to &&
        activeStep.edge.stepOrder === edge.stepOrder;

      const stroke = isActive ? categoryMeta(byId.get(edge.from)?.category).accent : "#cfc8b7";

      return {
        id: `edge-${index}-${edge.from}-${edge.to}`,
        source: edge.from,
        target: edge.to,
        label: edge.label,
        animated: Boolean(isActive) && !prefersReducedMotion,
        style: { stroke, strokeWidth: isActive ? 2 : 1.25 },
        markerEnd: { type: MarkerType.ArrowClosed, color: stroke, width: 16, height: 16 },
        labelStyle: { fontSize: 11, fill: "#4f5e56" },
        labelBgStyle: { fill: "#ffffff" },
        labelBgPadding: [6, 3],
        labelBgBorderRadius: 6,
      };
    });
  }, [normalized, activeStep, prefersReducedMotion]);

  if (!normalized) return null;

  const canPlay = steps.length > 0;

  const startFlow = () => {
    if (!canPlay) return;
    setSelectedId(null);
    setStepIndex(0);
    setPlaying(true);
  };

  const stopFlow = () => {
    setPlaying(false);
    setStepIndex(-1);
  };

  const goToStep = (nextIndex) => {
    if (nextIndex < 0 || nextIndex >= steps.length) return;
    setPlaying(false);
    setSelectedId(null);
    setStepIndex(nextIndex);
  };

  const handleNodeClick = (_event, node) => {
    setPlaying(false);
    setStepIndex(-1);
    setSelectedId(node.id);
  };

  return (
    <section
      className={cn(
        "overflow-hidden rounded-[14px] border border-line bg-paper/70",
        className,
      )}
      aria-label={`${normalized.title} interactive visual`}
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface px-4 py-3">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-primary-strong">
            <Sparkles size={11} aria-hidden="true" />
            {visualModeLabel(normalized.visualMode)}
          </p>
          <h3 className="mt-1 truncate text-[15px] font-semibold tracking-[-0.02em] text-text-primary">
            {normalized.title}
          </h3>
        </div>

        <div
          className="flex shrink-0 items-center rounded-full border border-line bg-surface p-0.5"
          role="group"
          aria-label="Visual rendering mode"
        >
          {[
            { value: "diagram", label: "2D map" },
            { value: "diorama", label: "3D view" },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={viewMode === option.value}
              onClick={() => setViewMode(option.value)}
              className={cn(
                "h-7 rounded-full px-2.5 text-[11.5px] font-medium transition-colors",
                viewMode === option.value
                  ? "bg-primary text-white"
                  : "text-text-secondary hover:text-primary-strong",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>

        {canPlay && (
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={playing ? () => setPlaying(false) : startFlow}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-[12px] font-medium text-primary-strong transition-colors hover:border-border-strong hover:bg-mint-soft"
            >
              {playing ? (
                <>
                  <Pause size={11} aria-hidden="true" /> Pause
                </>
              ) : (
                <>
                  <Play size={11} aria-hidden="true" /> Run the flow
                </>
              )}
            </button>

            <button
              type="button"
              onClick={stopFlow}
              aria-label="Reset the flow"
              title="Reset the flow"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface text-text-muted transition-colors hover:text-primary-strong"
            >
              <RotateCcw size={12} aria-hidden="true" />
            </button>
          </div>
        )}
      </header>

      <div
        className={cn(
          "grid",
          compact
            ? "grid-cols-1"
            : "lg:grid-cols-[minmax(0,1fr)_300px]",
        )}
      >
        <div
          className={cn(
            "relative border-line",
            compact ? "h-[280px]" : "h-[420px] lg:border-r",
          )}
        >
          {viewMode === "diorama" ? (
            <VisualErrorBoundary
              key={`diorama-${normalized.title}`}
              fallback={
                <VisualSceneSvg
                  scene={normalized}
                  message="3D view is unavailable on this device — showing the 2D map."
                />
              }
            >
              <Suspense
                fallback={
                  <VisualSceneSvg scene={normalized} message="Loading 3D view…" />
                }
              >
                <VisualDiorama3D
                  scene={normalized}
                  onUnsupported={handleUnsupported}
                  activeNodeIds={activeNodeIdList}
                  activeEdge={activeStep?.edge || null}
                  focusNodeId={focusNode?.id || null}
                  onSelectNode={handleNodeClick3D}
                />
              </Suspense>
            </VisualErrorBoundary>
          ) : (
          <ReactFlow
            nodes={flowNodes}
            edges={flowEdges}
            nodeTypes={nodeTypes}
            onNodeClick={handleNodeClick}
            onPaneClick={() => {
              setPlaying(false);
              setStepIndex(-1);
              setSelectedId(null);
            }}
            fitView
            fitViewOptions={{ padding: 0.28 }}
            minZoom={0.35}
            maxZoom={1.6}
            zoomOnScroll
            zoomOnPinch
            preventScrolling
            nodesDraggable={false}
            nodesConnectable={false}
            elementsSelectable={false}
          >
            <Background gap={22} size={1} color="#dcd8c9" />
            <Controls showInteractive={false} />
          </ReactFlow>
          )}

          {viewMode === "diorama" && (
            <div className="absolute inset-x-2 bottom-2 flex gap-1.5 overflow-x-auto rounded-full border border-line bg-surface/95 px-2 py-1.5 backdrop-blur">
              {normalized.nodes.map((node) => (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedId(node.id)}
                  className={cn(
                    "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors",
                    selectedId === node.id
                      ? "bg-primary text-white"
                      : "text-text-secondary hover:bg-sage hover:text-primary-strong",
                  )}
                >
                  {node.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Inspector */}
        <aside
          className={cn(
            "min-w-0 bg-surface",
            compact ? "border-t border-line" : "",
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={focusNode?.id || "empty"}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="px-4 py-4"
            >
              {focusNode ? (
                <>
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full"
                      style={{ background: categoryMeta(focusNode.category).accent }}
                    />
                    <p
                      className="text-[10.5px] font-semibold uppercase tracking-[0.14em]"
                      style={{ color: categoryMeta(focusNode.category).ink }}
                    >
                      {categoryMeta(focusNode.category).label}
                    </p>
                    {activeStep && (
                      <span className="ml-auto rounded-full bg-sage px-2 py-0.5 text-[10.5px] font-semibold tabular-nums text-primary-strong">
                        Step {activeStep.step}/{steps.length}
                      </span>
                    )}
                  </div>

                  <h4 className="mt-2 text-[14px] font-semibold leading-5 text-text-primary">
                    {focusNode.label}
                  </h4>

                  {activeStep?.edge.label && (
                    <p className="mt-1 text-[11.5px] text-text-muted">
                      Arrives via “{activeStep.edge.label}”
                    </p>
                  )}

                  <p className="mt-3 whitespace-pre-line text-[12.5px] leading-6 text-text-secondary">
                    {focusNode.deepDetail || focusNode.hoverSummary}
                  </p>

                  {focusNode.codeSnippet && (
                    <pre className="mt-3 max-h-40 overflow-auto rounded-[8px] border border-line bg-canvas px-3 py-2 font-mono text-[11px] leading-5 text-text-primary">
                      <code>{focusNode.codeSnippet}</code>
                    </pre>
                  )}
                </>
              ) : (
                <p className="text-[12.5px] leading-6 text-text-muted">
                  Select a node to read its breakdown.
                </p>
              )}
            </motion.div>
          </AnimatePresence>

          {canPlay && !compact && (
            <div className="border-t border-border-subtle px-4 py-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-text-muted">
                  Flow steps
                </p>
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    aria-label="Previous step"
                    disabled={stepIndex <= 0}
                    onClick={() => goToStep(stepIndex - 1)}
                    className="inline-flex h-6 w-6 items-center justify-center rounded-full text-text-muted hover:bg-sage hover:text-primary-strong disabled:opacity-30"
                  >
                    <ChevronLeft size={11} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next step"
                    disabled={stepIndex >= steps.length - 1}
                    onClick={() => goToStep(stepIndex + 1)}
                    className="inline-flex h-6 w-6 items-center justify-center rounded-full text-text-muted hover:bg-sage hover:text-primary-strong disabled:opacity-30"
                  >
                    <ChevronRight size={11} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <ol className="mt-2 max-h-[168px] space-y-0.5 overflow-y-auto pr-1">
                {steps.map((step, index) => (
                  <li key={`${step.edge.from}-${step.edge.to}-${step.step}`}>
                    <button
                      type="button"
                      aria-current={index === stepIndex ? "step" : undefined}
                      onClick={() => goToStep(index)}
                      className={cn(
                        "flex w-full items-start gap-2 rounded-[7px] px-1.5 py-1.5 text-left text-[11.5px] leading-4 transition-colors",
                        index === stepIndex
                          ? "bg-mint/70 text-primary-strong"
                          : "text-text-muted hover:bg-sage/60 hover:text-text-secondary",
                      )}
                    >
                      <span className="tabular-nums">{step.step}.</span>
                      <span className="min-w-0">
                        <span className="block truncate font-medium">
                          {step.from?.label} → {step.to?.label}
                        </span>
                        {step.edge.label && (
                          <span className="block truncate text-[10.5px]">
                            {step.edge.label}
                          </span>
                        )}
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </aside>
      </div>

      {!compact && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-line bg-surface px-4 py-2.5 text-[11px] text-text-muted">
          {normalized.nodes.length} node{normalized.nodes.length === 1 ? "" : "s"} ·{" "}
          {normalized.edges.length} connection
          {normalized.edges.length === 1 ? "" : "s"}
          <span className="inline-flex items-center gap-1">
            <span className="h-1 w-1 rounded-full bg-primary" aria-hidden="true" />
            Scroll over the visual to zoom in and out · hover a node for its summary · click for the full breakdown
          </span>
        </div>
      )}
    </section>
  );
};

export default VisualLessonExplorer;
export { VisualLessonExplorer };
