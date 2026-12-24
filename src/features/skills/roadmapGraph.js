/** Helpers to draw a roadmap.sh graph in its own canvas coordinates. */

// roadmap.sh handle names end in a letter for the node side, then a number.
const HANDLE_SIDES = { w: "top", x: "bottom", y: "left", z: "right" };

const sideOfHandle = (handle) => HANDLE_SIDES[String(handle || "")[0]] || null;

export const graphBounds = (nodes = [], padding = 40) => {
  if (nodes.length === 0) {
    return { minX: 0, minY: 0, width: 0, height: 0 };
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  nodes.forEach((node) => {
    minX = Math.min(minX, node.x);
    minY = Math.min(minY, node.y);
    maxX = Math.max(maxX, node.x + node.width);
    maxY = Math.max(maxY, node.y + node.height);
  });

  minX -= padding;
  minY -= padding;
  maxX += padding;
  maxY += padding;

  return { minX, minY, width: maxX - minX, height: maxY - minY };
};

/** Moves nodes into a space that starts at (0, 0). */
export const layoutGraph = (graph) => {
  const nodes = graph?.nodes ?? [];
  const bounds = graphBounds(nodes);
  const shifted = nodes.map((node) => ({
    ...node,
    x: node.x - bounds.minX,
    y: node.y - bounds.minY,
  }));
  const byId = new Map(shifted.map((node) => [node.id, node]));
  const edges = (graph?.edges ?? [])
    .map((edge) => ({ ...edge, d: edgePath(edge, byId) }))
    .filter((edge) => edge.d);

  return { nodes: shifted, byId, edges, width: bounds.width, height: bounds.height };
};

const sidePoint = (node, side) => {
  const centerX = node.x + node.width / 2;
  const centerY = node.y + node.height / 2;

  if (side === "top") return { x: centerX, y: node.y, side };
  if (side === "bottom") return { x: centerX, y: node.y + node.height, side };
  if (side === "left") return { x: node.x, y: centerY, side };
  return { x: node.x + node.width, y: centerY, side };
};

const pushFrom = (point, distance) => {
  if (point.side === "top") return { x: point.x, y: point.y - distance };
  if (point.side === "bottom") return { x: point.x, y: point.y + distance };
  if (point.side === "left") return { x: point.x - distance, y: point.y };
  return { x: point.x + distance, y: point.y };
};

const guessSide = (from, to) => {
  const dx =
    to.x + to.width / 2 - (from.x + from.width / 2);
  const dy =
    to.y + to.height / 2 - (from.y + from.height / 2);

  if (Math.abs(dy) >= Math.abs(dx)) return dy >= 0 ? "bottom" : "top";
  return dx >= 0 ? "right" : "left";
};

const OPPOSITE = { top: "bottom", bottom: "top", left: "right", right: "left" };

/** SVG path from one node side to another, with gentle curves. */
export const edgePath = (edge, nodesById) => {
  const source = nodesById.get(edge.source);
  const target = nodesById.get(edge.target);
  if (!source || !target) return null;

  const sourceSide =
    sideOfHandle(edge.sourceHandle) || guessSide(source, target);
  const targetSide =
    sideOfHandle(edge.targetHandle) || OPPOSITE[sourceSide];

  const start = sidePoint(source, sourceSide);
  const end = sidePoint(target, targetSide);
  const distance = Math.max(
    18,
    Math.min(90, Math.hypot(end.x - start.x, end.y - start.y) * 0.4),
  );
  const c1 = pushFrom(start, distance);
  const c2 = pushFrom(end, distance);

  return `M ${start.x} ${start.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${end.x} ${end.y}`;
};

export const legendTone = (legend) => {
  const value = String(legend || "").toLowerCase();
  if (value.startsWith("personal recommendation")) return "recommended";
  if (value.startsWith("alternative")) return "alternative";
  return "flexible";
};
