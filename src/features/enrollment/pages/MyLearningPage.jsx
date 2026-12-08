import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BookOpen, RefreshCw, Sparkles } from "lucide-react";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import CourseThumbnail from "@/components/ui/CourseThumbnail";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import ProgressBar from "@/components/ui/ProgressBar";
import Skeleton from "@/components/ui/Skeleton";
import Tabs from "@/components/ui/Tabs";

import { getMyEnrollments } from "../api/enrollmentApi";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "active", label: "In progress" },
  { value: "completed", label: "Completed" },
];

const statusBadge = (status) => {
  if (status === "completed") return { variant: "success", label: "Completed" };
  if (status === "active") return { variant: "sage", label: "In progress" };
  if (status === "dropped") return { variant: "neutral", label: "Dropped" };
  return { variant: "neutral", label: "Unavailable" };
};

export const MyLearningPage = () => {
  const [filter, setFilter] = useState("all");

  const { data: response, isLoading, isError, refetch } = useQuery({
    queryKey: ["my-enrollments"],
    queryFn: getMyEnrollments,
  });

  const enrollments = useMemo(() => response?.data ?? [], [response]);

  const activeCount = enrollments.filter((item) => item.status === "active").length;
  const completedCount = enrollments.filter(
    (item) => item.status === "completed",
  ).length;
  const lessonsComplete = enrollments.reduce(
    (total, item) => total + (item.completedLessonsCount ?? 0),
    0,
  );

  const visible = useMemo(
    () =>
      filter === "all"
        ? enrollments
        : enrollments.filter((item) => item.status === filter),
    [enrollments, filter],
  );

  return (
    <div>
      <PageHeader
        title="My learning"
        description="Every course you have joined, with the progress SkillHub has recorded."
        action={
          <Button as={Link} to="/courses" variant="secondary" size="sm">
            Find a course
          </Button>
        }
      />

      <div className="mt-7 grid gap-10 lg:grid-cols-[minmax(0,1fr)_248px] lg:gap-12">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
            <Tabs
              items={FILTERS.map((item) => ({
                ...item,
                count:
                  item.value === "all"
                    ? enrollments.length
                    : enrollments.filter((entry) => entry.status === item.value)
                        .length,
              }))}
              value={filter}
              onChange={setFilter}
              size="sm"
              ariaLabel="Filter enrollments"
            />

            {!isLoading && !isError && (
              <p className="text-[12.5px] text-text-muted">
                {lessonsComplete} lessons finished
              </p>
            )}
          </div>

          <div className="mt-1">
            {isLoading && (
              <div className="divide-y divide-line" role="status">
                {[0, 1, 2, 3].map((item) => (
                  <div key={item} className="py-4">
                    <Skeleton className="h-[72px] rounded-[10px]" />
                  </div>
                ))}
                <span className="sr-only">Loading your enrollments...</span>
              </div>
            )}

            {isError && (
              <EmptyState
                tone="error"
                icon={RefreshCw}
                title="Your courses couldn't be loaded"
                description="We could not reach your enrollments. Try again in a moment."
                action={
                  <Button variant="secondary" size="sm" onClick={() => refetch()}>
                    Try again
                  </Button>
                }
              />
            )}

            {!isLoading && !isError && enrollments.length === 0 && (
              <EmptyState
                icon={Sparkles}
                title="You haven't enrolled yet"
                description="Pick a course from the catalog and your progress will be tracked here, lesson by lesson."
                action={
                  <Button as={Link} to="/courses" size="sm">
                    Explore courses
                  </Button>
                }
              />
            )}

            {!isLoading && !isError && enrollments.length > 0 && visible.length === 0 && (
              <EmptyState
                icon={BookOpen}
                title="Nothing in this view"
                description="No course matches this filter yet."
                action={
                  <Button variant="secondary" size="sm" onClick={() => setFilter("all")}>
                    Show all courses
                  </Button>
                }
              />
            )}

            {!isLoading && !isError && visible.length > 0 && (
              <ul className="divide-y divide-line border-b border-line">
                {visible.map((enrollment) => {
                  const course =
                    typeof enrollment.courseId === "object"
                      ? enrollment.courseId
                      : null;
                  const progress = Math.min(
                    100,
                    Math.max(0, enrollment.progress || 0),
                  );
                  const badge = statusBadge(enrollment.status);
                  const isDropped = enrollment.status === "dropped";
                  const total = enrollment.totalLessons ?? course?.lessonCount ?? 0;
                  const done = enrollment.completedLessonsCount ?? 0;
                  const current = enrollment.currentLesson;

                  return (
                    <li
                      key={enrollment._id}
                      className="course-row flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:gap-5 sm:px-2"
                    >
                      <CourseThumbnail
                        imageUrl={course?.thumbnail || course?.imageUrl}
                        title={course?.title || "Course"}
                        categoryName={
                          typeof course?.category === "object"
                            ? course.category?.name
                            : course?.category
                        }
                        className="h-20 w-full shrink-0 sm:h-16 sm:w-24"
                        rounded="rounded-[8px]"
                      >
                        {!isDropped && (
                          <span className="absolute inset-x-0 bottom-0 h-[3px] bg-black/25">
                            <span
                              className="block h-full bg-primary"
                              style={{ width: `${progress}%` }}
                            />
                          </span>
                        )}
                      </CourseThumbnail>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="truncate text-[14.5px] font-semibold tracking-[-0.01em] text-text-primary">
                            {course?.title || "Course unavailable"}
                          </h2>
                          <Badge variant={badge.variant} size="sm">
                            {badge.label}
                          </Badge>
                        </div>

                        <p className="mt-1 truncate text-[12px] text-text-muted">
                          {[
                            course?.createdBy?.fullname,
                            course?.level,
                            current?.title ? `Next: ${current.title}` : null,
                          ]
                            .filter(Boolean)
                            .join(" · ") || "Course record"}
                        </p>

                        {!isDropped && (
                          <div className="mt-2.5 flex items-center gap-3 sm:max-w-sm">
                            <ProgressBar value={progress} size="sm" className="flex-1" />
                            <span className="shrink-0 text-[12px] tabular-nums text-text-muted">
                              {done}/{total || "—"}
                            </span>
                          </div>
                        )}
                      </div>

                      {course?._id && !isDropped && (
                        <Button
                          as={Link}
                          to={`/learning/${course._id}`}
                          variant="secondary"
                          size="sm"
                          className="w-fit shrink-0"
                          iconRight={ArrowRight}
                        >
                          {enrollment.status === "completed" ? "Review" : "Continue"}
                        </Button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        <aside className="min-w-0">
          <section aria-labelledby="activity-heading">
            <h2 id="activity-heading" className="section-title">
              Your activity
            </h2>

            <dl className="mt-3 divide-y divide-line border-y border-line">
              {[
                { label: "In progress", value: activeCount },
                { label: "Completed", value: completedCount },
                { label: "Lessons finished", value: lessonsComplete },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="flex items-baseline justify-between gap-3 py-2.5"
                >
                  <dt className="text-[13px] text-text-secondary">{stat.label}</dt>
                  <dd className="text-[15px] font-semibold tabular-nums text-text-primary">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>

            <p className="mt-4 text-[13px] leading-6 text-text-muted">
              Progress is recorded as you finish lessons and quizzes inside each
              course.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
};

export default MyLearningPage;
