import { useQuery } from "@tanstack/react-query";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import { getAdminOverview } from "../api/adminApi";

const statCards = [
  ["Users", "totalUsers"],
  ["Courses", "totalCourses"],
  ["Published courses", "totalPublished"],
  ["Enrollments", "totalEnrollments"],
  ["Communities", "totalCommunities"],
  ["Posts", "totalPosts"],
];

export const AdminDashboardPage = () => {
  const {
    data: response,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["admin-overview"],
    queryFn: getAdminOverview,
  });
  const overview = response?.data;

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        eyebrow="Administration"
        title="Platform overview"
        description="Users, courses, enrollments, communities and the latest reports across SkillHub."
      />

      {isLoading ? (
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" role="status">
          {[0, 1, 2, 3, 4, 5].map((item) => (
            <Skeleton key={item} className="h-28 rounded-[14px]" />
          ))}
          <span className="sr-only">Loading platform overview...</span>
        </div>
      ) : isError || !overview ? (
        <Card className="mt-7">
          <p className="text-sm text-error" role="alert">
            Platform statistics could not be loaded.
          </p>
          <Button
            className="mt-4"
            variant="secondary"
            size="sm"
            onClick={() => refetch()}
          >
            Retry
          </Button>
        </Card>
      ) : (
        <>
          <section
            className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            aria-label="Platform statistics"
          >
            {statCards.map(([label, key]) => (
              <Card key={key} className="transition-shadow hover:shadow-[var(--shadow-card)]">
                <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-text-muted">
                  {label}
                </p>
                <p className="mt-2 font-display text-[28px] font-bold tracking-[-0.03em] text-text-primary">
                  {(overview.stats?.[key] ?? 0).toLocaleString()}
                </p>
              </Card>
            ))}
          </section>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <section>
              <h2 className="text-[18px] font-bold tracking-[-0.025em]">Latest reports</h2>
              {overview.latestReports?.length ? (
                <div className="mt-3 space-y-3">
                  {overview.latestReports.map((report) => (
                    <Card key={report._id}>
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="font-medium capitalize">{report.type}</p>
                          <p className="mt-1 text-[13px] leading-6 text-text-muted">
                            {report.reporter?.fullname || "Member"} ·{" "}
                            {report.targetType}
                          </p>
                        </div>
                        <span className="rounded-full bg-surface-hover px-2.5 py-1 text-xs capitalize text-text-secondary">
                          {report.status}
                        </span>
                      </div>
                      {report.description && (
                        <p className="mt-3 line-clamp-2 text-sm text-text-secondary">
                          {report.description}
                        </p>
                      )}
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="mt-3">
                  <p className="text-[13px] leading-6 text-text-muted">
                    There are no reports to review.
                  </p>
                </Card>
              )}
            </section>

            <section>
              <h2 className="text-[18px] font-bold tracking-[-0.025em]">Most enrolled courses</h2>
              {overview.topCourses?.length ? (
                <Card className="mt-3 divide-y divide-border">
                  {overview.topCourses.map((course, index) => (
                    <div
                      key={`${course.title}-${index}`}
                      className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                    >
                      <p className="font-medium">{course.title}</p>
                      <p className="shrink-0 text-[13px] leading-6 text-text-muted">
                        {course.count.toLocaleString()} enrollments
                      </p>
                    </div>
                  ))}
                </Card>
              ) : (
                <Card className="mt-3">
                  <p className="text-[13px] leading-6 text-text-muted">
                    Course enrollment data is not available yet.
                  </p>
                </Card>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboardPage;
