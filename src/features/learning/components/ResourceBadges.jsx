import { cn } from "@/lib/cn";
import { describeResource } from "../utils/resourceMeta";

/**
 * Badges for a shared external resource: declared cost, kind, source and the
 * author's reading/watching estimate. Missing values render no badge.
 */
export const ResourceBadges = ({ resource, className }) => {
  const meta = describeResource(resource);
  if (!meta) return null;

  const { host, typeLabel, pricing, timeLabel } = meta;
  if (!host && !typeLabel && !pricing && !timeLabel) return null;

  const chipClass = "rounded-full px-2.5 py-1 text-[11.5px] font-medium";

  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {pricing && (
        <span className={cn(chipClass, pricing.className)}>{pricing.label}</span>
      )}

      {typeLabel && (
        <span className={cn(chipClass, "bg-sage text-text-secondary")}>
          {typeLabel}
        </span>
      )}

      {host && (
        <span className={cn(chipClass, "bg-surface-hover text-text-secondary")}>
          {host}
        </span>
      )}

      {timeLabel && (
        <span className={cn(chipClass, "text-text-muted")}>
          <span aria-hidden="true">≈ </span>
          {timeLabel}
        </span>
      )}
    </div>
  );
};

export default ResourceBadges;
