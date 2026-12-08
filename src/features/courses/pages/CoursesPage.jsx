import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, RefreshCw, Search } from "lucide-react";

import Button from "@/components/ui/Button";
import CourseThumbnail from "@/components/ui/CourseThumbnail";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import Tabs from "@/components/ui/Tabs";

import useCourses from "../hooks/useCourses";

const LEVELS = ["All levels", "Beginner", "Intermediate", "Advanced"];

export const CoursesPage = () => {
  const { data, isLoading, isError, error, refetch } = useCourses({
    page: 1,
    limit: 50,
  });

  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("All levels");

  const courses = useMemo(() => data?.data?.courses ?? [], [data]);

  const levels = useMemo(() => {
    const available = new Set(courses.map((course) => course.level).filter(Boolean));
    const known = LEVELS.filter(
      (item) => item === "All levels" || available.has(item),
    );
    const extra = [...available].filter((item) => !LEVELS.includes(item));

    return [...known, ...extra];
  }, [courses]);

  const visibleCourses = useMemo(() => {
    const term = search.trim().toLowerCase();

    return courses.filter((course) => {
      const matchesLevel = level === "All levels" || course.level === level;
      const matchesSearch =
        !term ||
        [course.title, course.description, course.createdBy?.fullname].some(
          (value) => String(value || "").toLowerCase().includes(term),
        );

      return matchesLevel && matchesSearch;
    });
  }, [courses, level, search]);

  const isFiltered = level !== "All levels" || search.trim().length > 0;

  const clearFilters = () => {
    setSearch("");
    setLevel("All levels");
  };

  return (
    <div>
      <PageHeader
        title="Course catalog"
        description="Structured tracks with sections, lessons and quizzes. Your progress is saved lesson by lesson."
        action={
          <p className="text-[13px] text-text-muted">
            <span className="font-semibold tabular-nums text-text-primary">
              {courses.length}
            </span>{" "}
            {courses.length === 1 ? "course" : "courses"} published
          </p>
        }
      />

      <div className="mt-7 flex flex-col gap-3 border-y border-line py-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search
            size={15}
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
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by title, topic or instructor"
            maxLength={100}
            className="h-9 w-full rounded-[10px] border border-line bg-surface pl-9 pr-3 text-[13.5px] text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div className="flex items-center gap-3 overflow-x-auto">
          <Tabs
            items={levels.map((item) => ({ value: item, label: item }))}
            value={level}
            onChange={setLevel}
            size="sm"
            ariaLabel="Filter by level"
          />

          <Link
            to="/search"
            className="inline-flex shrink-0 items-center gap-1 text-[13px] font-medium text-primary-strong hover:underline"
          >
            Semantic search
            <ArrowUpRight size={12} aria-hidden="true" />
          </Link>

          {isFiltered && (
            <button
              type="button"
              onClick={clearFilters}
              className="shrink-0 text-[13px] font-medium text-primary-strong hover:underline"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="mt-4">
        {isLoading && (
          <div className="divide-y divide-line border-b border-line" role="status">
            {[0, 1, 2, 3, 4].map((item) => (
              <div key={item} className="py-4">
                <Skeleton className="h-[72px] rounded-[10px]" />
              </div>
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
            <div className="flex items-center justify-between gap-3 pb-1">
              <p className="text-[13px] text-text-muted">
                Showing{" "}
                <span className="font-medium text-text-primary">
                  {visibleCourses.length}
                </span>{" "}
                of {courses.length}
              </p>

              {level !== "All levels" && (
                <p className="text-[13px] text-text-muted">{level}</p>
              )}
            </div>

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
                    ? "Try a different level or a shorter search term."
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
              <ul className="divide-y divide-line border-y border-line">
                {visibleCourses.map((course) => (
                  <li key={course._id}>
                    <Link
                      to={`/courses/${course._id}`}
                      className="course-row group flex items-center gap-4 py-4 transition-colors hover:bg-sage/40 sm:gap-5 sm:px-2"
                    >
                      <CourseThumbnail
                        imageUrl={course.thumbnail || course.imageUrl}
                        title={course.title}
                        categoryName={
                          typeof course.category === "object"
                            ? course.category?.name
                            : course.category
                        }
                        className="h-14 w-20 shrink-0 sm:h-16 sm:w-24"
                        rounded="rounded-[8px]"
                      />

                      <div className="min-w-0 flex-1">
                        <h2 className="truncate text-[14.5px] font-semibold tracking-[-0.01em] text-text-primary group-hover:text-primary-strong">
                          {course.title}
                        </h2>

                        <p className="mt-0.5 line-clamp-1 text-[13px] text-text-secondary">
                          {course.description}
                        </p>

                        <p className="mt-1 truncate text-[12px] text-text-muted">
                          {[
                            course.createdBy?.fullname,
                            typeof course.category === "object"
                              ? course.category?.name
                              : course.category,
                            course.level,
                          ]
                            .filter(Boolean)
                            .join(" · ") || "Self-paced"}
                        </p>
                      </div>

                      <div className="hidden w-[132px] shrink-0 flex-col items-end gap-0.5 sm:flex">
                        <span className="text-[13px] tabular-nums text-text-primary">
                          {course.lessonCount
                            ? `${course.lessonCount} lessons`
                            : "Self-paced"}
                        </span>
                        <span className="text-[12px] tabular-nums text-text-muted">
                          {[
                            course.sectionCount
                              ? `${course.sectionCount} sections`
                              : null,
                            course.duration ? `${course.duration} min` : null,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      </div>

                      <ArrowUpRight
                        size={15}
                        className="hidden shrink-0 text-text-muted transition-transform group-hover:-translate-y-0.5 group-hover:text-primary-strong sm:block"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default CoursesPage;
