import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  CalendarDays,
  GraduationCap,
  Library,
  Network,
  NotebookPen,
  PenLine,
  Play,
  RefreshCw,
  Search,
  Users,
  Wrench,
} from "lucide-react";

import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import ProgressBar from "@/components/ui/ProgressBar";
import Skeleton from "@/components/ui/Skeleton";

import useCurrentUser from "@/features/auth/hooks/useCurrentUser";
import useMyEnrollments from "@/features/enrollment/hooks/useEnrollment";
import { toggleSavedEnrollment } from "@/features/enrollment/api/enrollmentApi";
import { NotesDialog } from "@/features/enrollment/components/NotesDialog";
import useCourses from "@/features/courses/hooks/useCourses";
import { getEvents } from "@/features/events/api/eventsApi";
import { useAppSelector } from "@/store/hooks";
import {
  selectPreferencesLoading,
  selectWeeklyGoal,
} from "@/store/slices/preferencesSlice";

const greetingFor = (hour) => {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
};

const courseOf = (enrollment) =>
  enrollment?.courseId && typeof enrollment.courseId === "object"
    ? enrollment.courseId
    : null;

const clampProgress = (value) =>
  Math.min(100, Math.max(0, Math.round(Number(value) || 0)));

const formatMinutes = (minutes) => {
  const value = Number(minutes) || 0;
  if (value <= 0) return "Self-paced";
  if (value < 60) return `${value}m`;

  const hours = Math.floor(value / 60);
  const rest = value % 60;
  return rest > 0 ? `${hours}h ${rest}m` : `${hours}h`;
};

const dayAndMonth = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return { day: "--", month: "" };

  return {
    day: new Intl.DateTimeFormat(undefined, { day: "2-digit" }).format(date),
    month: new Intl.DateTimeFormat(undefined, { month: "short" }).format(date),
  };
};

const timeOf = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Time TBC";

  return new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
};

/**
 * Quick actions surface the main destinations of the workspace in one place,
 * so a learner can jump to any part of the app without opening the sidebar.
 */
const quickActions = [
  {
    label: "My learning",
    description: "Pick up your enrolled courses",
    to: "/learning",
    icon: BookOpen,
  },
  {
    label: "Browse courses",
    description: "Find your next course",
    to: "/courses",
    icon: GraduationCap,
  },
  {
    label: "Create a course",
    description: "Start building in the studio",
    to: "/studio/new",
    icon: PenLine,
  },
  {
    label: "Search",
    description: "Find courses, lessons and people",
    to: "/search",
    icon: Search,
  },
  {
    label: "Resources",
    description: "Guides, links and references",
    to: "/resources",
    icon: Library,
  },
  {
    label: "Study rooms",
    description: "Learn together in a session",
    to: "/rooms",
    icon: NotebookPen,
  },
  {
    label: "Skill paths",
    description: "Grow your skill map",
    to: "/skills",
    icon: Network,
  },
  {
    label: "Tools",
    description: "Practice with a developer tool",
    to: "/tools",
    icon: Wrench,
  },
];

const SpotlightSkeleton = () => (
  <div className="grid gap-6 border-y border-line py-6 lg:grid-cols-[1.4fr_1fr]">
    <div className="space-y-3">
      <Skeleton className="h-3 w-28" />
      <Skeleton className="h-6 w-3/4" />
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="h-1.5 w-full rounded-full" />
      <Skeleton className="h-10 w-40" />
    </div>
    <Skeleton className="h-[180px] rounded-[12px]" />
  </div>
);

const RowSkeleton = () => (
  <div className="space-y-3 py-4">
    {[0, 1, 2].map((item) => (
      <Skeleton key={item} className="h-14 rounded-[10px]" />
    ))}
  </div>
);

