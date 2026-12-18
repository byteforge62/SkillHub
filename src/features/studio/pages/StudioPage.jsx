import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowUpRight,
  BookOpen,
  Clock,
  Layers,
  PenLine,
  Plus,
  RefreshCw,
  Rocket,
  Search,
  Users,
} from "lucide-react";
import { toast } from "sonner";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import CourseThumbnail from "@/components/ui/CourseThumbnail";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";
import Tabs from "@/components/ui/Tabs";

import * as studioApi from "../api/studioApi";
import { LeafMark, StudioDeskArt } from "../components/StudioArt";

const statusStyles = {
  published: { variant: "success", label: "Published" },
  draft: { variant: "warning", label: "Draft" },
  archived: { variant: "neutral", label: "Archived" },
};

const updatedLabel = (value) => {
  if (!value) return "Not saved yet";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not saved yet";

  const days = Math.floor((Date.now() - date.getTime()) / 86400000);
  if (days <= 0) return "Updated today";
  if (days === 1) return "Updated yesterday";
  if (days < 30) return `Updated ${days} days ago`;
  return `Updated ${date.toLocaleDateString(undefined, { month: "short", day: "numeric" })}`;
};

const categoryOf = (course) =>
  typeof course?.category === "object"
    ? course?.category?.name
    : course?.category;

const readCourses = (payload) => {
  const data = payload?.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.courses)) return data.courses;

  return [];
};

