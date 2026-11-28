import Skeleton from "@/components/ui/Skeleton";

/**
 * Platform counts, set as a thin ledger line under the hero. The numbers are
 * the content; there are no cards, icons or pills around them.
 */
export const MetricsStrip = ({ items = [], className = "", isLoading = false }) => {
  const visibleItems = items.filter((item) => item && item.value != null);

  if (isLoading) {
    return (
      <dl className={`landing-metrics ${className}`.trim()}>
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="landing-metric">
            <dt className="landing-metric__label">
              <Skeleton className="h-3 w-24 rounded-[2px]" />
            </dt>
            <dd className="landing-metric__value">
              <Skeleton className="h-6 w-12 rounded-[3px]" />
            </dd>
          </div>
        ))}
      </dl>
    );
  }

  if (visibleItems.length === 0) return null;

  return (
    <dl className={`landing-metrics ${className}`.trim()}>
      {visibleItems.map((item) => (
        <div key={item.label} className="landing-metric">
          <dt className="landing-metric__label">{item.label}</dt>
          <dd className="landing-metric__value">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
};

export default MetricsStrip;