export const DashboardPage = () => {
  const { data: user } = useCurrentUser();
  const queryClient = useQueryClient();
  const enrollmentsQuery = useMyEnrollments();
  const coursesQuery = useCourses({ page: 1, limit: 8 });
  const eventsQuery = useQuery({
    queryKey: ["events", "dashboard"],
    queryFn: () => getEvents({ page: 1, limit: 4 }),
  });

  const [notesFor, setNotesFor] = useState(null);

  const saveMutation = useMutation({
    mutationFn: (enrollmentId) => toggleSavedEnrollment(enrollmentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-enrollments"] });
    },
  });

  const enrollments = enrollmentsQuery.data?.data ?? [];
  const active = enrollments.filter((item) => item.status === "active");
  const completed = enrollments.filter((item) => item.status === "completed");

  const spotlight = [...active].sort(
    (left, right) =>
      new Date(right.updatedAt || 0) - new Date(left.updatedAt || 0),
  )[0];

  const spotlightCourse = courseOf(spotlight);
  const lesson =
    spotlight?.currentLesson ?? spotlight?.lastAccessedLesson ?? null;
  const progress = clampProgress(spotlight?.progress);
  const totalLessons = spotlight?.totalLessons ?? spotlightCourse?.lessonCount ?? 0;
  const doneLessons = spotlight?.completedLessonsCount ?? 0;
  const instructor = spotlightCourse?.createdBy?.fullname || "SkillHub instructor";

  const lessonsComplete = enrollments.reduce(
    (total, item) => total + (item.completedLessonsCount ?? 0),
    0,
  );

  const enrolledCourseIds = new Set(
    enrollments.map((item) => String(courseOf(item)?._id ?? item.courseId ?? "")),
  );
  const catalog = coursesQuery.data?.data?.courses ?? [];
  const curated = catalog
    .filter((course) => !enrolledCourseIds.has(String(course._id)))
    .filter((course) => (course.lessonCount ?? 0) > 0)
    .sort(
      (left, right) =>
        (right.enrollmentCount ?? 0) - (left.enrollmentCount ?? 0),
    )
    .slice(0, 4);

  const events = (eventsQuery.data?.data ?? [])
    .filter((event) => new Date(event.date) > new Date())
    .slice(0, 3);

  const firstName = (user?.fullname || "").split(" ")[0];
  const today = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());

  const media = spotlightCourse?.thumbnail || spotlightCourse?.imageUrl;

  const otherActive = active.filter((item) => item._id !== spotlight?._id);

  const stats = [
    { label: "Active courses", value: active.length },
    { label: "Lessons complete", value: lessonsComplete },
    { label: "Courses finished", value: completed.length },
  ];

  return (
    <div className="pb-6">
      {/* Hero band — deep forest, greeting, headline stats and primary action */}
      <section
        aria-labelledby="dashboard-hero-heading"
        className="forest-mesh paper-texture relative overflow-hidden rounded-[16px] px-5 py-6 text-text-on-dark sm:px-8 sm:py-8"
      >
        <span
          aria-hidden="true"
          className="architectural-grid pointer-events-none absolute inset-0 opacity-40"
        />

        <div className="relative flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 max-w-2xl">
            <p className="inline-flex items-center gap-2 text-[13px] text-text-on-dark-secondary">
              <span className="accent-rule" aria-hidden="true" />
              {today}
            </p>

            <h1
              id="dashboard-hero-heading"
              className="mt-2.5 font-display text-[28px] font-bold leading-[1.12] tracking-[-0.032em] text-white sm:text-[36px]"
            >
              {greetingFor(new Date().getHours())}, {firstName || "Learner"}
            </h1>

            <p className="mt-2.5 max-w-lg text-[14px] leading-[1.65] text-text-on-dark-secondary">
              {spotlight
                ? "Your next lesson is ready. Keep the streak going."
                : "Choose a course and start building your skills today."}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <Button
                as={Link}
                to={
                  spotlightCourse?._id
                    ? `/learning/${spotlightCourse._id}`
                    : "/courses"
                }
                iconLeft={Play}
              >
                {spotlight ? "Resume learning" : "Browse courses"}
              </Button>

              <Button
                as={Link}
                to="/courses"
                variant="onDark"
                iconRight={ArrowUpRight}
              >
                Explore the catalog
              </Button>
            </div>
          </div>

          <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-[12px] border border-white/15 bg-white/10 lg:min-w-[340px]">
            {stats.map((stat) => (
              <div key={stat.label} className="bg-forest-deep/60 px-3 py-3.5 sm:px-4">
                <dt className="text-[11.5px] leading-tight text-text-on-dark-muted">
                  {stat.label}
                </dt>
                <dd className="mt-1.5 font-display text-[24px] font-bold leading-none tracking-[-0.03em] tabular-nums text-white">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Quick actions — every main destination one click away */}
      <section aria-labelledby="quick-actions-heading" className="mt-8">
        <div className="mb-3 flex items-baseline justify-between gap-4">
          <h2 id="quick-actions-heading" className="section-title">
            Quick actions
          </h2>
          <span className="hidden text-[12.5px] text-text-muted sm:block">
            Jump straight to what you need
          </span>
        </div>

        <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <li key={action.to}>
                <Link
                  to={action.to}
                  className="group flex h-full items-start gap-3 rounded-[12px] border border-line bg-surface p-3.5 transition-[border-color,background-color,box-shadow] duration-150 hover:border-border-strong hover:bg-mint-soft hover:shadow-[var(--shadow-card)] sm:p-4"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-primary-soft text-primary-strong transition-colors group-hover:bg-primary group-hover:text-on-primary">
                    <Icon size={17} strokeWidth={1.9} aria-hidden="true" />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate text-[13.5px] font-semibold tracking-[-0.01em] text-text-primary group-hover:text-primary-strong">
                        {action.label}
                      </span>
                      <ArrowUpRight
                        size={13}
                        aria-hidden="true"
                        className="shrink-0 text-text-muted transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary-strong"
                      />
                    </span>
                    <span className="mt-0.5 block text-[12px] leading-[1.5] text-text-muted">
                      {action.description}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,0.95fr)] lg:gap-12">
        <div className="min-w-0">
          <section aria-labelledby="continue-heading">
            <div className="mb-4 flex items-baseline justify-between gap-4">
              <h2 id="continue-heading" className="section-title">
                Continue learning
              </h2>
              <Link
                to="/learning"
                className="inline-flex items-center gap-1 text-[13px] font-medium text-primary-strong hover:underline"
              >
                All courses
                <ArrowUpRight size={12} aria-hidden="true" />
              </Link>
            </div>

            {enrollmentsQuery.isLoading ? (
              <SpotlightSkeleton />
            ) : enrollmentsQuery.isError ? (
              <EmptyState
                tone="error"
                icon={RefreshCw}
                title="Your workspace couldn't load"
                description="The enrollment service did not respond. Try again in a moment."
                action={
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => enrollmentsQuery.refetch()}
                  >
                    Try again
                  </Button>
                }
              />
            ) : spotlight ? (
              <article className="grid gap-6 border-y border-line py-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-8">
                <div className="flex min-w-0 flex-col justify-between gap-5">
                  <div>
                    <p className="text-[13px] text-text-muted">
                      {spotlightCourse?.title || "Course"}
                      {lesson?.sectionTitle ? ` · ${lesson.sectionTitle}` : ""}
                    </p>

                    <h3 className="mt-1.5 text-[22px] font-semibold leading-[1.3] tracking-[-0.02em] text-text-primary">
                      {lesson?.title || spotlightCourse?.title || "Your next lesson"}
                    </h3>

                    <p className="mt-1.5 text-[13px] text-text-secondary">
                      Lesson {lesson?.index ?? 1} of {totalLessons || "—"} ·{" "}
                      {instructor}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="text-[13px] text-text-muted">
                        <span className="font-medium text-text-primary">
                          {doneLessons} of {totalLessons || "—"}
                        </span>{" "}
                        lessons complete
                      </p>
                      <p className="text-[14px] font-semibold tabular-nums text-primary-strong">
                        {progress}%
                      </p>
                    </div>

                    <ProgressBar value={progress} className="mt-2" />

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <Button
                        as={Link}
                        to={
                          spotlightCourse?._id
                            ? `/learning/${spotlightCourse._id}`
                            : "/learning"
                        }
                        size="sm"
                        iconLeft={Play}
                      >
                        Resume lesson
                      </Button>

                      <Button
                        size="sm"
                        variant="secondary"
                        iconLeft={Bookmark}
                        loading={saveMutation.isPending}
                        onClick={() => saveMutation.mutate(spotlight._id)}
                        aria-pressed={Boolean(spotlight.saved)}
                        className={spotlight.saved ? "!text-primary-strong" : ""}
                      >
                        {spotlight.saved ? "Saved" : "Save"}
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        iconLeft={NotebookPen}
                        onClick={() =>
                          setNotesFor({
                            enrollmentId: spotlight._id,
                            lesson,
                            courseTitle: spotlightCourse?.title,
                          })
                        }
                        disabled={!lesson?._id}
                      >
                        Notes
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="relative min-h-[180px] overflow-hidden rounded-[12px] bg-forest-deep">
                  {media ? (
                    <img
                      src={media}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="absolute inset-0 flex flex-col justify-between p-5">
                      <span className="text-[12px] text-white/60">
                        {spotlightCourse?.category?.name || "Track"}
                      </span>
                      <div>
                        <p className="font-mono text-[30px] leading-none tracking-[-0.03em] text-white/25">
                          M{String(lesson?.sectionOrder ?? lesson?.index ?? 1).padStart(2, "0")}
                        </p>
                        <p className="mt-2 line-clamp-2 text-[13px] leading-snug text-white/85">
                          {lesson?.sectionTitle || spotlightCourse?.title}
                        </p>
                      </div>
                    </div>
                  )}

                  <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-[6px] bg-forest-deep/85 px-2 py-1 text-[11.5px] text-white">
                    <Play size={10} aria-hidden="true" />
                    {lesson?.duration
                      ? formatMinutes(lesson.duration)
                      : formatMinutes(spotlight?.minutesRemaining)}
                  </span>
                </div>
              </article>
            ) : (
              <EmptyState
                icon={BookOpen}
                title="No active course yet"
                description="Enrol in a course and your next lesson will wait here."
                action={
                  <Button as={Link} to="/courses" size="sm" iconRight={ArrowUpRight}>
                    Browse the catalog
                  </Button>
                }
              />
            )}
          </section>

          {otherActive.length > 0 && (
            <section aria-labelledby="active-heading" className="mt-10">
              <h2 id="active-heading" className="section-title">
                Also in progress
              </h2>

              <ul className="mt-3 divide-y divide-line border-y border-line">
                {otherActive.map((enrollment) => {
                  const course = courseOf(enrollment);
                  const value = clampProgress(enrollment.progress);
                  const nextLesson =
                    enrollment.currentLesson ?? enrollment.lastAccessedLesson;
                  const total =
                    enrollment.totalLessons ?? course?.lessonCount ?? 0;

                  return (
                    <li key={enrollment._id}>
                      <Link
                        to={course?._id ? `/learning/${course._id}` : "/learning"}
                        className="group flex flex-col gap-3 py-4 transition-colors hover:bg-sage/40 sm:flex-row sm:items-center sm:gap-6 sm:px-2"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[14px] font-semibold tracking-[-0.01em] text-text-primary group-hover:text-primary-strong">
                            {course?.title || "Course"}
                          </p>
                          <p className="mt-0.5 truncate text-[13px] text-text-muted">
                            {[nextLesson?.title, course?.createdBy?.fullname]
                              .filter(Boolean)
                              .join(" · ") || "Next lesson ready"}
                          </p>
                        </div>

                        <div className="flex w-full items-center gap-3 sm:w-[220px] sm:shrink-0">
                          <ProgressBar value={value} size="sm" className="flex-1" />
                          <span className="shrink-0 text-[12.5px] tabular-nums text-text-muted">
                            {enrollment.completedLessonsCount ?? 0}/{total || "—"}
                          </span>
                        </div>

                        <ArrowRight
                          size={15}
                          className="hidden shrink-0 text-text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary-strong sm:block"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <section aria-labelledby="catalog-heading" className="mt-10">
            <div className="mb-3 flex items-baseline justify-between gap-4">
              <h2 id="catalog-heading" className="section-title">
                Not enrolled yet
              </h2>
              <Link
                to="/courses"
                className="inline-flex items-center gap-1 text-[13px] font-medium text-primary-strong hover:underline"
              >
                Catalog
                <ArrowUpRight size={12} aria-hidden="true" />
              </Link>
            </div>

            {coursesQuery.isLoading ? (
              <RowSkeleton />
            ) : curated.length > 0 ? (
              <ul className="divide-y divide-line border-y border-line">
                {curated.map((course) => (
                  <li key={course._id}>
                    <Link
                      to={`/courses/${course._id}`}
                      className="group flex items-center gap-4 py-3.5 transition-colors hover:bg-sage/40 sm:px-2"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13.5px] font-medium text-text-primary group-hover:text-primary-strong">
                          {course.title}
                        </p>
                        <p className="mt-0.5 truncate text-[12.5px] text-text-muted">
                          {[
                            course.category?.name,
                            course.level,
                            course.lessonCount
                              ? `${course.lessonCount} lessons`
                              : null,
                            course.duration ? formatMinutes(course.duration) : null,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      </div>

                      <span className="shrink-0 text-[13px] text-text-muted">
                        {course.duration ? formatMinutes(course.duration) : ""}
                      </span>

                      <ArrowRight
                        size={14}
                        className="shrink-0 text-text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary-strong"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="border-y border-line py-5 text-[13px] text-text-secondary">
                {catalog.length > 0
                  ? "You are enrolled in every published course."
                  : "New courses will appear here once they are published."}
              </p>
            )}
          </section>
        </div>

        <aside className="min-w-0 space-y-9">
          <WeeklyGoalBlock />

          <section aria-labelledby="community-heading">
            <h2 id="community-heading" className="section-title">
              Connect
            </h2>

            <div className="mt-3 grid gap-2">
              <Link
                to="/communities"
                className="group flex items-center gap-3 rounded-[10px] border border-line bg-surface px-3.5 py-3 transition-colors hover:border-border-strong hover:bg-mint-soft"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-primary-soft text-primary-strong">
                  <Users size={15} strokeWidth={1.9} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-semibold text-text-primary group-hover:text-primary-strong">
                    Communities
                  </span>
                  <span className="block text-[12px] text-text-muted">
                    Join a group and share progress
                  </span>
                </span>
                <ArrowUpRight
                  size={13}
                  aria-hidden="true"
                  className="shrink-0 text-text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary-strong"
                />
              </Link>

              <Link
                to="/events/manage"
                className="group flex items-center gap-3 rounded-[10px] border border-line bg-surface px-3.5 py-3 transition-colors hover:border-border-strong hover:bg-mint-soft"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-primary-soft text-primary-strong">
                  <CalendarDays size={15} strokeWidth={1.9} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-semibold text-text-primary group-hover:text-primary-strong">
                    Host an event
                  </span>
                  <span className="block text-[12px] text-text-muted">
                    Plan a live session for learners
                  </span>
                </span>
                <ArrowUpRight
                  size={13}
                  aria-hidden="true"
                  className="shrink-0 text-text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary-strong"
                />
              </Link>
            </div>
          </section>

          <section aria-labelledby="events-heading">
            <div className="mb-3 flex items-baseline justify-between gap-3">
              <h2 id="events-heading" className="section-title">
                Upcoming events
              </h2>
              <Link
                to="/events"
                className="text-[13px] font-medium text-primary-strong hover:underline"
              >
                All
              </Link>
            </div>

            <ul className="divide-y divide-line border-y border-line">
              {eventsQuery.isLoading &&
                [0, 1, 2].map((item) => (
                  <li key={item} className="py-4">
                    <Skeleton className="h-10 w-full rounded-[8px]" />
                  </li>
                ))}

              {!eventsQuery.isLoading &&
                events.map((event) => {
                  const date = dayAndMonth(event.date);

                  return (
                    <li key={event._id}>
                      <Link
                        to={`/events/${event._id}`}
                        className="group flex items-start gap-3 py-3.5 transition-colors hover:bg-sage/40"
                      >
                        <span className="w-9 shrink-0 text-center">
                          <span className="block text-[15px] font-semibold leading-none tabular-nums text-text-primary">
                            {date.day}
                          </span>
                          <span className="mt-0.5 block text-[11.5px] text-text-muted">
                            {date.month}
                          </span>
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-medium text-text-primary group-hover:text-primary-strong">
                            {event.title}
                          </span>
                          <span className="mt-0.5 block truncate text-[12px] text-text-muted">
                            {[timeOf(event.date), event.host?.fullname]
                              .filter(Boolean)
                              .join(" · ")}
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}

              {!eventsQuery.isLoading &&
                !eventsQuery.isError &&
                events.length === 0 && (
                  <li className="py-5">
                    <p className="inline-flex items-center gap-1.5 text-[13px] text-text-muted">
                      <CalendarDays size={13} aria-hidden="true" />
                      No upcoming sessions yet.
                    </p>
                    <Link
                      to="/events"
                      className="mt-1.5 block text-[13px] font-medium text-primary-strong hover:underline"
                    >
                      Browse the calendar
                    </Link>
                  </li>
                )}

              {eventsQuery.isError && (
                <li className="py-5">
                  <p className="text-[13px] text-text-muted">
                    The calendar could not be loaded.
                  </p>
                  <button
                    type="button"
                    onClick={() => eventsQuery.refetch()}
                    className="mt-1.5 text-[13px] font-medium text-primary-strong hover:underline"
                  >
                    Try again
                  </button>
                </li>
              )}
            </ul>
          </section>
        </aside>
      </div>

      <NotesDialog
        open={Boolean(notesFor)}
        onClose={() => setNotesFor(null)}
        enrollmentId={notesFor?.enrollmentId}
        lesson={notesFor?.lesson}
        courseTitle={notesFor?.courseTitle}
      />
    </div>
  );
};

/**
 * The weekly goal comes straight from the account preferences, so changing it
 * in Settings is reflected here without a separate request.
 */
const WeeklyGoalBlock = () => {
  const isLoading = useAppSelector(selectPreferencesLoading);
  // Memoized derivation: returns the same object until the goal itself changes,
  // so saving an unrelated preference does not touch this block.
  const { hours, perDay } = useAppSelector(selectWeeklyGoal);

  return (
    <section
      aria-labelledby="goal-heading"
      className="rounded-[12px] border border-line bg-surface p-5"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="goal-heading" className="section-title">
          Weekly study goal
        </h2>
        <Link
          to="/profile/settings"
          className="text-[12.5px] font-medium text-primary-strong hover:underline"
        >
          Adjust
        </Link>
      </div>

      <p className="mt-3 flex items-baseline gap-2">
        <span className="text-[28px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-text-primary">
          {isLoading ? "—" : hours}
        </span>
        <span className="text-[13px] text-text-secondary">hours a week</span>
      </p>

      <p className="mt-2 text-[13px] leading-5 text-text-muted">
        About {perDay} minutes on five days covers it.
      </p>
    </section>
  );
};

export default DashboardPage;
