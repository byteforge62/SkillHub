import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Play,
  RefreshCw,
  Sparkles,
  User,
} from "lucide-react";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import CourseThumbnail from "@/components/ui/CourseThumbnail";
import EmptyState from "@/components/ui/EmptyState";
import ProgressBar from "@/components/ui/ProgressBar";
import Skeleton from "@/components/ui/Skeleton";
import Tabs from "@/components/ui/Tabs";

import { getMyEnrollments } from "../api/enrollmentApi";
import {
  BranchBloomArt,
  CompletionRing,
  LeafMark,
} from "../components/LearningArt";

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

const formatDuration = (minutes) => {
  const value = Number(minutes) || 0;
  if (value <= 0) return null;
  if (value < 60) return `${value}m`;

  const hours = Math.floor(value / 60);
  const rest = value % 60;
  return rest > 0 ? `${hours}h ${rest}m` : `${hours}h`;
};

const categoryOf = (course) =>
  typeof course?.category === "object"
    ? course.category?.name
    : course?.category;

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

  const stats = [
    { label: "In progress", value: activeCount },
    { label: "Completed", value: completedCount },
    { label: "Lessons finished", value: lessonsComplete },
  ];

  return (
    <div className="pb-4">
      {/* Compact modern header — breadcrumb, title, actions and stat chips */}
      <section className="sage-mesh relative overflow-hidden rounded-[16px] border border-line px-5 py-5 sm:px-6 sm:py-6">
        <BranchBloomArt className="pointer-events-none absolute -right-8 -top-10 h-56 w-56 text-primary/10" />

        <div className="relative flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-[12px] text-text-muted"
            >
              <Link
                to="/dashboard"
                className="transition-colors hover:text-primary-strong"
              >
                Dashboard
              </Link>
              <span aria-hidden="true">/</span>
              <span className="font-medium text-text-secondary">My learning</span>
            </nav>

            <h1 className="mt-1.5 font-display text-[26px] font-bold leading-[1.15] tracking-[-0.03em] text-text-primary sm:text-[28px]">
              My learning
            </h1>

            <p className="mt-1.5 max-w-xl text-[13.5px] leading-[1.6] text-text-secondary">
              Every course you have joined, with its thumbnail, description,
              next lesson and recorded progress.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button as={Link} to="/courses" size="sm" iconRight={ArrowRight}>
              Find a course
            </Button>
            {activeCount > 0 && (
              <Button
                as={Link}
                to="/dashboard"
                size="sm"
                variant="secondary"
              >
                Dashboard
              </Button>
            )}
          </div>
        </div>

        <dl className="relative mt-4 flex flex-wrap items-center gap-2 border-t border-line/70 pt-3.5">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="inline-flex items-baseline gap-2 rounded-[8px] border border-line bg-surface/80 px-2.5 py-1.5 text-[12px] text-text-muted"
            >
              <dt>{stat.label}</dt>
              <dd className="font-semibold tabular-nums text-text-primary">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="mt-7">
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
            <p className="inline-flex items-center gap-1.5 text-[12.5px] text-text-muted">
              <LeafMark size={13} className="text-primary" />
              {enrollments.length}{" "}
              {enrollments.length === 1 ? "course" : "courses"} ·{" "}
              {lessonsComplete} lessons finished
            </p>
          )}
        </div>

        <div className="mt-5">
          {isLoading && (
            <div
              className="grid gap-4 xl:grid-cols-2"
              role="status"
              aria-label="Loading your courses"
            >
              {[0, 1, 2, 3].map((item) => (
                <Skeleton key={item} className="h-60 rounded-[16px]" />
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
            <ul className="grid gap-4 xl:grid-cols-2">
              {visible.map((enrollment) => {
                const course =
                  typeof enrollment.courseId === "object"
                    ? enrollment.courseId
                    : null;
                const progress = Math.min(
                  100,
                  Math.max(0, Math.round(enrollment.progress || 0)),
                );
                const badge = statusBadge(enrollment.status);
                const isDropped = enrollment.status === "dropped";
                const isCompleted = enrollment.status === "completed";
                const total = enrollment.totalLessons ?? course?.lessonCount ?? 0;
                const done = enrollment.completedLessonsCount ?? 0;
                const current =
                  enrollment.currentLesson ?? enrollment.lastAccessedLesson;
                const categoryName = categoryOf(course);
                const duration = formatDuration(course?.duration);
                const title = course?.title || "Course unavailable";

                return (
                  <li
                    key={enrollment._id}
                    className="group flex min-w-0 flex-col overflow-hidden rounded-[16px] border border-line bg-surface transition-[border-color,box-shadow] duration-200 hover:border-border-strong hover:shadow-[var(--shadow-card)] sm:flex-row"
                  >
                    <div className="relative w-full shrink-0 sm:w-[210px] lg:w-[240px]">
                      <CourseThumbnail
                        imageUrl={course?.thumbnail || course?.imageUrl}
                        title={title}
                        categoryName={categoryName}
                        className="h-44 w-full sm:h-full sm:min-h-[224px]"
                        rounded="rounded-none"
                        iconSize={26}
                      >
                        <span className="absolute left-3 top-3">
                          <Badge variant={badge.variant} size="sm">
                            {badge.label}
                          </Badge>
                        </span>
                      </CourseThumbnail>

                      {categoryName && (
                        <span className="absolute bottom-3 left-3 rounded-[6px] bg-forest-deep/85 px-2 py-1 text-[11px] font-medium text-white">
                          {categoryName}
                        </span>
                      )}
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col gap-2.5 p-4 sm:p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-primary-strong">
                            <LeafMark size={12} className="shrink-0 text-primary" />
                            <span className="truncate">
                              {[course?.level, course?.language]
                                .filter(Boolean)
                                .join(" · ") || "Self-paced course"}
                            </span>
                          </p>

                          <h2 className="mt-1 line-clamp-2 text-[17px] font-semibold leading-[1.3] tracking-[-0.02em] text-text-primary group-hover:text-primary-strong">
                            {title}
                          </h2>
                        </div>

                        {!isDropped && (
                          <CompletionRing value={progress} size={46} />
                        )}
                      </div>

                      <p className="line-clamp-3 text-[13px] leading-[1.6] text-text-secondary">
                        {course?.description ||
                          "This course has no description yet."}
                      </p>

                      <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-text-muted">
                        {course?.createdBy?.fullname && (
                          <li className="inline-flex items-center gap-1.5">
                            <User size={13} aria-hidden="true" />
                            {course.createdBy.fullname}
                          </li>
                        )}
                        {duration && (
                          <li className="inline-flex items-center gap-1.5">
                            <Clock size={13} aria-hidden="true" />
                            {duration}
                          </li>
                        )}
                        <li className="inline-flex items-center gap-1.5">
                          <BookOpen size={13} aria-hidden="true" />
                          {done}/{total || "—"} lessons
                        </li>
                      </ul>

                      <div className="mt-auto border-t border-line pt-3">
                        {!isDropped && (
                          <div className="flex items-center gap-3">
                            <ProgressBar
                              value={progress}
                              size="sm"
                              className="flex-1"
                            />
                            <span className="shrink-0 text-[11.5px] tabular-nums text-text-muted">
                              {progress}%
                            </span>
                          </div>
                        )}

                        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                          <p className="min-w-0 flex-1 truncate text-[12px] text-text-muted">
                            {isCompleted
                              ? "All lessons complete"
                              : isDropped
                                ? "This enrollment is no longer active"
                                : current?.title
                                  ? `Next: ${current.title}`
                                  : "Next lesson ready"}
                          </p>

                          {course?._id && !isDropped && (
                            <Button
                              as={Link}
                              to={`/learning/${course._id}`}
                              variant={isCompleted ? "secondary" : "primary"}
                              size="sm"
                              iconLeft={isCompleted ? CheckCircle2 : Play}
                              className="shrink-0"
                            >
                              {isCompleted ? "Review" : "Continue"}
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyLearningPage;
