import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import { getAdminReports, updateAdminReportStatus } from "../api/adminApi";

const formatDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleString();
};

export const AdminReportsPage = () => {
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();
  const reportsQuery = useQuery({
    queryKey: ["admin-reports", statusFilter, page],
    queryFn: () =>
      getAdminReports({
        ...(statusFilter ? { status: statusFilter } : {}),
        page,
        limit: 20,
      }),
  });
  const updateMutation = useMutation({
    mutationFn: updateAdminReportStatus,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["admin-reports"] }),
  });

  const result = reportsQuery.data?.data;
  const reports = result?.reports || [];

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        eyebrow="Administration"
        title="Content reports"
        description="Review member reports and record their current status."
        action={
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-text-on-dark-secondary">
            Filter by status
            <select
              className="h-10 rounded-[10px] border border-white/15 bg-white/10 px-3 text-[13px] text-white backdrop-blur focus:border-primary-light focus:outline-none focus:ring-2 focus:ring-primary-light/25"
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setPage(1);
              }}
            >
              <option value="" className="bg-forest-deep">All reports</option>
              <option value="open" className="bg-forest-deep">Open</option>
              <option value="reviewing" className="bg-forest-deep">Reviewing</option>
              <option value="closed" className="bg-forest-deep">Closed</option>
            </select>
          </label>
        }
      />

      {reportsQuery.isLoading ? (
        <div className="mt-6 space-y-3" role="status">
          {[0, 1, 2].map((item) => (
            <Skeleton key={item} className="h-36 rounded-[14px]" />
          ))}
          <span className="sr-only">Loading reports...</span>
        </div>
      ) : reportsQuery.isError ? (
        <Card className="mt-6">
          <p className="text-sm text-error" role="alert">
            Reports could not be loaded.
          </p>
          <Button
            className="mt-4"
            variant="secondary"
            size="sm"
            onClick={() => reportsQuery.refetch()}
          >
            Retry
          </Button>
        </Card>
      ) : reports.length === 0 ? (
        <Card className="mt-6">
          <p className="text-[13px] leading-6 text-text-muted">
            No reports match this filter.
          </p>
        </Card>
      ) : (
        <div className="mt-6 space-y-4">
          {reports.map((report) => {
            const target = report.targetId;
            const targetLabel =
              target?.title ||
              target?.fullname ||
              target?.content ||
              "Reported content is unavailable";

            return (
              <Card key={report._id}>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-semibold capitalize">
                        {report.type} report
                      </h2>
                      <span className="rounded-full bg-surface-hover px-2.5 py-1 text-xs capitalize text-text-secondary">
                        {report.status}
                      </span>
                    </div>
                    <p className="mt-2 text-[13px] leading-6 text-text-muted">
                      {report.reporter?.fullname || "Member"} reported{" "}
                      {report.targetType}: {targetLabel}
                    </p>
                    {report.description && (
                      <p className="mt-3 whitespace-pre-line text-sm leading-6 text-text-secondary">
                        {report.description}
                      </p>
                    )}
                    <p className="mt-3 text-xs text-text-muted">
                      Submitted {formatDate(report.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    {report.status !== "reviewing" && (
                      <Button
                        size="sm"
                        variant="secondary"
                        loading={updateMutation.isPending}
                        onClick={() =>
                          updateMutation.mutate({
                            reportId: report._id,
                            status: "reviewing",
                          })
                        }
                      >
                        Mark reviewing
                      </Button>
                    )}
                    {report.status !== "closed" && (
                      <Button
                        size="sm"
                        loading={updateMutation.isPending}
                        onClick={() =>
                          updateMutation.mutate({
                            reportId: report._id,
                            status: "closed",
                          })
                        }
                      >
                        Close report
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {updateMutation.isError && (
        <p className="mt-4 text-sm text-error" role="alert">
          {updateMutation.error?.response?.data?.message ||
            "The report status could not be updated."}
        </p>
      )}

      {result?.pages > 1 && (
        <nav
          className="mt-5 flex items-center justify-between"
          aria-label="Report pages"
        >
          <Button
            variant="secondary"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((current) => current - 1)}
          >
            Previous
          </Button>
          <span className="text-[13px] leading-6 text-text-muted">
            Page {result.page} of {result.pages}
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={page >= result.pages}
            onClick={() => setPage((current) => current + 1)}
          >
            Next
          </Button>
        </nav>
      )}
    </div>
  );
};

export default AdminReportsPage;
