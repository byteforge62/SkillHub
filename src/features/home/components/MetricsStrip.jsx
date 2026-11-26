import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";

/**
 * Platform counts, read from /platform/stats. A plain band with hairlines —
 * no glass, no pills, no icons: the numbers are the content.
 */
export const MetricsStrip = ({ items = [], className, isLoading = false }) => {
  const visibleItems = items.filter((item) => item && item.value != null);

  if (isLoading) {
    return (
      <div
        className={cn(
          "grid gap-y-6 border-y border-line py-6 sm:grid-cols-2 lg:grid-cols-4",
          className,
        )}
      >
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="px-1 lg:px-6 lg:first:pl-0">
            <Skeleton className="h-7 w-14" />
            <Skeleton className="mt-2.5 h-3 w-24" />
          </div>
        ))}
      </div>
    );
  }

  if (visibleItems.length === 0) return null;

  return (
    <dl
      className={cn(
        "grid gap-y-6 border-y border-line py-6 sm:grid-cols-2 lg:grid-cols-4",
        className,
      )}
    >
      {visibleItems.map((item) => (
        <div
          key={item.label}
          className="px-1 lg:border-l lg:border-line lg:px-6 lg:first:border-l-0 lg:first:pl-0"
        >
          <dd className="font-display text-[30px] font-bold leading-none tracking-[-0.04em] tabular-nums text-text-primary">
            {item.value}
          </dd>
          <dt className="mt-2.5 text-[13px] leading-5 text-text-secondary">
            {item.label}
          </dt>
        </div>
      ))}
    </dl>
  );
};

export default MetricsStrip;
