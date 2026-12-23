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

import Button from "@/components/ui/Button";
import CourseThumbnail from "@/components/ui/CourseThumbnail";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";
import Tabs from "@/components/ui/Tabs";
import { resolveAssetUrl } from "@/lib/assets";

import * as studioApi from "../api/studioApi";
import {
  LeafMark,
  StudioArcArt,
  StudioDeskArt,
  StudioPageLinesArt,
  StudioSprigArt,
} from "../components/StudioArt";

const statusStyles = {
  published: { dot: "bg-primary-light", label: "Published" },
  draft: { dot: "bg-amber-300", label: "Draft" },
  archived: { dot: "bg-white/50", label: "Archived" },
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

/** Dark forest stat tile with an SVG arc corner and a soft tone glow. */
const StatCard = ({ icon: Icon, label, value, hint, tone = "primary" }) => {
  const tones = {
    primary: {
      glow: "bg-[radial-gradient(circle_at_88%_8%,rgba(63,201,163,0.26),transparent_62%)]",
      icon: "text-primary-light",
    },
    sage: {
      glow: "bg-[radial-gradient(circle_at_88%_8%,rgba(183,210,196,0.24),transparent_62%)]",
      icon: "text-emerald-100",
    },
    warning: {
      glow: "bg-[radial-gradient(circle_at_88%_8%,rgba(251,146,60,0.3),transparent_62%)]",
      icon: "text-amber-200",
    },
    forest: {
      glow: "bg-[radial-gradient(circle_at_88%_8%,rgba(22,168,128,0.36),transparent_62%)]",
      icon: "text-white",
    },
  };
  const style = tones[tone] || tones.primary;

  return (
    <div className="relative overflow-hidden rounded-[12px] border border-line bg-forest-deep p-4 text-text-on-dark shadow-[var(--shadow-card)]">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className={`absolute inset-0 ${style.glow}`} />
        <StudioArcArt className="absolute -bottom-8 -right-7 h-24 w-24 text-white/10" />
      </div>

      <div className="relative flex items-center gap-3">
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-white/15 bg-white/10 backdrop-blur ${style.icon}`}
        >
          <Icon size={17} strokeWidth={1.9} aria-hidden="true" />
        </span>

        <div className="min-w-0">
          <p className="font-display text-[22px] font-bold leading-none tracking-[-0.03em] tabular-nums text-white">
            {value}
          </p>
          <p className="mt-1 truncate text-[12px] font-medium text-text-on-dark-secondary">
            {label}
          </p>
          {hint && (
            <p className="mt-0.5 truncate text-[11px] text-text-on-dark-muted">
              {hint}
            </p>
          )}
        </div>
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

  const heroCover = courses.find((course) => course.thumbnail || course.imageUrl);
  const heroImage = resolveAssetUrl(heroCover?.thumbnail || heroCover?.imageUrl);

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
      {/* Dark studio header — blurred cover, gradient and desk art */}
      <section className="relative overflow-hidden rounded-[14px] border border-line bg-forest-deep text-text-on-dark shadow-[var(--shadow-card)]">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {heroImage ? (
            <img
              src={heroImage}
              alt=""
              className="h-full w-full scale-110 object-cover opacity-25 blur-xl"
            />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-br from-[#08241c]/95 via-[#0b3025]/90 to-[#08241c]/80" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_88%_8%,rgba(63,201,163,0.26),transparent_58%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_8%_100%,rgba(251,146,60,0.16),transparent_55%)]" />
          <StudioDeskArt className="absolute -right-6 -top-12 hidden h-80 w-80 text-white/10 lg:block" />
          <StudioPageLinesArt className="absolute inset-y-0 left-0 hidden h-full w-64 text-white/[0.07] lg:block" />
        </div>

        <div className="relative flex flex-col gap-4 px-5 py-5 sm:px-7 sm:py-6 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0 max-w-2xl">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-[12px] text-text-on-dark-secondary"
            >
              <Link
                to="/dashboard"
                className="transition-colors hover:text-white"
              >
                Dashboard
              </Link>
              <span aria-hidden="true" className="text-white/30">
                /
              </span>
              <span className="font-medium text-text-on-dark">
                Creator studio
              </span>
            </nav>

            <h1 className="mt-1.5 inline-flex items-center gap-2 font-display text-[26px] font-bold leading-[1.15] tracking-[-0.03em] text-white sm:text-[30px]">
              <LeafMark size={22} className="shrink-0 text-primary-light" />
              Creator studio
            </h1>

            <p className="mt-1.5 max-w-xl text-[13.5px] leading-[1.6] text-text-on-dark-secondary">
              Write what you know, shape it into sections and lessons, then
              publish it to the catalog.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2 md:pb-0.5">
            <Button as={Link} to="/studio/new" size="sm" iconLeft={Plus}>
              New course
            </Button>
            <Button as={Link} to="/courses" size="sm" variant="onDark">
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
              <Skeleton key={item} className="h-[340px] rounded-[14px]" />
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
            <section className="relative mt-5 overflow-hidden rounded-[14px] border border-line bg-forest-deep text-text-on-dark shadow-[var(--shadow-card)]">
              <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_10%,rgba(63,201,163,0.24),transparent_58%)]" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_10%_100%,rgba(251,146,60,0.14),transparent_55%)]" />
                <StudioSprigArt className="absolute -bottom-16 -right-12 h-64 w-64 text-white/10" />
              </div>

              <div className="relative grid items-center gap-6 p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
                <div>
                  <p className="inline-flex items-center gap-2 text-[12.5px] font-medium text-primary-light">
                    <LeafMark size={14} className="text-primary-light" />
                    Your first course
                  </p>
                  <h2 className="mt-2 font-display text-[24px] font-bold leading-[1.2] tracking-[-0.03em] text-white">
                    Nothing published from your desk yet
                  </h2>
                  <p className="mt-2 max-w-md text-[13.5px] leading-6 text-text-on-dark-secondary">
                    Create a course, add a section and a lesson, and it becomes
                    a track other people can enrol in.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <Button as={Link} to="/studio/new" iconLeft={Plus}>
                      Start a course
                    </Button>
                    <Button as={Link} to="/courses" variant="onDark">
                      Browse the catalog
                    </Button>
                  </div>
                </div>

                <div className="flex items-center justify-center rounded-[12px] border border-white/10 bg-white/[0.06] p-6 backdrop-blur-sm">
                  <StudioDeskArt className="h-48 w-48 text-primary-light/60" />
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
                    className="group relative flex h-full min-h-[300px] flex-col items-center justify-center gap-2 overflow-hidden rounded-[14px] border border-dashed border-white/20 bg-forest-deep p-6 text-center transition-colors hover:border-primary-light/60"
                  >
                    <div
                      className="pointer-events-none absolute inset-0"
                      aria-hidden="true"
                    >
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(63,201,163,0.22),transparent_60%)]" />
                      <StudioPageLinesArt className="absolute inset-x-4 top-6 h-28 w-[calc(100%-2rem)] text-white/[0.08]" />
                      <StudioArcArt className="absolute -bottom-10 -right-8 h-40 w-40 text-white/10" />
                    </div>

                    <span className="relative flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/10 text-primary-light backdrop-blur transition-colors group-hover:border-primary-light/60 group-hover:bg-primary group-hover:text-on-primary">
                      <Plus size={22} strokeWidth={2} aria-hidden="true" />
                    </span>
                    <span className="relative mt-1 font-display text-[16px] font-semibold tracking-[-0.02em] text-white">
                      Start a new course
                    </span>
                    <span className="relative max-w-[220px] text-[12.5px] leading-5 text-text-on-dark-muted">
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
                const cover = course.thumbnail || course.imageUrl;
                const coverImage = resolveAssetUrl(cover);

                return (
                  <li key={course._id} className="min-w-0">
                    <article className="group relative flex h-full flex-col overflow-hidden rounded-[14px] border border-line bg-forest-deep text-text-on-dark shadow-[var(--shadow-card)] transition-[box-shadow] duration-200 hover:shadow-[var(--shadow-hover)]">
                      <div
                        className="pointer-events-none absolute inset-0"
                        aria-hidden="true"
                      >
                        {coverImage ? (
                          <img
                            src={coverImage}
                            alt=""
                            loading="lazy"
                            className="h-full w-full scale-110 object-cover opacity-20 blur-xl"
                          />
                        ) : null}
                        <div className="absolute inset-0 bg-gradient-to-br from-[#08241c]/95 via-[#0b3025]/90 to-[#08241c]/80" />
                        <StudioArcArt className="absolute -bottom-12 -right-10 h-44 w-44 text-white/10" />
                      </div>

                      <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden">
                        <CourseThumbnail
                          imageUrl={cover}
                          title={course.title}
                          categoryName={categoryName}
                          className="h-full w-full"
                          rounded="rounded-none"
                          iconSize={28}
                        >
                          <span
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-t from-[#08241c] via-[#08241c]/20 to-transparent"
                          />

                          <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#08241c]/60 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
                            <span
                              aria-hidden="true"
                              className={`h-1.5 w-1.5 rounded-full ${status.dot}`}
                            />
                            {status.label}
                          </span>

                          {categoryName && (
                            <span className="absolute bottom-3 left-3 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
                              {categoryName}
                            </span>
                          )}
                        </CourseThumbnail>
                      </div>

                      <div className="relative flex flex-1 flex-col gap-2 p-4">
                        <p className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-primary-light">
                          <LeafMark size={12} className="shrink-0 text-primary-light" />
                          {[course.level, course.cohortLabel]
                            .filter(Boolean)
                            .join(" · ") || "Self-paced course"}
                        </p>

                        <h2 className="line-clamp-2 text-[16px] font-semibold leading-[1.3] tracking-[-0.02em] text-white group-hover:text-primary-light">
                          {course.title}
                        </h2>

                        {course.description && (
                          <p className="line-clamp-2 text-[12.5px] leading-[1.55] text-text-on-dark-secondary">
                            {course.description}
                          </p>
                        )}

                        <ul className="flex flex-wrap items-center gap-1.5 text-[11.5px] text-text-on-dark-secondary">
                          <li className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.07] px-2 py-0.5 backdrop-blur-sm">
                            <Layers
                              size={12}
                              aria-hidden="true"
                              className="text-primary-light"
                            />
                            {course.sectionCount ?? 0} sections
                          </li>
                          <li className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.07] px-2 py-0.5 backdrop-blur-sm">
                            <BookOpen
                              size={12}
                              aria-hidden="true"
                              className="text-primary-light"
                            />
                            {totalLessons} lessons
                          </li>
                          <li className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.07] px-2 py-0.5 backdrop-blur-sm">
                            <Users
                              size={12}
                              aria-hidden="true"
                              className="text-primary-light"
                            />
                            {course.enrollmentCount ?? 0} learners
                          </li>
                        </ul>

                        <div className="mt-auto border-t border-white/10 pt-3">
                          <p className="mb-2.5 inline-flex items-center gap-1.5 text-[11.5px] text-text-on-dark-muted">
                            <Clock size={12} aria-hidden="true" />
                            {updatedLabel(course.updatedAt)}
                          </p>

                          <div className="flex flex-wrap items-center gap-2">
                            <Button
                              as={Link}
                              to={`/studio/${course._id}`}
                              size="sm"
                              variant="onDark"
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
                                variant="onDark"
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
