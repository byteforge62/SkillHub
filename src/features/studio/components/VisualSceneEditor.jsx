import { useMemo, useState } from "react";
import { AlertCircle, LayoutGrid, Plus, Trash2 } from "lucide-react";

import Button from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import VisualLessonExplorer from "@/features/learning/components/visual/VisualLessonExplorer";
import VisualErrorBoundary from "@/features/learning/components/visual/VisualErrorBoundary";
import NodeGlyph from "@/features/learning/components/visual/visualNodeIcons";
import { VISUAL_PRESETS } from "./visualScenePresets";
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

const textareaClass = cn(fieldClass, "h-20 resize-y py-2 leading-5");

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

  const error = useMemo(() => validateVisualScene(value), [value]);

  const patch = (fields) => onChange({ ...blankScene(), ...value, ...fields });

  const patchNode = (index, fields) => {
    const nodes = value.nodes.map((node, nodeIndex) =>
      nodeIndex === index ? { ...node, ...fields } : node,
    );
    onChange({ ...value, nodes });
  };

  const addNode = (category = "server") => {
    if (value.nodes.length >= MAX_VISUAL_NODES) return;
    const nodes = [
      ...value.nodes,
      {
        id: nextNodeId(value.nodes),
        label: "",
        category,
        x: 90 + (value.nodes.length % 3) * 260,
        y: 140 + Math.floor(value.nodes.length / 3) * 150,
        hoverSummary: "",
        deepDetail: "",
        codeSnippet: "",
      },
    ];
    onChange({ ...value, nodes });
  };

  const removeNode = (index) => {
    const node = value.nodes[index];
    const nodes = value.nodes.filter((_, nodeIndex) => nodeIndex !== index);
    const edges = value.edges.filter(
      (edge) => edge.from !== node.id && edge.to !== node.id,
    );
    onChange({ ...value, nodes, edges });
  };

  const patchEdge = (index, fields) => {
    const edges = value.edges.map((edge, edgeIndex) =>
      edgeIndex === index ? { ...edge, ...fields } : edge,
    );
    onChange({ ...value, edges });
  };

  const addEdge = () => {
    if (value.nodes.length < 2 || value.edges.length >= MAX_VISUAL_EDGES) return;
    onChange({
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
    onChange({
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

          <Button size="sm" variant="secondary" iconLeft={Plus} onClick={() => onChange(blankScene())}>
            Add visual
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-[12px] border border-line bg-surface">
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
            onClick={() => setPreviewOpen((open) => !open)}
          >
            {previewOpen ? "Hide preview" : "Preview"}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => onChange(null)}>
            Remove
          </Button>
        </div>
      </div>

      <div className="space-y-4 px-4 py-4">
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

          <div className="flex flex-wrap gap-1.5">
            {NODE_CATEGORIES.map((category) => (
              <button
                key={category.value}
                type="button"
                disabled={value.nodes.length >= MAX_VISUAL_NODES}
                onClick={() => addNode(category.value)}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1.5 text-[11.5px] font-medium text-text-secondary transition-colors hover:border-border-strong hover:text-primary-strong disabled:opacity-40"
                title={`Add a ${category.label.toLowerCase()} node`}
              >
                <span
                  aria-hidden="true"
                  className="flex h-4 w-4 items-center justify-center rounded-[4px]"
                  style={{ background: category.surface, color: category.ink }}
                >
                  <NodeGlyph category={category.value} size={10} />
                </span>
                {category.label}
              </button>
            ))}
          </div>

          <p className="mt-2 text-[11.5px] leading-5 text-text-muted">
            Every type gets its own icon on the 2D map and its own model in the 3D
            view, so a server reads as a server and a database as a database.
          </p>
        </div>

        <div>
          <p className="mb-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-text-muted">
            Start from the library
          </p>

          <div className="grid gap-2 sm:grid-cols-2">
            {VISUAL_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  if (
                    (value.nodes.length > 1 || value.edges.length > 0) &&
                    !window.confirm("Replace the current diagram with this template?")
                  ) {
                    return;
                  }
                  onChange(preset.build());
                }}
                className="rounded-[10px] border border-line bg-canvas/50 p-3 text-left transition-colors hover:border-primary/40 hover:bg-sage/40"
              >
                <span className="block text-[12.5px] font-semibold text-text-primary">
                  {preset.label}
                </span>
                <span className="mt-0.5 block text-[11.5px] leading-4 text-text-muted">
                  {preset.description}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-text-muted">
              Nodes
            </p>
            <Button
              size="sm"
              variant="ghost"
              iconLeft={Plus}
              disabled={value.nodes.length >= MAX_VISUAL_NODES}
              onClick={addNode}
            >
              Add node
            </Button>
          </div>

          <div className="space-y-2.5">
            {value.nodes.map((node, index) => (
              <div
                key={`${node.id}-${index}`}
                className="rounded-[10px] border border-line bg-canvas/60 p-3"
              >
                <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_130px_72px_72px_32px]">
                  <input
                    className={fieldClass}
                    value={node.label}
                    onChange={(event) => patchNode(index, { label: event.target.value })}
                    maxLength={120}
                    placeholder={`Node ${index + 1} label`}
                    aria-label={`Node ${index + 1} label`}
                  />
                  <select
                    className={fieldClass}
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
                    className={cn(fieldClass, "tabular-nums")}
                    value={node.x}
                    onChange={(event) =>
                      patchNode(index, { x: Number(event.target.value) })
                    }
                    aria-label={`Node ${index + 1} x position`}
                  />
                  <input
                    type="number"
                    className={cn(fieldClass, "tabular-nums")}
                    value={node.y}
                    onChange={(event) =>
                      patchNode(index, { y: Number(event.target.value) })
                    }
                    aria-label={`Node ${index + 1} y position`}
                  />
                  <button
                    type="button"
                    aria-label={`Remove node ${index + 1}`}
                    disabled={value.nodes.length === 1}
                    onClick={() => removeNode(index)}
                    className="flex h-9 items-center justify-center rounded-[8px] text-text-muted hover:bg-error-soft hover:text-error disabled:opacity-30"
                  >
                    <Trash2 size={13} aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-[11.5px] text-text-muted">
                      Hover summary (one line)
                    </span>
                    <input
                      className={cn(fieldClass, "mt-1")}
                      value={node.hoverSummary}
                      onChange={(event) =>
                        patchNode(index, { hoverSummary: event.target.value })
                      }
                      maxLength={280}
                      placeholder="The browser sends an HTTPS request"
                    />
                  </label>

                  <label className="block">
                    <span className="text-[11.5px] text-text-muted">
                      Code snippet (optional)
                    </span>
                    <input
                      className={cn(fieldClass, "mt-1 font-mono text-[11.5px]")}
                      value={node.codeSnippet}
                      onChange={(event) =>
                        patchNode(index, { codeSnippet: event.target.value })
                      }
                      maxLength={4000}
                      placeholder="GET /api/courses"
                    />
                  </label>
                </div>

                <label className="mt-2 block">
                  <span className="text-[11.5px] text-text-muted">
                    Deep detail (inspector)
                  </span>
                  <textarea
                    className={cn(textareaClass, "mt-1")}
                    value={node.deepDetail}
                    onChange={(event) =>
                      patchNode(index, { deepDetail: event.target.value })
                    }
                    maxLength={2000}
                    placeholder="What happens inside this step, and why it matters."
                  />
                </label>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-text-muted">
              Connections
            </p>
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
          </div>

          {value.edges.length === 0 ? (
            <p className="rounded-[8px] border border-dashed border-line px-3 py-2.5 text-[12px] text-text-muted">
              No connections yet. Add at least two nodes, then link them in the
              order the system runs.
            </p>
          ) : (
            <div className="space-y-2">
              {value.edges.map((edge, index) => (
                <div
                  key={`${edge.from}-${edge.to}-${index}`}
                  className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_72px_32px]"
                >
                  <select
                    className={fieldClass}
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
                    className={fieldClass}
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
                    className={fieldClass}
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
                    className={cn(fieldClass, "tabular-nums")}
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
                    className="flex h-9 items-center justify-center rounded-[8px] text-text-muted hover:bg-error-soft hover:text-error"
                  >
                    <Trash2 size={13} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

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
    </div>
  );
};

export default VisualSceneEditor;
