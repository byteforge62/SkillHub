import { useMemo } from "react";
import { cn } from "@/lib/cn";
import { categoryMeta, normalizeVisualScene } from "./visualSceneUtils";

const WIDTH = 640;
const HEIGHT = 320;
const PADDING = 48;

/**
 * Dependency-free 2D SVG rendering of a visual scene. Used as the Suspense
 * fallback and the error fallback for the lazily loaded 3D diorama, so a device
 * without WebGL still gets a complete, readable diagram.
 */
const VisualSceneSvg = ({ scene, message, className }) => {
  const layout = useMemo(() => {
    const normalized = normalizeVisualScene(scene);
    if (!normalized) return null;

    const xs = normalized.nodes.map((node) => node.x);
    const ys = normalized.nodes.map((node) => node.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const spanX = Math.max(maxX - minX, 1);
    const spanY = Math.max(maxY - minY, 1);

    const points = new Map(
      normalized.nodes.map((node) => [
        node.id,
        {
          x:
            PADDING +
            ((node.x - minX) / spanX) * (WIDTH - PADDING * 2),
          y:
            PADDING +
            ((node.y - minY) / spanY) * (HEIGHT - PADDING * 2),
        },
      ]),
    );

    return { normalized, points };
  }, [scene]);

  if (!layout) return null;

  const { normalized, points } = layout;

  return (
    <figure className={cn("relative flex h-full w-full flex-col", className)}>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`${normalized.title} diagram`}
        className="h-full w-full"
        preserveAspectRatio="xMidYMid meet"
      >
        <rect width={WIDTH} height={HEIGHT} fill="transparent" />

        {normalized.edges.map((edge, index) => {
          const from = points.get(edge.from);
          const to = points.get(edge.to);
          if (!from || !to) return null;

          return (
            <g key={`${edge.from}-${edge.to}-${index}`}>
              <line
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke="#cfc8b7"
                strokeWidth="1.4"
              />
              {edge.label && (
                <text
                  x={(from.x + to.x) / 2}
                  y={(from.y + to.y) / 2 - 6}
                  textAnchor="middle"
                  fontSize="9"
                  fill="#6f7e75"
                >
                  {edge.label}
                </text>
              )}
            </g>
          );
        })}

        {normalized.nodes.map((node) => {
          const point = points.get(node.id);
          const meta = categoryMeta(node.category);

          return (
            <g key={node.id}>
              <rect
                x={point.x - 58}
                y={point.y - 20}
                width="116"
                height="40"
                rx="8"
                fill="#ffffff"
                stroke={meta.accent}
                strokeWidth="1.2"
              />
              <circle cx={point.x - 44} cy={point.y - 7} r="3" fill={meta.accent} />
              <text
                x={point.x - 36}
                y={point.y - 4}
                fontSize="7"
                fontWeight="600"
                fill={meta.ink}
                letterSpacing="0.6"
              >
                {meta.label.toUpperCase()}
              </text>
              <text
                x={point.x - 58 + 8}
                y={point.y + 12}
                fontSize="10"
                fill="#12201a"
              >
                {node.label.length > 16
                  ? `${node.label.slice(0, 15)}…`
                  : node.label}
              </text>
            </g>
          );
        })}
      </svg>

      {message && (
        <figcaption className="absolute inset-x-0 bottom-0 bg-surface/90 px-3 py-1.5 text-center text-[11px] text-text-muted">
          {message}
        </figcaption>
      )}
    </figure>
  );
};

export default VisualSceneSvg;
