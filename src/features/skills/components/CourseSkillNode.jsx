import { memo } from "react";
import { Handle, Position } from "@xyflow/react";
import { Clock } from "lucide-react";

import { cn } from "@/lib/cn";
import { SKILL_NODE_WIDTH } from "../nodeSize";

const levelStyles = {
  Beginner: "bg-sage text-primary-strong",
  Intermediate: "bg-warning-soft text-warning",
  Advanced: "bg-primary text-on-primary",
};

const handleClass =
  "!h-1.5 !w-1.5 !border-0 !bg-primary/60";

const CourseSkillNode = ({ data, selected }) => (
  <div
    style={{ width: SKILL_NODE_WIDTH }}
    className={cn(
      "rounded-[10px] border bg-surface px-3 py-2.5 shadow-[var(--shadow-xs)] transition-colors",
      selected ? "border-primary" : "border-line",
    )}
  >
    <Handle type="target" position={Position.Left} className={handleClass} />

    <div className="flex items-center justify-between gap-2">
      <span
        className={cn(
          "inline-flex items-center rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium",
          levelStyles[data.level] || levelStyles.Beginner,
        )}
      >
        {data.level}
      </span>

      {data.rating && (
        <span className="text-[10.5px] tabular-nums text-text-muted">
          {Number(data.rating).toFixed(1)}★
        </span>
      )}
    </div>

    <p className="mt-1.5 line-clamp-2 text-[12.5px] font-semibold leading-5 text-text-primary">
      {data.title}
    </p>

    <div className="mt-1 flex items-center justify-between gap-2 text-[10.5px] text-text-muted">
      <span className="truncate">{data.category || "General"}</span>
      {data.durationLabel && (
        <span className="inline-flex shrink-0 items-center gap-1">
          <Clock size={9} aria-hidden="true" />
          {data.durationLabel}
        </span>
      )}
    </div>

    <Handle type="source" position={Position.Right} className={handleClass} />
  </div>
);

export default memo(CourseSkillNode);
