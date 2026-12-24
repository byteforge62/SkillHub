import { Fragment, useMemo, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { ArrowDown, Check, RotateCcw, Route } from "lucide-react";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";

import { saveRoadmapProgress } from "../api/skillTreeApi";
import { writeProgress } from "../roadmapProgressStorage";
import useRoadmapProgress from "../useRoadmapProgress";
import RoadmapGraph from "./RoadmapGraph";

const legendKind = (legend) => {
  const value = String(legend || "").toLowerCase();

  if (value.startsWith("personal recommendation")) return "recommended";
  if (value.startsWith("alternative")) return "alternative";
  if (value.startsWith("order not strict")) return "flexible";
  return "other";
};

const LEGEND_STYLES = {
  recommended: { label: "Recommended", className: "bg-sage text-primary-strong" },
  alternative: { label: "Alternative", className: "bg-warning-soft text-warning" },
  flexible: {
    label: "Flexible order",
    className: "border border-line bg-surface text-text-muted",
  },
  other: { label: "", className: "border border-line bg-surface text-text-muted" },
};

const legendBadge = (legend) => {
  const kind = legendKind(legend);
  const style = LEGEND_STYLES[kind];

  return {
    label: kind === "other" ? legend : style.label,
    className: style.className,
  };
};

/**
 * The server returns steps in drawing order and sets parentId only when a
 * subtopic is clearly linked to a topic. Linked subtopics sit on a branch
 * under their topic. Other subtopics stay as their own cards in the flow.
 */
const buildFlow = (steps = []) => {
  const nodesById = new Map();

  steps.forEach((step) => {
    if (step.kind === "stage") return;
    nodesById.set(step.id, { ...step, children: [] });
  });

  const stages = [];
  let stage = { id: "start", label: null, nodes: [] };

  stages.push(stage);

  steps.forEach((step) => {
    if (step.kind === "stage") {
      stage = { id: step.id, label: step.label, nodes: [] };
      stages.push(stage);
      return;
    }

    const node = nodesById.get(step.id);
    if (!node) return;

    if (step.kind === "subtopic" && step.parentId) {
      const parent = nodesById.get(step.parentId);

      if (parent && parent.kind === "topic") {
        parent.children.push(node);
        return;
      }
    }

    stage.nodes.push(node);
  });

  return stages.filter((item) => item.label || item.nodes.length > 0);
};

const FlowBadge = ({ legend }) => {
  if (!legend) return null;
  const badge = legendBadge(legend);

  return (
    <span
      className={cn(
        "shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-medium",
        badge.className,
      )}
    >
      {badge.label}
    </span>
  );
};

const CheckButton = ({ step, done, onToggle, size = "md" }) => (
  <button
    type="button"
    aria-pressed={done}
    aria-label={
      done
        ? `Mark ${step.label} as not done`
        : `Mark ${step.label} as done`
    }
    title={done ? "Done. Click to clear." : "Mark as done"}
    onClick={() => onToggle(step.id)}
    className={cn(
      "inline-flex shrink-0 items-center justify-center rounded-full border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
      size === "md" ? "h-7 w-7" : "h-5 w-5",
      done
        ? "border-primary bg-primary text-on-primary"
        : "border-border-strong bg-surface text-text-muted hover:border-primary hover:text-primary-strong",
    )}
  >
    {done ? (
      <Check size={size === "md" ? 15 : 12} strokeWidth={2.6} aria-hidden="true" />
    ) : (
      <span
        aria-hidden="true"
        className={cn(
          "rounded-full bg-border-strong",
          size === "md" ? "h-1.5 w-1.5" : "h-1 w-1",
        )}
      />
    )}
  </button>
);

const FlowNode = ({ node, done, onToggle }) => {
  const isDone = done.has(node.id);
  const children = node.children || [];

  return (
    <li className="relative">
      <div
        className={cn(
          "rounded-[12px] border px-3 py-2.5 transition-colors",
          isDone
            ? "border-primary/40 bg-mint-soft"
            : "border-line bg-surface",
        )}
      >
        <div className="flex items-start gap-2.5">
          <CheckButton step={node} done={isDone} onToggle={onToggle} />

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span
                className={cn(
                  "text-[13px] font-semibold leading-5",
                  isDone
                    ? "text-text-muted line-through decoration-primary/50"
                    : "text-text-primary",
                )}
              >
                {node.label}
              </span>
              <FlowBadge legend={node.legend} />
            </div>
            <span className="mt-0.5 block text-[10.5px] font-semibold text-text-muted">
              Step {node.order}
            </span>
          </div>
        </div>

        {children.length > 0 && (
          <ul className="ml-3.5 mt-2 space-y-1.5 border-l-2 border-dashed border-line pl-3.5">
            {children.map((child) => {
              const childDone = done.has(child.id);
              const badge = child.legend ? legendBadge(child.legend) : null;

              return (
                <li
                  key={child.id}
                  className={cn(
                    "relative flex items-start gap-2 rounded-[9px] px-2 py-1.5 transition-colors",
                    childDone ? "bg-sage/50" : "bg-background-subtle",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="absolute -left-[18px] top-1/2 h-px w-[18px] bg-line"
                  />
                  <CheckButton
                    step={child}
                    done={childDone}
                    onToggle={onToggle}
                    size="sm"
                  />
                  <span
                    className={cn(
                      "min-w-0 flex-1 text-[12.5px] leading-5",
                      childDone
                        ? "text-text-muted line-through decoration-primary/50"
                        : "text-text-secondary",
                    )}
                  >
                    {child.label}
                  </span>
                  {badge && (
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium",
                        badge.className,
                      )}
                    >
                      {badge.label}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </li>
  );
};

/** Flow chart and marks for one roadmap, with its saved progress. */
const RoadmapFlowBoard = ({ roadmap, initialDone, canSync }) => {
  const stages = useMemo(() => buildFlow(roadmap.steps), [roadmap.steps]);
  const checkable = useMemo(
    () =>
      roadmap.steps.filter(
        (step) => step.kind === "topic" || step.kind === "subtopic",
      ),
    [roadmap.steps],
  );
  const [done, setDone] = useState(() => new Set(initialDone));
  const [viewMode, setViewMode] = useState("graph");

  const { mutate: pushProgress } = useMutation({
    mutationFn: (stepIds) => saveRoadmapProgress(roadmap.slug, stepIds),
  });

  const persist = (next) => {
    setDone(next);
    writeProgress(roadmap.slug, next);
    if (canSync) pushProgress([...next]);
  };

  const toggle = (stepId) => {
    const next = new Set(done);
    if (next.has(stepId)) next.delete(stepId);
    else next.add(stepId);
    persist(next);
  };

  const reset = () => {
    persist(new Set());
  };

  const doneCount = checkable.filter((step) => done.has(step.id)).length;
  const total = checkable.length;
  const percent = total ? Math.round((doneCount / total) * 100) : 0;

  return (
    <Card className="mt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="flex items-center gap-2 text-[14px] font-semibold tracking-[-0.02em]">
            <Route size={15} aria-hidden="true" className="text-primary-strong" />
            Roadmap flow
          </h3>
          <div
            className="inline-flex items-center gap-0.5 rounded-full border border-line bg-background-subtle p-0.5"
            role="group"
            aria-label="Roadmap view"
          >
            {[
              { value: "graph", label: "Graph" },
              { value: "list", label: "List" },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={viewMode === option.value}
                onClick={() => setViewMode(option.value)}
                className={cn(
                  "rounded-full px-2.5 py-1 text-[11.5px] font-medium transition-colors",
                  viewMode === option.value
                    ? "bg-primary text-on-primary"
                    : "text-text-secondary hover:text-primary-strong",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-[11.5px] text-text-muted">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-primary" />
            Recommended
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11.5px] text-text-muted">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-warning" />
            Alternative
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11.5px] text-text-muted">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-border-strong"
            />
            Flexible order
          </span>
        </div>
      </div>

      {/* Progress summary */}
      <div className="mt-3 rounded-[10px] border border-line bg-background-subtle px-3 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[12.5px] font-medium text-text-primary">
            {doneCount} of {total} steps done
            <span className="ml-1.5 text-text-muted">({percent}%)</span>
          </p>
          {doneCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              iconLeft={RotateCcw}
              onClick={reset}
            >
              Reset progress
            </Button>
          )}
        </div>
        <div
          className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface"
          role="progressbar"
          aria-label="Roadmap progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      {/* Graph view, drawn with roadmap.sh positions, or the plain list */}
      {viewMode === "graph" && roadmap.graph?.nodes?.length > 0 ? (
        <div className="mt-4">
          <RoadmapGraph graph={roadmap.graph} done={done} onToggle={toggle} />
        </div>
      ) : (
        <div className="mt-4 space-y-5">
          {stages.map((stage) => (
            <section key={stage.id}>
              {stage.label && (
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-primary-soft px-2.5 py-1 text-[11px] font-semibold text-primary-strong">
                    {stage.label}
                  </span>
                  <span aria-hidden="true" className="h-px flex-1 bg-line" />
                </div>
              )}

              <ol className={cn("space-y-2", stage.label && "mt-3")}>
                {stage.nodes.map((node, index) => (
                  <Fragment key={node.id}>
                    {index > 0 && (
                      <li aria-hidden="true" className="flex justify-center">
                        <ArrowDown
                          size={14}
                          className="text-border-strong"
                        />
                      </li>
                    )}
                    <FlowNode node={node} done={done} onToggle={toggle} />
                  </Fragment>
                ))}
              </ol>
            </section>
          ))}
        </div>
      )}

      <p className="mt-4 text-[11.5px] leading-5 text-text-muted">
        Click a step to mark it done. Your progress is saved in this browser
        and on your account, so it follows you to other devices. The graph
        uses the same layout as roadmap.sh. Use the list view for a plain
        reading order.
      </p>
    </Card>
  );
};

/**
 * Flow-chart view of one roadmap.sh roadmap. Every topic and subtopic can be
 * marked as done, like on roadmap.sh. Marks are saved in this browser and on
 * the signed-in account, so they follow the learner across devices.
 */
const ExternalRoadmapFlow = ({ roadmap }) => {
  const { ready, signedIn, initialDone } = useRoadmapProgress(roadmap.slug);

  // Wait for the account marks before the flow starts, so the first paint
  // already shows the saved progress and any copied guest marks.
  if (!ready) {
    return (
      <Card className="mt-4" role="status">
        <div className="flex items-center gap-2">
          <Route size={15} aria-hidden="true" className="text-primary-strong" />
          <Skeleton className="h-4 w-36" />
        </div>
        <Skeleton className="mt-3 h-14 rounded-[10px]" />
        <Skeleton className="mt-3 h-24 rounded-[12px]" />
        <span className="sr-only">Loading your roadmap progress…</span>
      </Card>
    );
  }

  return (
    <RoadmapFlowBoard
      key={`${roadmap.slug}:${signedIn ? "account" : "guest"}`}
      roadmap={roadmap}
      initialDone={initialDone}
      canSync={signedIn}
    />
  );
};

export default ExternalRoadmapFlow;
