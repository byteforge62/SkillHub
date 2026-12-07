export const VISUAL_MODES = [
  "network-flow",
  "v8-runtime",
  "dom-tree",
  "database-lock",
  "docker-pipeline",
  "custom-diagram",
];

export const VISUAL_MODE_LABELS = {
  "network-flow": "Network flow",
  "v8-runtime": "V8 runtime",
  "dom-tree": "DOM tree",
  "database-lock": "Database lock",
  "docker-pipeline": "Docker pipeline",
  "custom-diagram": "Custom diagram",
};

export const MAX_VISUAL_NODES = 30;
export const MAX_VISUAL_EDGES = 50;

/* Palette values come from DESIGN.md tokens, never ad-hoc colours. */
export const NODE_CATEGORIES = [
  { value: "client", label: "Client", accent: "#16a880", surface: "#e3f5ee", ink: "#0b6b52" },
  { value: "server", label: "Server", accent: "#153f32", surface: "#eaf3ed", ink: "#153f32" },
  { value: "database", label: "Database", accent: "#9a5b09", surface: "#faf0d8", ink: "#7a4707" },
  { value: "queue", label: "Queue", accent: "#4e5d55", surface: "#efece2", ink: "#3b4741" },
  { value: "security", label: "Security", accent: "#c03a2b", surface: "#fbeae6", ink: "#96291d" },
  { value: "container", label: "Container", accent: "#2a6a52", surface: "#eaf3ed", ink: "#1c4a3a" },
];

const UNKNOWN_CATEGORY = {
  value: "custom",
  label: "Node",
  accent: "#6f7e75",
  surface: "#f5f3ec",
  ink: "#4f5e56",
};

export const categoryMeta = (value) =>
  NODE_CATEGORIES.find((category) => category.value === value) || UNKNOWN_CATEGORY;

export const visualModeLabel = (value) =>
  VISUAL_MODE_LABELS[value] || VISUAL_MODE_LABELS["custom-diagram"];

const toFinite = (value, fallback = 0) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
};

/**
 * Coerce a stored scene into a render-safe shape. Legacy lessons have no
 * scene at all, and hand-written API payloads may omit optional fields, so the
 * explorer never assumes a value it has not checked.
 */
export const normalizeVisualScene = (scene) => {
  if (!scene || typeof scene !== "object") return null;

  const sourceNodes = Array.isArray(scene.nodes) ? scene.nodes : [];
  const seen = new Set();

  const nodes = sourceNodes
    .filter((node) => node && typeof node.id === "string" && node.id.trim())
    .map((node) => {
      const id = node.id.trim();
      if (seen.has(id)) return null;
      seen.add(id);
      return {
        id,
        label: String(node.label || "Untitled node"),
        category: NODE_CATEGORIES.some((category) => category.value === node.category)
          ? node.category
          : "server",
        x: toFinite(node.x, 0),
        y: toFinite(node.y, 0),
        hoverSummary: String(node.hoverSummary || ""),
        deepDetail: String(node.deepDetail || ""),
        codeSnippet: String(node.codeSnippet || ""),
      };
    })
    .filter(Boolean);

  if (nodes.length === 0) return null;

  const ids = new Set(nodes.map((node) => node.id));
  const sourceEdges = Array.isArray(scene.edges) ? scene.edges : [];

  const edges = sourceEdges
    .filter(
      (edge) =>
        edge &&
        ids.has(edge.from) &&
        ids.has(edge.to) &&
        edge.from !== edge.to,
    )
    .map((edge, index) => ({
      from: edge.from,
      to: edge.to,
      label: String(edge.label || ""),
      stepOrder: Math.max(1, Math.round(toFinite(edge.stepOrder, index + 1))),
    }));

  return {
    visualMode: VISUAL_MODES.includes(scene.visualMode)
      ? scene.visualMode
      : "custom-diagram",
    title: String(scene.title || "Interactive visual"),
    nodes,
    edges,
  };
};

/**
 * Connections sorted by their authored step order, paired with the nodes they
 * join. This is the sequence the learner steps through.
 */
export const buildVisualSteps = (scene) => {
  const normalized = normalizeVisualScene(scene);
  if (!normalized) return [];

  const byId = new Map(normalized.nodes.map((node) => [node.id, node]));

  return normalized.edges
    .map((edge, index) => ({ edge, index }))
    .sort(
      (left, right) =>
        left.edge.stepOrder - right.edge.stepOrder || left.index - right.index,
    )
    .map(({ edge }, index) => ({
      step: index + 1,
      edge,
      from: byId.get(edge.from),
      to: byId.get(edge.to),
    }));
};

/**
 * Human-readable problem with a scene, or null when it is publishable.
 * Mirrors the backend Zod rules so the author sees the same message before
 * the request is sent.
 */
export const validateVisualScene = (scene) => {
  if (!scene) return null;

  if (!VISUAL_MODES.includes(scene.visualMode)) {
    return "Choose a visual mode for this scene.";
  }

  const title = String(scene.title || "").trim();
  if (title.length < 2) {
    return "Give the visual a title of at least 2 characters.";
  }

  const nodes = Array.isArray(scene.nodes) ? scene.nodes : [];
  if (nodes.length === 0) {
    return "Add at least one node to the visual.";
  }
  if (nodes.length > MAX_VISUAL_NODES) {
    return `A visual can hold at most ${MAX_VISUAL_NODES} nodes.`;
  }

  const ids = new Set();

  for (const [index, node] of nodes.entries()) {
    const position = index + 1;
    const id = String(node?.id || "").trim();

    if (!id) return `Node ${position} needs an id.`;
    if (ids.has(id)) return "Every node needs a unique id.";
    ids.add(id);

    if (!String(node?.label || "").trim()) {
      return `Node ${position} needs a label.`;
    }
    if (!NODE_CATEGORIES.some((category) => category.value === node?.category)) {
      return `Node ${position} needs a category.`;
    }
    if (!Number.isFinite(Number(node?.x)) || !Number.isFinite(Number(node?.y))) {
      return `Node ${position} needs numeric x and y coordinates.`;
    }
    if (!String(node?.hoverSummary || "").trim()) {
      return `Node ${position} needs a one-line hover summary.`;
    }
    if (!String(node?.deepDetail || "").trim()) {
      return `Node ${position} needs a deep detail for the inspector.`;
    }
  }

  const edges = Array.isArray(scene.edges) ? scene.edges : [];
  if (edges.length > MAX_VISUAL_EDGES) {
    return `A visual can hold at most ${MAX_VISUAL_EDGES} connections.`;
  }

  for (const [index, edge] of edges.entries()) {
    const position = index + 1;
    if (!ids.has(edge?.from) || !ids.has(edge?.to)) {
      return `Connection ${position} points at a node that doesn't exist.`;
    }
    if (edge.from === edge.to) {
      return `Connection ${position} can't start and end on the same node.`;
    }
    if (!(Number(edge.stepOrder) >= 1)) {
      return `Connection ${position} needs a step number of 1 or more.`;
    }
  }

  return null;
};
