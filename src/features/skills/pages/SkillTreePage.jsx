import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Background, Controls, ReactFlow } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { GitBranch, RefreshCw } from "lucide-react";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";

import { getSkillTree } from "../api/skillTreeApi";
import CourseSkillNode from "../components/CourseSkillNode";

const nodeTypes = { course: CourseSkillNode };

const COLUMN_WIDTH = 300;
const ROW_HEIGHT = 128;
const DEFAULT_LEVELS = ["Beginner", "Intermediate", "Advanced"];

const messageOf = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

const durationLabel = (minutes) => {
  const value = Number(minutes);
  if (!Number.isFinite(value) || value <= 0) return null;
  if (value < 60) return `${value}m`;

  const hours = Math.floor(value / 60);
  const rest = value % 60;

  return rest ? `${hours}h ${rest}m` : `${hours}h`;
};

/**
 * The graph is laid out in level columns: every course sits in the column for
 * its level, and the edges come from shared tags ordered by level, which is the
 * prerequisite information the catalogue actually stores.
 */
const layoutTree = (tree) => {
  const levels = tree?.levels?.length ? tree.levels : DEFAULT_LEVELS;
  const columns = new Map(levels.map((level) => [level, []]));

  (tree?.nodes || []).forEach((node) => {
    const level = columns.has(node.level) ? node.level : levels[0];
    columns.get(level).push(node);
  });

  const nodes = [];

  levels.forEach((level, columnIndex) => {
    const items = [...(columns.get(level) || [])].sort(
      (left, right) =>
        String(left.tags?.[0] || "zzz").localeCompare(
          String(right.tags?.[0] || "zzz"),
        ) || String(left.title).localeCompare(String(right.title)),
    );

    items.forEach((item, rowIndex) => {
      nodes.push({
        id: item.id,
        type: "course",
        // The node card is a fixed 220x90. Declaring the size lets React Flow
        // mark the node measured before its ResizeObserver reports, which is
        // what makes it visible and clickable on first render.
        width: 220,
        height: 90,
        position: { x: columnIndex * COLUMN_WIDTH, y: rowIndex * ROW_HEIGHT },
        data: {
          ...item,
          durationLabel: durationLabel(item.duration),
          url: item.url || `/courses/${item.id}`,
        },
      });
    });
  });

  const edges = (tree?.edges || []).map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    label: edge.label,
    style: {
      stroke: edge.crossLevel ? "#16a880" : "#b8c4c0",
      strokeWidth: edge.crossLevel ? 1.6 : 1.1,
      strokeDasharray: edge.crossLevel ? undefined : "4 4",
    },
    labelStyle: { fontSize: 10, fill: "#6b7c77" },
    labelBgStyle: { fill: "#ffffff" },
  }));

  return { nodes, edges };
};

export const SkillTreePage = () => {
  const navigate = useNavigate();

  const treeQuery = useQuery({
    queryKey: ["skills", "tree"],
    queryFn: getSkillTree,
    staleTime: 5 * 60 * 1000,
  });

  const tree = treeQuery.data?.data;
  const { nodes, edges } = useMemo(() => layoutTree(tree), [tree]);

  const tagCount = tree?.tags?.length || 0;

  return (
    <div>
      <PageHeader
        title="Skill paths"
        description="Courses are ordered by shared tag and level, so a beginner course in a track sits before its advanced follow-up. Open any course to start it."
      />

      {treeQuery.isLoading && (
        <div className="mt-7 space-y-3" role="status">
          <Skeleton className="h-[520px] rounded-[12px]" />
          <span className="sr-only">Building the skill graph…</span>
        </div>
      )}

      {treeQuery.isError && (
        <Card className="mt-7">
          <p className="text-[13px] leading-6 text-error" role="alert">
            {messageOf(treeQuery.error, "The skill graph could not be loaded.")}
          </p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-3"
            iconLeft={RefreshCw}
            onClick={() => treeQuery.refetch()}
          >
            Try again
          </Button>
        </Card>
      )}

      {!treeQuery.isLoading && !treeQuery.isError && nodes.length === 0 && (
        <div className="mt-7">
          <EmptyState
            icon={GitBranch}
            title="No published courses to map yet"
            description="As soon as a course is published with tags, it appears in the graph and can be opened from its node."
          />
        </div>
      )}

      {nodes.length > 0 && (
        <>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-text-muted">
            <span>
              {nodes.length} course{nodes.length === 1 ? "" : "s"} · {edges.length}{" "}
              link{edges.length === 1 ? "" : "s"}
            </span>
            {tagCount > 0 && <span>{tagCount} shared tags</span>}
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-[2px] w-5 rounded-full bg-primary"
              />
              prerequisite across levels
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-[2px] w-5 rounded-full border-t border-dashed border-[#b8c4c0]"
              />
              same-level track
            </span>
          </div>

          <Card padded={false} className="mt-3 overflow-hidden">
            <div className="h-[560px] w-full">
              <ReactFlow
                nodes={nodes}
                edges={edges}
                nodeTypes={nodeTypes}
                onNodeClick={(_, node) => navigate(node.data.url)}
                fitView
                minZoom={0.3}
                maxZoom={1.6}
                nodesConnectable={false}
                edgesFocusable={false}
              >
                <Background gap={20} size={1} color="#e3e9e7" />
                <Controls showInteractive={false} />
              </ReactFlow>
            </div>
          </Card>

          <p className="mt-3 text-[12px] leading-5 text-text-muted">
            Drag to pan, scroll to zoom, and click a course to open it. Edges are
            derived from tags and level, not from a separate prerequisite list.
          </p>
        </>
      )}
    </div>
  );
};

export default SkillTreePage;
