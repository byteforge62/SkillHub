import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Clock,
  RefreshCw,
  Search,
  User,
  Users,
  X,
} from "lucide-react";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import CourseThumbnail from "@/components/ui/CourseThumbnail";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";
import Tabs from "@/components/ui/Tabs";
import VoiceSearchButton from "@/components/ui/VoiceSearchButton";
import useVoiceSearch from "@/hooks/useVoiceSearch";

import useCourses from "../hooks/useCourses";
import { LeafMark, ShelfArt, StarIcon } from "../components/CourseDiscoverArt";

const LEVELS = ["All levels", "Beginner", "Intermediate", "Advanced"];

const SORTS = [
  { value: "popular", label: "Most popular" },
  { value: "newest", label: "Newest" },
  { value: "shortest", label: "Shortest" },
];

const categoryOf = (course) =>
  typeof course?.category === "object"
    ? course.category?.name
    : course?.category;

const formatDuration = (course) => {
  const value = Number(course?.duration) || 0;
  if (value <= 0) return course?.durationLabel || null;
  if (value < 60) return `${value}m`;

  const hours = Math.floor(value / 60);
  const rest = value % 60;
  return rest > 0 ? `${hours}h ${rest}m` : `${hours}h`;
};

export const CoursesPage = () => {
  const { data, isLoading, isError, error, refetch } = useCourses({
    page: 1,
    limit: 50,
  });

  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("All levels");
  const [category, setCategory] = useState("All categories");
  const [sort, setSort] = useState("popular");

  const voice = useVoiceSearch({
    onResult: (transcript) => setSearch(transcript),
  });

  const courses = useMemo(() => data?.data?.courses ?? [], [data]);

  const levels = useMemo(() => {
    const available = new Set(courses.map((course) => course.level).filter(Boolean));
    const known = LEVELS.filter(
      (item) => item === "All levels" || available.has(item),
    );
    const extra = [...available].filter((item) => !LEVELS.includes(item));

    return [...known, ...extra];
  }, [courses]);

  const categories = useMemo(() => {
    const names = new Set(
      courses.map((course) => categoryOf(course)).filter(Boolean),
    );
    return ["All categories", ...names];
  }, [courses]);

  const categoryCount = (name) =>
    name === "All categories"
      ? courses.length
      : courses.filter((course) => categoryOf(course) === name).length;

  const sortedCourses = useMemo(() => {
    const copy = [...courses];

    if (sort === "popular") {
      copy.sort(
        (left, right) =>
          (right.enrollmentCount ?? 0) - (left.enrollmentCount ?? 0),
      );
    } else if (sort === "shortest") {
      copy.sort((left, right) => (left.duration ?? 0) - (right.duration ?? 0));
    } else {
      copy.sort(
        (left, right) =>
          new Date(right.createdAt || 0) - new Date(left.createdAt || 0),
      );
    }

    return copy;
  }, [courses, sort]);

  const visibleCourses = useMemo(() => {
    const term = search.trim().toLowerCase();

    return sortedCourses.filter((course) => {
      const matchesLevel = level === "All levels" || course.level === level;
      const matchesCategory =
        category === "All categories" || categoryOf(course) === category;
      const matchesSearch =
        !term ||
        [
          course.title,
          course.description,
          course.createdBy?.fullname,
          categoryOf(course),
          ...(Array.isArray(course.tags) ? course.tags : []),
        ].some((value) => String(value || "").toLowerCase().includes(term));

      return matchesLevel && matchesCategory && matchesSearch;
    });
  }, [sortedCourses, level, category, search]);

  const featured = useMemo(() => {
    if (courses.length === 0) return null;
    return [...courses]
      .sort(
        (left, right) =>
          (right.enrollmentCount ?? 0) - (left.enrollmentCount ?? 0),
      )
      .find((course) => (course.lessonCount ?? 0) > 0) || courses[0];
  }, [courses]);

  const totalLessons = useMemo(
    () => courses.reduce((sum, course) => sum + (course.lessonCount ?? 0), 0),
    [courses],
  );

  const isFiltered =
    level !== "All levels" ||
    category !== "All categories" ||
    search.trim().length > 0;

  const clearFilters = () => {
    setSearch("");
    setLevel("All levels");
    setCategory("All categories");
  };

  const featuredCategory = categoryOf(featured);

  return (
    <div className="pb-4">
      {/* Discover header — sage panel with shelf art and search */}
      <section className="sage-mesh relative overflow-hidden rounded-[16px] border border-line px-5 py-5 sm:px-7 sm:py-6">
        <ShelfArt className="pointer-events-none absolute -right-4 -top-8 hidden h-64 w-64 text-primary/15 md:block" />

        <div className="relative">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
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
                <span className="font-medium text-text-secondary">Library</span>
              </nav>

              <h1 className="mt-1.5 font-display text-[26px] font-bold leading-[1.15] tracking-[-0.03em] text-text-primary sm:text-[30px]">
                Discover courses
              </h1>

              <p className="mt-1.5 max-w-xl text-[13.5px] leading-[1.6] text-text-secondary">
                Structured tracks with sections, lessons and quizzes. Find a
                topic, meet the instructor, and start learning at your pace.
              </p>
            </div>

            <dl className="flex shrink-0 flex-wrap items-center gap-2 md:pt-1">
              {[
                { label: "Courses", value: courses.length },
                { label: "Categories", value: Math.max(0, categories.length - 1) },
                { label: "Lessons", value: totalLessons },
              ].map((stat) => (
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
          </div>

          <div className="relative mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative w-full sm:max-w-lg">
              <Search
                size={16}
                strokeWidth={2}
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
              />
              <label className="sr-only" htmlFor="course-search">
                Search courses
              </label>
              <input
                id="course-search"
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  voice.clearError();
                }}
                placeholder={
                  voice.listening
                    ? "Listening… say a course title or topic"
                    : "Search by title, topic, tag or instructor"
                }
                maxLength={100}
                className="h-10 w-full rounded-[10px] border border-line bg-surface pl-9 pr-20 text-[13.5px] text-text-primary shadow-[var(--shadow-xs)] placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />

              <div className="absolute right-1.5 top-1/2 flex -translate-y-1/2 items-center gap-0.5">
                <VoiceSearchButton
                  listening={voice.listening}
                  supported={voice.supported}
                  onClick={voice.toggle}
                  className="h-7 w-7"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                    className="flex h-7 w-7 items-center justify-center rounded-full text-text-muted transition-colors hover:bg-sage hover:text-text-primary"
                  >
                    <X size={13} aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            <Link
              to="/search"
              className="inline-flex w-fit items-center gap-1 text-[13px] font-medium text-primary-strong hover:underline"
            >
              Semantic search
              <ArrowUpRight size={12} aria-hidden="true" />
            </Link>
          </div>

          {voice.listening ? (
            <p
              role="status"
              className="mt-2 inline-flex items-center gap-2 text-[12.5px] font-medium text-primary-strong"
            >
              <span
                aria-hidden="true"
                className="h-2 w-2 animate-pulse rounded-full bg-primary"
              />
              Listening… speak the course name or topic.
            </p>
          ) : voice.error ? (
            <p role="alert" className="mt-2 text-[12.5px] text-error">
              {voice.error}
            </p>
          ) : null}
        </div>
      </section>

      {/* Category chips */}
      {!isLoading && !isError && categories.length > 1 && (
        <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {categories.map((item) => {
            const isActive = category === item;

            return (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                aria-pressed={isActive}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                  isActive
                    ? "border-primary bg-primary text-on-primary"
                    : "border-line bg-surface text-text-secondary hover:border-border-strong hover:bg-mint-soft hover:text-text-primary"
                }`}
              >
                {item}
                <span
                  className={`text-[11px] tabular-nums ${
                    isActive ? "text-on-primary/70" : "text-text-muted"
                  }`}
                >
                  {categoryCount(item)}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Filter bar */}
      <div className="mt-4 flex flex-col gap-3 border-y border-line py-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3 overflow-x-auto no-scrollbar">
          <Tabs
            items={levels.map((item) => ({ value: item, label: item }))}
            value={level}
            onChange={setLevel}
            size="sm"
            ariaLabel="Filter by level"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="sr-only" htmlFor="course-sort">
            Sort courses
          </label>
          <select
            id="course-sort"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            className="h-9 rounded-[10px] border border-line bg-surface px-3 text-[13px] text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            {SORTS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          {isFiltered && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-[13px] font-medium text-primary-strong hover:underline"
            >
              Clear filters
            </button>
          )}

          {!isLoading && !isError && (
            <p className="text-[12.5px] text-text-muted">
              Showing{" "}
              <span className="font-medium text-text-primary">
                {visibleCourses.length}
              </span>{" "}
              of {courses.length}
            </p>
          )}
        </div>
      </div>

      <div className="mt-5">
        {isLoading && (
          <div
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
            role="status"
          >
            {[0, 1, 2, 3, 4, 5, 6, 7].map((item) => (
              <Skeleton key={item} className="h-80 rounded-[16px]" />
            ))}
            <span className="sr-only">Loading courses...</span>
          </div>
        )}

        {isError && (
          <EmptyState
            tone="error"
            icon={RefreshCw}
            title="Courses couldn't be loaded"
            description={
              error?.response?.data?.message ||
              error?.message ||
              "Something went wrong while loading the catalog."
            }
            action={
              <Button variant="secondary" size="sm" onClick={() => refetch()}>
                Try again
              </Button>
            }
          />
        )}

        {!isLoading && !isError && (
          <>
            {/* Featured course spotlight */}
            {!isFiltered && featured && (
              <section aria-labelledby="featured-heading" className="mb-6">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h2
                    id="featured-heading"
                    className="section-title flex items-center gap-1.5"
                  >
                    <LeafMark size={14} className="text-primary" />
                    Featured course
                  </h2>
                  {featured.isNew && (
                    <Badge variant="soft" size="sm">
                      New
                    </Badge>
                  )}
                </div>

                <Link
                  to={`/courses/${featured._id}`}
                  className="group grid overflow-hidden rounded-[16px] border border-line bg-surface transition-[border-color,box-shadow] duration-200 hover:border-border-strong hover:shadow-[var(--shadow-card)] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]"
                >
                  <div className="relative">
                    <CourseThumbnail
                      imageUrl={featured.thumbnail || featured.imageUrl}
                      title={featured.title}
                      categoryName={featuredCategory}
                      className="h-56 w-full lg:h-full lg:min-h-[290px]"
                      rounded="rounded-none"
                      iconSize={30}
                    >
                      {featuredCategory && (
                        <span className="absolute left-3 top-3 rounded-[6px] bg-forest-deep/85 px-2 py-1 text-[11px] font-medium text-white">
                          {featuredCategory}
                        </span>
                      )}
                    </CourseThumbnail>
                  </div>

                  <div className="flex flex-col justify-center gap-3 p-5 sm:p-7">
                    <div className="flex flex-wrap items-center gap-2">
                      {featured.level && (
                        <Badge variant="sage" size="sm">
                          {featured.level}
                        </Badge>
                      )}
                      {featured.language && (
                        <Badge variant="outline" size="sm">
                          {featured.language}
                        </Badge>
                      )}
                    </div>

                    <h3 className="font-display text-[21px] font-bold leading-[1.25] tracking-[-0.025em] text-text-primary group-hover:text-primary-strong sm:text-[24px]">
                      {featured.title}
                    </h3>

                    <p className="line-clamp-3 max-w-xl text-[13.5px] leading-[1.65] text-text-secondary">
                      {featured.description}
                    </p>

                    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-text-muted">
                      {featured.createdBy?.fullname && (
                        <li className="inline-flex items-center gap-1.5">
                          <User size={13} aria-hidden="true" />
                          {featured.createdBy.fullname}
                        </li>
                      )}
                      {featured.lessonCount ? (
                        <li className="inline-flex items-center gap-1.5">
                          <BookOpen size={13} aria-hidden="true" />
                          {featured.lessonCount} lessons
                        </li>
                      ) : null}
                      {formatDuration(featured) && (
                        <li className="inline-flex items-center gap-1.5">
                          <Clock size={13} aria-hidden="true" />
                          {formatDuration(featured)}
                        </li>
                      )}
                      {featured.rating && (
                        <li className="inline-flex items-center gap-1 font-medium text-text-primary">
                          <StarIcon className="text-warning" />
                          {Number(featured.rating).toFixed(1)}
                        </li>
                      )}
                      {(featured.enrollmentCount ?? 0) > 0 && (
                        <li className="inline-flex items-center gap-1.5">
                          <Users size={13} aria-hidden="true" />
                          {featured.enrollmentCount}{" "}
                          {featured.enrollmentCount === 1 ? "learner" : "learners"}
                        </li>
                      )}
                    </ul>

                    <div className="mt-1 flex items-center gap-2">
                      <span className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-primary bg-primary px-4 text-[13.5px] font-medium text-on-primary transition-colors group-hover:bg-primary-hover">
                        View course
                        <ArrowRight size={14} aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </Link>
              </section>
            )}

            {!isFiltered && (
              <div className="mb-3 flex items-baseline justify-between gap-3">
                <h2 className="section-title">All courses</h2>
                <span className="hidden text-[12.5px] text-text-muted sm:block">
                  Sorted by {SORTS.find((item) => item.value === sort)?.label.toLowerCase()}
                </span>
              </div>
            )}

            {visibleCourses.length === 0 ? (
              <EmptyState
                icon={Search}
                title={
                  isFiltered
                    ? "No courses match those filters"
                    : "No courses published yet"
                }
                description={
                  isFiltered
                    ? "Try a different level, category or a shorter search term."
                    : "New courses appear here as soon as they are published."
                }
                action={
                  isFiltered ? (
                    <Button variant="secondary" size="sm" onClick={clearFilters}>
                      Reset filters
                    </Button>
                  ) : (
                    <Button as={Link} to="/events" variant="secondary" size="sm">
                      Browse events instead
                    </Button>
                  )
                }
              />
            ) : (
              <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {visibleCourses.map((course) => {
                  const courseCategory = categoryOf(course);
                  const duration = formatDuration(course);

                  return (
                    <li key={course._id} className="min-w-0">
                      <Link
                        to={`/courses/${course._id}`}
                        className="group flex h-full flex-col overflow-hidden rounded-[16px] border border-line bg-surface transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[var(--shadow-card)]"
                      >
                        <div className="relative">
                          <CourseThumbnail
                            imageUrl={course.thumbnail || course.imageUrl}
                            title={course.title}
                            categoryName={courseCategory}
                            className="aspect-[16/10] w-full"
                            rounded="rounded-none"
                            iconSize={26}
                          >
                            {courseCategory && (
                              <span className="absolute left-3 top-3 rounded-[6px] bg-forest-deep/85 px-2 py-1 text-[11px] font-medium text-white">
                                {courseCategory}
                              </span>
                            )}

                            {course.isNew && (
                              <span className="absolute right-3 top-3 rounded-[6px] bg-white/90 px-2 py-1 text-[10.5px] font-semibold text-primary-strong">
                                New
                              </span>
                            )}
                          </CourseThumbnail>
                        </div>

                        <div className="flex flex-1 flex-col gap-2 p-4">
                          {course.level && (
                            <p className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-primary-strong">
                              <LeafMark size={12} className="shrink-0 text-primary" />
                              {course.level}
                            </p>
                          )}

                          <h2 className="line-clamp-2 text-[15px] font-semibold leading-[1.3] tracking-[-0.015em] text-text-primary group-hover:text-primary-strong">
                            {course.title}
                          </h2>

                          <p className="line-clamp-2 text-[12.5px] leading-[1.55] text-text-secondary">
                            {course.description}
                          </p>

                          <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-text-muted">
                            {course.createdBy?.fullname && (
                              <li className="inline-flex items-center gap-1">
                                <User size={12} aria-hidden="true" />
                                <span className="truncate">
                                  {course.createdBy.fullname}
                                </span>
                              </li>
                            )}
                            {course.lessonCount ? (
                              <li className="inline-flex items-center gap-1">
                                <BookOpen size={12} aria-hidden="true" />
                                {course.lessonCount} lessons
                              </li>
                            ) : null}
                            {duration && (
                              <li className="inline-flex items-center gap-1">
                                <Clock size={12} aria-hidden="true" />
                                {duration}
                              </li>
                            )}
                          </ul>

                          <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-3">
                            <div className="flex items-center gap-3 text-[11.5px] text-text-muted">
                              {course.rating && (
                                <span className="inline-flex items-center gap-1 font-medium text-text-primary">
                                  <StarIcon className="text-warning" />
                                  {Number(course.rating).toFixed(1)}
                                </span>
                              )}
                              {(course.enrollmentCount ?? 0) > 0 && (
                                <span className="inline-flex items-center gap-1">
                                  <Users size={12} aria-hidden="true" />
                                  {course.enrollmentCount}
                                </span>
                              )}
                            </div>

                            <span className="inline-flex shrink-0 items-center gap-1 text-[12px] font-semibold text-primary-strong group-hover:underline">
                              View course
                              <ArrowRight size={12} aria-hidden="true" />
                            </span>
                          </div>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default CoursesPage;
