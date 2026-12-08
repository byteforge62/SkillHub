import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, BookOpen, RefreshCw } from "lucide-react";

import Button from "@/components/ui/Button";
import CourseThumbnail from "@/components/ui/CourseThumbnail";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";
import toolRegistry from "@/features/tools/toolRegistry";

const ALL = "all";
const MAX_ROWS = 6;

const categoryNameOf = (course) =>
  typeof course.category === "object" ? course.category?.name : course.category;

const metaParts = (course) =>
  [
    categoryNameOf(course),
    course.level,
    course.lessonCount ? `${course.lessonCount} lessons` : null,
    course.duration ? `${course.duration} min` : null,
  ].filter(Boolean);

/** Meta items are separated by a hairline, not by punctuation. */
const MetaLine = ({ parts }) => {
  if (parts.length === 0) return null;

  return (
    <span className="catalog__meta">
      {parts.map((part) => (
        <span key={part} className="catalog__meta-item">
          {part}
        </span>
      ))}
    </span>
  );
};

const SectionHead = ({ title, description, to, linkLabel }) => (
  <div className="landing-section__head">
    <h2 className="landing-h2">{title}</h2>
    <p className="landing-section__desc">{description}</p>

    <Link to={to} className="landing-link">
      {linkLabel}
      <ArrowRight size={12} aria-hidden="true" />
    </Link>
  </div>
);

const CatalogRow = ({ course }) => (
  <Link to={`/courses/${course._id}`} className="catalog__row">
    <CourseThumbnail
      imageUrl={course.thumbnail || course.imageUrl}
      title={course.title}
      categoryName={categoryNameOf(course)}
      className="catalog__cover"
      rounded="rounded-[8px]"
      iconSize={18}
    />

    <span className="min-w-0">
      <span className="catalog__title block">{course.title}</span>

      {course.description && (
        <span className="catalog__desc">{course.description}</span>
      )}

      <MetaLine parts={metaParts(course)} />
    </span>

    <ArrowUpRight
      size={16}
      strokeWidth={1.7}
      className="catalog__go"
      aria-hidden="true"
    />
  </Link>
);

const CatalogSkeleton = () => (
  <div className="catalog">
    {[0, 1, 2, 3, 4].map((item) => (
      <div key={item} className="catalog__row">
        <Skeleton className="catalog__cover rounded-[8px]" />
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-2/3 rounded-[3px]" />
          <Skeleton className="h-3 w-full max-w-sm rounded-[3px]" />
          <Skeleton className="h-2.5 w-32 rounded-[3px]" />
        </div>
        <Skeleton className="h-4 w-4 rounded-[2px]" />
      </div>
    ))}
  </div>
);

/**
 * Two index sections: the catalog as a reading list, and the tools as an open
 * drawer. Real data only — loading, empty and error states are all visible.
 */
export const ExplorerSection = ({
  courses = [],
  isLoading = false,
  isError = false,
  refetch,
  tools = [],
  toolCount = 0,
}) => {
  const [activeCategory, setActiveCategory] = useState(ALL);

  const categoryItems = useMemo(() => {
    const counts = new Map();

    courses.forEach((course) => {
      const name = categoryNameOf(course);
      if (!name) return;
      counts.set(name, (counts.get(name) || 0) + 1);
    });

    return [
      { value: ALL, label: "All courses", count: courses.length },
      ...Array.from(counts.entries()).map(([name, count]) => ({
        value: name,
        label: name,
        count,
      })),
    ];
  }, [courses]);

  const visible = useMemo(() => {
    if (activeCategory === ALL) return courses;
    return courses.filter((course) => categoryNameOf(course) === activeCategory);
  }, [courses, activeCategory]);

  const toolList = (tools.length > 0 ? tools : toolRegistry).slice(0, 9);
  const totalTools = toolCount || tools.length || toolRegistry.length;

  return (
    <>
      <section id="courses" className="landing-section">
        <div className="container-wide">
          <div className="landing-section__grid">
            <SectionHead
              title="Course catalog"
              description="Each course is a sequence of lessons with quizzes. Finished lessons are recorded against your account."
              to="/courses"
              linkLabel="All courses"
            />

            <div className="landing-section__body">
              {categoryItems.length > 1 && (
                <div
                  className="landing-filters"
                  role="group"
                  aria-label="Filter courses by category"
                >
                  {categoryItems.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setActiveCategory(item.value)}
                      data-active={activeCategory === item.value}
                      aria-pressed={activeCategory === item.value}
                      className="landing-filter"
                    >
                      {item.label}
                      <span className="landing-filter__count">{item.count}</span>
                    </button>
                  ))}
                </div>
              )}

              {isLoading && <CatalogSkeleton />}

              {isError && !isLoading && (
                <div className="landing-empty">
                  <EmptyState
                    tone="error"
                    icon={RefreshCw}
                    title="The catalog didn't load"
                    description="The courses endpoint did not respond. The rest of the page is unaffected."
                    action={
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => refetch?.()}
                      >
                        Try again
                      </Button>
                    }
                  />
                </div>
              )}

              {!isLoading && !isError && visible.length === 0 && (
                <div className="landing-empty">
                  <EmptyState
                    icon={BookOpen}
                    title={
                      activeCategory === ALL
                        ? "No published courses yet"
                        : "Nothing in this category yet"
                    }
                    description="Courses appear here the moment an instructor publishes one."
                    action={
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          activeCategory === ALL
                            ? refetch?.()
                            : setActiveCategory(ALL)
                        }
                      >
                        {activeCategory === ALL
                          ? "Check again"
                          : "Show all courses"}
                      </Button>
                    }
                  />
                </div>
              )}

              {!isLoading && !isError && visible.length > 0 && (
                <>
                  <div className="catalog">
                    {visible.slice(0, MAX_ROWS).map((course) => (
                      <CatalogRow key={course._id} course={course} />
                    ))}
                  </div>

                  <Link to="/courses" className="landing-link mt-4">
                    {visible.length > MAX_ROWS
                      ? `See the other ${visible.length - MAX_ROWS} courses`
                      : "Open the catalog"}
                    <ArrowRight size={12} aria-hidden="true" />
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <section id="tools" className="landing-section">
        <div className="container-wide">
          <div className="landing-section__grid">
            <SectionHead
              title="Tools in the browser"
              description="Formatters, decoders and testers that work on the page in front of you. Useful in the middle of a lesson."
              to="/tools"
              linkLabel={`All ${totalTools} tools`}
            />

            <div className="landing-section__body">
              <div className="tool-shelf">
                {toolList.map((tool) => (
                  <Link
                    key={tool.id}
                    to={`/tools/${tool.id}`}
                    className="tool-shelf__item"
                  >
                    <span className="tool-shelf__name">{tool.name}</span>
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </Link>
                ))}
              </div>

              <p className="mt-3 text-[12.5px] text-text-muted">
                Keyboard shortcut for the search:{" "}
                <kbd className="rounded-[4px] border border-line bg-surface px-1.5 py-0.5 text-[11px]">
                  Ctrl K
                </kbd>
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default ExplorerSection;
