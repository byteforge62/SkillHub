import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, BookOpen, RefreshCw, Wrench } from "lucide-react";

import Button from "@/components/ui/Button";
import CourseThumbnail from "@/components/ui/CourseThumbnail";
import EmptyState from "@/components/ui/EmptyState";
import Section, { SectionHeading } from "@/components/ui/Section";
import Skeleton from "@/components/ui/Skeleton";
import Tabs from "@/components/ui/Tabs";
import toolRegistry from "@/features/tools/toolRegistry";

const ALL = "all";

const categoryNameOf = (course) =>
  typeof course.category === "object" ? course.category?.name : course.category;

const metaParts = (course) => [
  course.level,
  course.lessonCount ? `${course.lessonCount} lessons` : null,
  course.duration ? `${course.duration} min` : null,
];

const CourseRow = ({ course, featured = false }) => {
  const meta = metaParts(course).filter(Boolean).join(" · ");

  if (featured) {
    return (
      <Link
        to={`/courses/${course._id}`}
        className="group col-span-full grid min-w-0 gap-5 border-b border-line py-5 transition-colors hover:bg-sage/30 sm:grid-cols-[minmax(0,220px)_minmax(0,1fr)] sm:items-center sm:gap-6 sm:px-2"
      >
        <CourseThumbnail
          imageUrl={course.imageUrl}
          title={course.title}
          categoryName={categoryNameOf(course)}
          className="aspect-[16/10] w-full sm:aspect-[16/10]"
          rounded="rounded-[10px]"
          iconSize={30}
        />

        <span className="min-w-0">
          <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            {categoryNameOf(course) && (
              <span className="text-[12.5px] font-medium text-primary-strong">
                {categoryNameOf(course)}
              </span>
            )}
            <span className="text-[12.5px] text-text-muted">{meta}</span>
          </span>

          <span className="mt-1.5 block font-display text-[20px] font-bold leading-[1.25] tracking-[-0.028em] text-text-primary group-hover:text-primary-strong">
            {course.title}
          </span>

          <span className="mt-2 line-clamp-2 block max-w-[46ch] text-[14px] leading-[1.65] text-text-secondary">
            {course.description}
          </span>

          <span className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-primary-strong">
            View course
            <ArrowRight
              size={13}
              aria-hidden="true"
              className="transition-transform group-hover:translate-x-0.5"
            />
          </span>
        </span>
      </Link>
    );
  }

  return (
    <Link
      to={`/courses/${course._id}`}
      className="group relative flex min-w-0 items-start gap-4 border-b border-line py-4 transition-colors hover:bg-sage/30 sm:px-2"
    >
      <CourseThumbnail
        imageUrl={course.imageUrl}
        title={course.title}
        categoryName={categoryNameOf(course)}
        className="h-16 w-20 shrink-0 sm:h-[72px] sm:w-24"
        rounded="rounded-[8px]"
      />

      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-semibold tracking-[-0.015em] text-text-primary transition-colors group-hover:text-primary-strong">
          {course.title}
        </span>

        <span className="mt-1 line-clamp-2 block text-[13.5px] leading-[1.6] text-text-secondary">
          {course.description}
        </span>

        <span className="mt-1.5 block truncate text-[12px] text-text-muted">
          {[categoryNameOf(course), meta].filter(Boolean).join(" · ") ||
            "Self-paced"}
        </span>
      </span>

      <ArrowUpRight
        size={15}
        className="mt-1 hidden shrink-0 text-text-muted transition-transform group-hover:-translate-y-0.5 group-hover:text-primary-strong sm:block"
        aria-hidden="true"
      />
    </Link>
  );
};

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
      { value: ALL, label: "All", count: courses.length },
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

  const toolList = (tools.length > 0 ? tools : toolRegistry)
    .slice(0, 4)
    .map((tool) => ({ id: tool.id, name: tool.name }));

  return (
    <Section id="courses" tone="transparent" className="py-16 lg:py-20">
      <div className="container-wide">
        <SectionHeading
          label="Course catalog"
          title="Start with a course you can finish"
          description="Each course is a sequence of lessons with quizzes and saved progress. Filter by the discipline you are practising now."
          action={
            <Button as={Link} to="/courses" variant="secondary" iconRight={ArrowRight}>
              Full catalog
            </Button>
          }
        />

        {categoryItems.length > 1 && (
          <div className="mt-7 overflow-x-auto">
            <Tabs
              items={categoryItems}
              value={activeCategory}
              onChange={setActiveCategory}
              size="sm"
              ariaLabel="Filter courses by category"
            />
          </div>
        )}

        <div className="mt-6">
          {isLoading && (
            <div className="grid gap-x-10 gap-y-0 sm:grid-cols-2">
              {[0, 1, 2, 3, 4, 5].map((item) => (
                <div key={item} className="border-b border-line py-4">
                  <Skeleton className="h-[72px] rounded-[8px]" />
                </div>
              ))}
            </div>
          )}

          {isError && (
            <EmptyState
              tone="error"
              icon={RefreshCw}
              title="The catalog didn't load"
              description="The courses endpoint did not respond. The rest of the page is unaffected."
              action={
                <Button variant="secondary" size="sm" onClick={() => refetch?.()}>
                  Try again
                </Button>
              }
            />
          )}

          {!isLoading && !isError && visible.length === 0 && (
            <EmptyState
              icon={BookOpen}
              title="No courses in this category yet"
              description="Published courses appear here as soon as they go live."
              action={
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setActiveCategory(ALL)}
                >
                  Show all courses
                </Button>
              }
            />
          )}

          {!isLoading && !isError && visible.length > 0 && (
            <div className="grid min-w-0 gap-x-10 border-t border-line sm:grid-cols-2">
              {visible.map((course, index) => (
                <CourseRow
                  key={course._id}
                  course={course}
                  featured={index === 0 && visible.length > 1}
                />
              ))}
            </div>
          )}

          {!isLoading && !isError && visible.length > 0 && (
            <div className="mt-5">
              <Link
                to="/courses"
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-primary-strong hover:underline"
              >
                See all {courses.length} courses
                <ArrowRight size={12} aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>

        {toolList.length > 0 && (
          <div className="mt-12 flex flex-col gap-4 border-t border-line pt-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3 className="font-display text-[15px] font-semibold tracking-[-0.02em] text-text-primary">
                {toolCount || toolList.length} developer tools, no install
              </h3>
              <p className="mt-0.5 text-[13px] text-text-muted">
                Format, decode and inspect while you work through a lesson.
              </p>
            </div>

            <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {toolList.map((tool) => (
                <li key={tool.id}>
                  <Link
                    to={`/tools/${tool.id}`}
                    className="group inline-flex items-center gap-1.5 text-[13px] font-medium text-text-secondary transition-colors hover:text-primary-strong"
                  >
                    <Wrench size={12} aria-hidden="true" className="text-text-muted" />
                    {tool.name}
                    <ArrowUpRight
                      size={11}
                      aria-hidden="true"
                      className="transition-transform group-hover:-translate-y-0.5"
                    />
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/tools"
                  className="text-[13px] font-medium text-primary-strong hover:underline"
                >
                  All tools
                </Link>
              </li>
            </ul>
          </div>
        )}
      </div>
    </Section>
  );
};

export default ExplorerSection;
