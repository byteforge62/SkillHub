import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Background, Controls, ReactFlow } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { GitBranch, Network, RefreshCw, Route } from "lucide-react";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";
import Tabs from "@/components/ui/Tabs";

import { getSkillTree } from "../api/skillTreeApi";
import CourseSkillNode from "../components/CourseSkillNode";
import ExternalRoadmapsPanel from "../components/ExternalRoadmapsPanel";
import { SkillPathMapArt } from "../components/SkillPathArt";
import { SKILL_NODE_HEIGHT, SKILL_NODE_WIDTH } from "../nodeSize";

const nodeTypes = { course: CourseSkillNode };

const COLUMN_WIDTH = 300;
const ROW_HEIGHT = 128;
const DEFAULT_LEVELS = ["Beginner", "Intermediate", "Advanced"];

const VIEW_TABS = [
  { value: "map", label: "Course map", icon: Network },
  { value: "external", label: "External roadmaps", icon: Route },
];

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
        width: SKILL_NODE_WIDTH,
        height: SKILL_NODE_HEIGHT,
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

const CourseMapPanel = ({ treeQuery }) => {
  const navigate = useNavigate();
  const tree = treeQuery.data?.data;
  const { nodes, edges } = useMemo(() => layoutTree(tree), [tree]);
  const tagCount = tree?.tags?.length || 0;

  if (treeQuery.isLoading) {
    return (
      <div className="mt-4 space-y-3" role="status">
        <Skeleton className="h-[520px] rounded-[12px]" />
        <span className="sr-only">Building the skill graph…</span>
      </div>
    );
  }

  if (treeQuery.isError) {
    return (
      <Card className="mt-4">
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
    );
  }

  if (nodes.length === 0) {
    return (
      <div className="mt-4">
        <EmptyState
          icon={GitBranch}
          title="No published courses to map yet"
          description="As soon as a course is published with tags, it appears in the graph and can be opened from its node."
        />
      </div>
    );
  }

  return (
    <>
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-text-muted">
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
  );
};

export const SkillTreePage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [tab, setTab] = useState(() =>
    searchParams.get("tab") === "external" ? "external" : "map",
  );

  const changeTab = (nextTab) => {
    setTab(nextTab);
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        if (nextTab === "external") {
          params.set("tab", "external");
        } else {
          params.delete("tab");
          params.delete("courseId");
        }
        return params;
      },
      { replace: true },
    );
  };

  const treeQuery = useQuery({
    queryKey: ["skills", "tree"],
    queryFn: getSkillTree,
    staleTime: 5 * 60 * 1000,
  });

  const courseCount = treeQuery.data?.data?.nodes?.length ?? 0;

  return (
    <div className="pb-4">
      {/* Dark skills header with path art */}
      <section className="relative overflow-hidden rounded-[14px] border border-line bg-forest-deep text-text-on-dark shadow-[var(--shadow-card)]">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute inset-0 bg-gradient-to-br from-[#08241c]/95 via-[#0b3025]/90 to-[#08241c]/80" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_88%_8%,rgba(63,201,163,0.26),transparent_58%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_8%_100%,rgba(251,146,60,0.16),transparent_55%)]" />
          <SkillPathMapArt className="absolute -right-6 -top-12 hidden h-80 w-96 text-white/10 lg:block" />
        </div>

        <div className="relative flex flex-col gap-4 px-5 py-5 sm:px-7 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0 max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-text-on-dark-secondary">
              <GitBranch
                size={13}
                aria-hidden="true"
                className="shrink-0 text-primary-light"
              />
              Learning paths
            </p>

            <h1 className="mt-1.5 font-display text-[26px] font-bold leading-[1.15] tracking-[-0.03em] text-white sm:text-[30px]">
              Skill paths
            </h1>

            <p className="mt-1.5 max-w-xl text-[13.5px] leading-[1.6] text-text-on-dark-secondary">
              See how SkillHub courses build on each other, and pull a
              step-by-step roadmap from roadmap.sh for any course or topic.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2 md:pb-0.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[12px] font-medium text-text-on-dark backdrop-blur">
              <Network
                size={13}
                aria-hidden="true"
                className="text-primary-light"
              />
              {treeQuery.isLoading
                ? "Loading courses…"
                : `${courseCount} course${courseCount === 1 ? "" : "s"} mapped`}
            </span>
          </div>
        </div>
      </section>

      {/* View tabs: the local course map and the external roadmaps */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <Tabs
          items={VIEW_TABS}
          value={tab}
          onChange={changeTab}
          ariaLabel="Skill path views"
        />
        <span className="text-[12px] text-text-muted">
          {tab === "map"
            ? "Built from published SkillHub courses."
            : "Roadmaps from roadmap.sh, with SkillHub links on top."}
        </span>
      </div>

      {tab === "map" ? (
        <CourseMapPanel treeQuery={treeQuery} />
      ) : (
        <ExternalRoadmapsPanel />
      )}
    </div>
  );
};

export default SkillTreePage;