const StatCard = ({ icon: Icon, label, value, hint, tone = "primary" }) => {
  const tones = {
    primary: "bg-primary-soft text-primary-strong",
    sage: "bg-sage text-primary-strong",
    warning: "bg-warning-soft text-warning",
    forest: "bg-forest-deep text-white",
  };

  return (
    <div className="flex items-center gap-3 rounded-[12px] border border-line bg-surface p-4">
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] ${
          tones[tone] || tones.primary
        }`}
      >
        <Icon size={17} strokeWidth={1.9} aria-hidden="true" />
      </span>

      <div className="min-w-0">
        <p className="font-display text-[22px] font-bold leading-none tracking-[-0.03em] tabular-nums text-text-primary">
          {value}
        </p>
        <p className="mt-1 truncate text-[12px] font-medium text-text-muted">
          {label}
        </p>
        {hint && (
          <p className="mt-0.5 truncate text-[11px] text-text-muted">{hint}</p>
        )}
      </div>
    </div>
  );
};

export const StudioPage = () => {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");

  const coursesQuery = useQuery({
    queryKey: ["studio-courses"],
    queryFn: studioApi.getMyCourses,
  });

  const courses = useMemo(
    () => readCourses(coursesQuery.data),
    [coursesQuery.data],
  );

  const publishMutation = useMutation({
    mutationFn: studioApi.publishCourse,
    onSuccess: () => {
      toast.success("Course published to the catalog");
      queryClient.invalidateQueries({ queryKey: ["studio-courses"] });
      queryClient.invalidateQueries({ queryKey: ["courses"] });
    },
    onError: (error) => {
      toast.error(
        error?.response?.data?.message || "The course could not be published.",
      );
    },
  });

  const publishedCount = courses.filter(
    (course) => course.status === "published",
  ).length;
  const draftCount = courses.filter((course) => course.status === "draft").length;
  const archivedCount = courses.filter(
    (course) => course.status === "archived",
  ).length;
  const learners = courses.reduce(
    (total, course) => total + (course.enrollmentCount || 0),
    0,
  );
  const lessons = courses.reduce(
    (total, course) =>
      total + (course.totalLessonCount ?? course.lessonCount ?? 0),
    0,
  );

  const filters = [
    { value: "all", label: "All", count: courses.length },
    { value: "published", label: "Published", count: publishedCount },
    { value: "draft", label: "Drafts", count: draftCount },
    { value: "archived", label: "Archived", count: archivedCount },
  ];

  const visibleCourses = useMemo(() => {
    const term = search.trim().toLowerCase();

    return courses.filter((course) => {
      const matchesStatus =
        statusFilter === "all" || course.status === statusFilter;
      const matchesSearch =
        !term ||
        [course.title, course.description, categoryOf(course)].some((value) =>
          String(value || "").toLowerCase().includes(term),
        );

      return matchesStatus && matchesSearch;
    });
  }, [courses, statusFilter, search]);

  const isFiltered = statusFilter !== "all" || search.trim().length > 0;

  const clearFilters = () => {
    setStatusFilter("all");
    setSearch("");
  };

  return (
    <div className="pb-4">
      {/* Modern studio header — sage panel with desk art and actions */}
      <section className="sage-mesh relative overflow-hidden rounded-[16px] border border-line px-5 py-5 sm:px-7 sm:py-6">
        <StudioDeskArt className="pointer-events-none absolute -right-6 -top-10 hidden h-72 w-72 text-primary/15 lg:block" />

        <div className="relative flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0 max-w-2xl">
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
              <span className="font-medium text-text-secondary">
                Creator studio
              </span>
            </nav>

            <h1 className="mt-1.5 font-display text-[26px] font-bold leading-[1.15] tracking-[-0.03em] text-text-primary sm:text-[30px]">
              Creator studio
            </h1>

            <p className="mt-1.5 max-w-xl text-[13.5px] leading-[1.6] text-text-secondary">
              Write what you know, shape it into sections and lessons, then
              publish it to the catalog.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2 md:pt-1">
            <Button as={Link} to="/studio/new" size="sm" iconLeft={Plus}>
              New course
            </Button>
            <Button as={Link} to="/courses" size="sm" variant="secondary">
              View catalog
            </Button>
          </div>
        </div>
      </section>

      {coursesQuery.isLoading && (
        <div className="mt-5" role="status">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
            {[0, 1, 2, 3, 4].map((item) => (
              <Skeleton key={item} className="h-[76px] rounded-[12px]" />
            ))}
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((item) => (
              <Skeleton key={item} className="h-[300px] rounded-[16px]" />
            ))}
          </div>
          <span className="sr-only">Loading your courses...</span>
        </div>
      )}

      {coursesQuery.isError && (
        <div className="mt-5">
          <EmptyState
            tone="error"
            icon={RefreshCw}
            title="Your studio couldn't be loaded"
            description={
              coursesQuery.error?.response?.data?.message ||
              "We could not reach your courses. Try again in a moment."
            }
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => coursesQuery.refetch()}
              >
                Try again
              </Button>
            }
          />
        </div>
      )}

      {!coursesQuery.isLoading && !coursesQuery.isError && (
        <>
          {/* Stats */}
          <section
            aria-label="Studio overview"
            className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5"
          >
            <StatCard icon={BookOpen} label="Courses" value={courses.length} />
            <StatCard
              icon={Rocket}
              label="Published"
              value={publishedCount}
              tone="forest"
            />
            <StatCard
              icon={PenLine}
              label="Drafts"
              value={draftCount}
              tone="warning"
            />
            <StatCard icon={Layers} label="Lessons" value={lessons} tone="sage" />
            <StatCard icon={Users} label="Learners" value={learners} />
          </section>

          {/* Filters */}
          {courses.length > 0 && (
            <div className="mt-6 flex flex-col gap-3 border-b border-line pb-3 lg:flex-row lg:items-center lg:justify-between">
              <Tabs
                items={filters}
                value={statusFilter}
                onChange={setStatusFilter}
                size="sm"
                ariaLabel="Filter courses by status"
              />

              <div className="relative w-full lg:max-w-xs">
                <Search
                  size={15}
                  strokeWidth={2}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
                />
                <label className="sr-only" htmlFor="studio-search">
                  Search your courses
                </label>
                <input
                  id="studio-search"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search your courses"
                  maxLength={100}
                  className="h-9 w-full rounded-[10px] border border-line bg-surface pl-9 pr-3 text-[13px] text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>
          )}

          {courses.length === 0 ? (
            <section className="mt-5 overflow-hidden rounded-[16px] border border-line bg-surface">
              <div className="grid items-center gap-6 p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
                <div>
                  <p className="inline-flex items-center gap-2 text-[12.5px] font-medium text-primary-strong">
                    <LeafMark size={14} className="text-primary" />
                    Your first course
                  </p>
                  <h2 className="mt-2 font-display text-[24px] font-bold leading-[1.2] tracking-[-0.03em] text-text-primary">
                    Nothing published from your desk yet
                  </h2>
                  <p className="mt-2 max-w-md text-[13.5px] leading-6 text-text-secondary">
                    Create a course, add a section and a lesson, and it becomes
                    a track other people can enrol in.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <Button as={Link} to="/studio/new" iconLeft={Plus}>
                      Start a course
                    </Button>
                    <Button as={Link} to="/courses" variant="secondary">
                      Browse the catalog
                    </Button>
                  </div>
                </div>

                <div className="flex items-center justify-center rounded-[12px] bg-sage/60 p-6">
                  <StudioDeskArt className="h-48 w-48 text-primary/60" />
                </div>
              </div>
            </section>
          ) : visibleCourses.length === 0 ? (
            <div className="mt-5">
              <EmptyState
                icon={Search}
                title="No courses match this view"
                description="Try a different status or a shorter search term."
                action={
                  <Button variant="secondary" size="sm" onClick={clearFilters}>
                    Reset filters
                  </Button>
                }
              />
            </div>
          ) : (
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {!isFiltered && (
                <li className="min-w-0">
                  <Link
                    to="/studio/new"
                    className="group flex h-full min-h-[260px] flex-col items-center justify-center gap-2 rounded-[16px] border border-dashed border-border-strong bg-surface/60 p-6 text-center transition-[border-color,background-color] duration-150 hover:border-primary hover:bg-mint-soft"
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-primary-strong transition-colors group-hover:bg-primary group-hover:text-on-primary">
                      <Plus size={22} strokeWidth={2} aria-hidden="true" />
                    </span>
                    <span className="mt-1 font-display text-[16px] font-semibold tracking-[-0.02em] text-text-primary group-hover:text-primary-strong">
                      Start a new course
                    </span>
                    <span className="max-w-[220px] text-[12.5px] leading-5 text-text-muted">
                      Outline the details, then build sections, lessons and
                      quizzes.
                    </span>
                  </Link>
                </li>
              )}

              {visibleCourses.map((course) => {
                const status = statusStyles[course.status] || statusStyles.draft;
                const categoryName = categoryOf(course);
                const totalLessons =
                  course.totalLessonCount ?? course.lessonCount ?? 0;

                return (
                  <li key={course._id} className="min-w-0">
                    <article className="group flex h-full flex-col overflow-hidden rounded-[16px] border border-line bg-surface transition-[border-color,box-shadow] duration-200 hover:border-border-strong hover:shadow-[var(--shadow-card)]">
                      <div className="relative">
                        <CourseThumbnail
                          imageUrl={course.thumbnail || course.imageUrl}
                          title={course.title}
                          categoryName={categoryName}
                          className="aspect-[16/9] w-full"
                          rounded="rounded-none"
                          iconSize={28}
                        >
                          <span className="absolute right-3 top-3">
                            <Badge variant={status.variant} size="sm" dot>
                              {status.label}
                            </Badge>
                          </span>

                          {categoryName && (
                            <span className="absolute bottom-3 left-3 rounded-[6px] bg-forest-deep/85 px-2 py-1 text-[11px] font-medium text-white">
                              {categoryName}
                            </span>
                          )}
                        </CourseThumbnail>
                      </div>

                      <div className="flex flex-1 flex-col gap-2 p-4">
                        <p className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-primary-strong">
                          <LeafMark size={12} className="shrink-0 text-primary" />
                          {[
                            course.level,
                            course.cohortLabel,
                          ]
                            .filter(Boolean)
                            .join(" · ") || "Self-paced course"}
                        </p>

                        <h2 className="line-clamp-2 text-[16px] font-semibold leading-[1.3] tracking-[-0.02em] text-text-primary group-hover:text-primary-strong">
                          {course.title}
                        </h2>

                        {course.description && (
                          <p className="line-clamp-2 text-[12.5px] leading-[1.55] text-text-secondary">
                            {course.description}
                          </p>
                        )}

                        <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-text-muted">
                          <li className="inline-flex items-center gap-1">
                            <Layers size={12} aria-hidden="true" />
                            {course.sectionCount ?? 0} sections
                          </li>
                          <li className="inline-flex items-center gap-1">
                            <BookOpen size={12} aria-hidden="true" />
                            {totalLessons} lessons
                          </li>
                          <li className="inline-flex items-center gap-1">
                            <Users size={12} aria-hidden="true" />
                            {course.enrollmentCount ?? 0} learners
                          </li>
                        </ul>

                        <div className="mt-auto border-t border-line pt-3">
                          <p className="mb-2.5 inline-flex items-center gap-1.5 text-[11.5px] text-text-muted">
                            <Clock size={12} aria-hidden="true" />
                            {updatedLabel(course.updatedAt)}
                          </p>

                          <div className="flex flex-wrap items-center gap-2">
                            <Button
                              as={Link}
                              to={`/studio/${course._id}`}
                              size="sm"
                              variant="secondary"
                              iconLeft={PenLine}
                            >
                              Edit
                            </Button>

                            {course.status === "draft" && (
                              <Button
                                size="sm"
                                variant="primary"
                                iconLeft={Rocket}
                                loading={
                                  publishMutation.isPending &&
                                  publishMutation.variables === course._id
                                }
                                onClick={() => publishMutation.mutate(course._id)}
                              >
                                Publish
                              </Button>
                            )}

                            {course.status === "published" && (
                              <Button
                                as={Link}
                                to={`/courses/${course._id}`}
                                size="sm"
                                variant="ghost"
                                iconRight={ArrowUpRight}
                              >
                                View
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </article>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
};

export default StudioPage;
