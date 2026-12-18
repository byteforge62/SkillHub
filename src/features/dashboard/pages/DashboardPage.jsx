import { useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  CalendarDays,
  GraduationCap,
  Library,
  Menu,
  Network,
  NotebookPen,
  PenLine,
  Play,
  Search,
  Users,
  Wrench,
} from "lucide-react";

import Button from "@/components/ui/Button";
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
import {
  GoalRing,
  LeafGlyph,
  ProgressRing,
  SprigArt,
} from "../components/DashboardArt";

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
 * Quick actions surface the main destinations of the workspace in one row,
 * so a learner can jump to any part of the app without opening the sidebar.
 */
const quickActions = [
  { label: "My learning", to: "/learning", icon: BookOpen },
  { label: "Courses", to: "/courses", icon: GraduationCap },
  { label: "Create course", to: "/studio/new", icon: PenLine },
  { label: "Search", to: "/search", icon: Search },
  { label: "Resources", to: "/resources", icon: Library },
  { label: "Study rooms", to: "/rooms", icon: NotebookPen },
  { label: "Skill paths", to: "/skills", icon: Network },
  { label: "Tools", to: "/tools", icon: Wrench },
];

const Panel = ({ title, action, children, className, decor }) => (
  <section
    className={`relative flex min-h-0 flex-col overflow-hidden rounded-[12px] border border-line bg-surface p-4 ${className || ""}`}
  >
    {decor && (
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 -right-8 h-36 w-36 text-primary/10"
      >
        {decor}
      </span>
    )}
    <div className="relative mb-2.5 flex shrink-0 items-baseline justify-between gap-3">
      <h2 className="section-title flex items-center gap-1.5">
        <LeafGlyph size={14} className="shrink-0 text-primary" />
        {title}
      </h2>
      {action}
    </div>
    <div className="relative flex min-h-0 flex-1 flex-col">{children}</div>
  </section>
);

export const DashboardPage = () => {
  const { onMenuClick } = useOutletContext() || {};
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
    .slice(0, 4);

  const firstName = (user?.fullname || "").split(" ")[0];
  const today = new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date());

  const media = spotlightCourse?.thumbnail || spotlightCourse?.imageUrl;

  const otherActive = active.filter((item) => item._id !== spotlight?._id);

  const stats = [
    { label: "Active", value: active.length },
    { label: "Lessons done", value: lessonsComplete },
    { label: "Finished", value: completed.length },
  ];

  return (
    <div className="flex flex-col gap-3.5 lg:h-[calc(100vh-2.5rem)] lg:min-h-[620px] lg:overflow-hidden">
      {/* Compact top strip — greeting, stats and mobile menu, no large header */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            aria-label="Open navigation"
            onClick={onMenuClick}
            className="-ml-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-sage hover:text-text-primary lg:hidden"
          >
            <Menu size={18} aria-hidden="true" />
          </button>

          <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-primary-muted bg-primary-soft text-primary-strong sm:flex">
            <LeafGlyph size={20} />
          </span>

          <div className="min-w-0">
            <h1 className="truncate font-display text-[20px] font-bold leading-tight tracking-[-0.028em] text-text-primary sm:text-[22px]">
              {greetingFor(new Date().getHours())}, {firstName || "Learner"}
            </h1>
            <p className="text-[12px] text-text-muted">{today}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <dl className="hidden items-center gap-1.5 sm:flex">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="flex items-baseline gap-1.5 rounded-[8px] border border-line bg-surface px-2.5 py-1.5 text-[12px] text-text-muted"
              >
                <dt>{stat.label}</dt>
                <dd className="font-semibold tabular-nums text-text-primary">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>

          <Button
            as={Link}
            to={
              spotlightCourse?._id ? `/learning/${spotlightCourse._id}` : "/courses"
            }
            size="sm"
            iconLeft={Play}
          >
            {spotlight ? "Resume" : "Browse courses"}
          </Button>
        </div>
      </div>

      {/* Quick actions — one compact row on desktop */}
      <ul className="grid shrink-0 grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
        {quickActions.map((action) => {
          const Icon = action.icon;

          return (
            <li key={action.to} className="min-w-0">
              <Link
                to={action.to}
                title={action.label}
                className="group flex items-center gap-2 rounded-[10px] border border-line bg-surface px-2.5 py-2 transition-[border-color,background-color] duration-150 hover:border-border-strong hover:bg-mint-soft"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px] bg-primary-soft text-primary-strong transition-colors group-hover:bg-primary group-hover:text-on-primary">
                  <Icon size={14} strokeWidth={1.9} aria-hidden="true" />
                </span>
                <span className="truncate text-[12px] font-semibold tracking-[-0.005em] text-text-primary group-hover:text-primary-strong">
                  {action.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      {/* Main cockpit — fills the rest of the screen, lists scroll inside */}
      <div className="grid min-h-0 flex-1 gap-3.5 lg:grid-cols-12">
        <div className="flex min-h-0 flex-col gap-3.5 lg:col-span-8">
          <Panel
            title="Continue learning"
            className="shrink-0"
            decor={<SprigArt className="h-full w-full" />}
            action={
              <Link
                to="/learning"
                className="inline-flex items-center gap-1 text-[12px] font-medium text-primary-strong hover:underline"
              >
                All courses
                <ArrowUpRight size={11} aria-hidden="true" />
              </Link>
            }
          >
            {enrollmentsQuery.isLoading ? (
              <div className="space-y-2 py-1">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-1.5 w-full rounded-full" />
                <Skeleton className="h-8 w-48" />
              </div>
            ) : enrollmentsQuery.isError ? (
              <div className="flex items-center justify-between gap-3 py-2">
                <p className="text-[13px] text-text-muted">
                  Your workspace could not load.
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => enrollmentsQuery.refetch()}
                >
                  Try again
                </Button>
              </div>
            ) : spotlight ? (
              <div className="flex items-center gap-4">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] text-text-muted">
                    {spotlightCourse?.title || "Course"}
                    {lesson?.sectionTitle ? ` · ${lesson.sectionTitle}` : ""}
                  </p>
                  <h3 className="mt-0.5 truncate text-[17px] font-semibold leading-[1.3] tracking-[-0.02em] text-text-primary">
                    {lesson?.title || spotlightCourse?.title || "Your next lesson"}
                  </h3>
                  <p className="mt-0.5 truncate text-[12px] text-text-secondary">
                    Lesson {lesson?.index ?? 1} of {totalLessons || "—"} ·{" "}
                    {instructor} ·{" "}
                    {lesson?.duration
                      ? formatMinutes(lesson.duration)
                      : formatMinutes(spotlight?.minutesRemaining)}
                  </p>

                  <div className="mt-2.5 flex items-center gap-2.5">
                    <div className="min-w-0 flex-1">
                      <ProgressBar value={progress} size="sm" />
                      <p className="mt-1.5 text-[11.5px] text-text-muted">
                        <span className="font-semibold text-text-primary">
                          {doneLessons} of {totalLessons || "—"}
                        </span>{" "}
                        lessons complete
                      </p>
                    </div>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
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

                <ProgressRing value={progress} size={58} />

                <div className="relative hidden h-[128px] w-[170px] shrink-0 overflow-hidden rounded-[10px] bg-forest-deep xl:block">
                  {media ? (
                    <img
                      src={media}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="absolute inset-0 flex flex-col justify-between p-3">
                      <span className="truncate text-[11px] text-white/60">
                        {spotlightCourse?.category?.name || "Track"}
                      </span>
                      <p className="line-clamp-2 text-[12px] leading-snug text-white/85">
                        {lesson?.sectionTitle || spotlightCourse?.title}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3 py-2">
                <p className="text-[13px] text-text-muted">
                  No active course yet. Enrol in a course to start.
                </p>
                <Button as={Link} to="/courses" size="sm" iconRight={ArrowUpRight}>
                  Browse courses
                </Button>
              </div>
            )}
          </Panel>

          <div className="grid min-h-0 flex-1 gap-3.5 md:grid-cols-2">
            <Panel title="Also in progress">
              {enrollmentsQuery.isLoading ? (
                <div className="space-y-2">
                  {[0, 1, 2].map((item) => (
                    <Skeleton key={item} className="h-10 rounded-[8px]" />
                  ))}
                </div>
              ) : otherActive.length > 0 ? (
                <ul className="min-h-0 flex-1 divide-y divide-line overflow-y-auto pr-1">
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
                          className="group flex items-center gap-3 py-2 transition-colors hover:bg-sage/40 sm:px-1.5"
                        >
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[13px] font-semibold text-text-primary group-hover:text-primary-strong">
                              {course?.title || "Course"}
                            </span>
                            <span className="block truncate text-[11.5px] text-text-muted">
                              {nextLesson?.title || "Next lesson ready"}
                            </span>
                          </span>

                          <span className="flex w-[110px] shrink-0 items-center gap-2">
                            <ProgressBar value={value} size="sm" className="flex-1" />
                            <span className="shrink-0 text-[11.5px] tabular-nums text-text-muted">
                              {enrollment.completedLessonsCount ?? 0}/{total || "—"}
                            </span>
                          </span>

                          <ArrowRight
                            size={13}
                            className="hidden shrink-0 text-text-muted group-hover:text-primary-strong sm:block"
                            aria-hidden="true"
                          />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="flex items-center gap-2 text-[13px] text-text-muted">
                  <LeafGlyph size={16} className="shrink-0 text-primary/60" />
                  Other active courses will appear here.
                </p>
              )}
            </Panel>

            <Panel
              title="Not enrolled yet"
              action={
                <Link
                  to="/courses"
                  className="inline-flex items-center gap-1 text-[12px] font-medium text-primary-strong hover:underline"
                >
                  Catalog
                  <ArrowUpRight size={11} aria-hidden="true" />
                </Link>
              }
            >
              {coursesQuery.isLoading ? (
                <div className="space-y-2">
                  {[0, 1, 2].map((item) => (
                    <Skeleton key={item} className="h-10 rounded-[8px]" />
                  ))}
                </div>
              ) : curated.length > 0 ? (
                <ul className="min-h-0 flex-1 divide-y divide-line overflow-y-auto pr-1">
                  {curated.map((course) => (
                    <li key={course._id}>
                      <Link
                        to={`/courses/${course._id}`}
                        className="group flex items-center gap-3 py-2 transition-colors hover:bg-sage/40 sm:px-1.5"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-medium text-text-primary group-hover:text-primary-strong">
                            {course.title}
                          </span>
                          <span className="block truncate text-[11.5px] text-text-muted">
                            {[
                              course.category?.name,
                              course.level,
                              course.lessonCount
                                ? `${course.lessonCount} lessons`
                                : null,
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </span>
                        </span>

                        <ArrowRight
                          size={13}
                          className="shrink-0 text-text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary-strong"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="flex items-start gap-2 text-[13px] text-text-muted">
                  <LeafGlyph size={16} className="mt-0.5 shrink-0 text-primary/60" />
                  {catalog.length > 0
                    ? "You are enrolled in every published course."
                    : "New courses will appear here once they are published."}
                </p>
              )}
            </Panel>
          </div>
        </div>

        <aside className="flex min-h-0 flex-col gap-3.5 lg:col-span-4">
          <WeeklyGoalBlock />

          <Panel
            title="Upcoming events"
            className="min-h-0 flex-1"
            action={
              <Link
                to="/events"
                className="text-[12px] font-medium text-primary-strong hover:underline"
              >
                All
              </Link>
            }
          >
            <ul className="min-h-0 flex-1 divide-y divide-line overflow-y-auto pr-1">
              {eventsQuery.isLoading &&
                [0, 1, 2].map((item) => (
                  <li key={item} className="py-2.5">
                    <Skeleton className="h-8 w-full rounded-[8px]" />
                  </li>
                ))}

              {!eventsQuery.isLoading &&
                events.map((event) => {
                  const date = dayAndMonth(event.date);

                  return (
                    <li key={event._id}>
                      <Link
                        to={`/events/${event._id}`}
                        className="group flex items-center gap-2.5 py-2 transition-colors hover:bg-sage/40"
                      >
                        <span className="w-8 shrink-0 text-center">
                          <span className="block text-[13px] font-semibold leading-none tabular-nums text-text-primary">
                            {date.day}
                          </span>
                          <span className="mt-0.5 block text-[10.5px] text-text-muted">
                            {date.month}
                          </span>
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[12.5px] font-medium text-text-primary group-hover:text-primary-strong">
                            {event.title}
                          </span>
                          <span className="block truncate text-[11.5px] text-text-muted">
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
                  <li className="py-3">
                    <p className="inline-flex items-center gap-1.5 text-[12.5px] text-text-muted">
                      <CalendarDays size={13} aria-hidden="true" />
                      No upcoming sessions yet.
                    </p>
                    <Link
                      to="/events"
                      className="mt-1 block text-[12.5px] font-medium text-primary-strong hover:underline"
                    >
                      Browse the calendar
                    </Link>
                  </li>
                )}

              {eventsQuery.isError && (
                <li className="py-3">
                  <p className="text-[12.5px] text-text-muted">
                    The calendar could not be loaded.
                  </p>
                  <button
                    type="button"
                    onClick={() => eventsQuery.refetch()}
                    className="mt-1 text-[12.5px] font-medium text-primary-strong hover:underline"
                  >
                    Try again
                  </button>
                </li>
              )}
            </ul>
          </Panel>

          <div className="grid shrink-0 grid-cols-2 gap-2">
            <Link
              to="/communities"
              className="group flex items-center gap-2 rounded-[10px] border border-line bg-surface px-2.5 py-2 transition-colors hover:border-border-strong hover:bg-mint-soft"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px] bg-primary-soft text-primary-strong">
                <Users size={14} strokeWidth={1.9} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1 truncate text-[12px] font-semibold text-text-primary group-hover:text-primary-strong">
                Communities
              </span>
              <ArrowUpRight
                size={12}
                aria-hidden="true"
                className="shrink-0 text-text-muted group-hover:text-primary-strong"
              />
            </Link>

            <Link
              to="/events/manage"
              className="group flex items-center gap-2 rounded-[10px] border border-line bg-surface px-2.5 py-2 transition-colors hover:border-border-strong hover:bg-mint-soft"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px] bg-primary-soft text-primary-strong">
                <CalendarDays size={14} strokeWidth={1.9} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1 truncate text-[12px] font-semibold text-text-primary group-hover:text-primary-strong">
                Host event
              </span>
              <ArrowUpRight
                size={12}
                aria-hidden="true"
                className="shrink-0 text-text-muted group-hover:text-primary-strong"
              />
            </Link>
          </div>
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
    <section className="flex shrink-0 items-center justify-between gap-3 rounded-[12px] border border-line bg-surface px-4 py-3">
      <div className="min-w-0">
        <h2 className="section-title">Weekly study goal</h2>
        <p className="mt-0.5 text-[12px] leading-4 text-text-muted">
          About {perDay} minutes on five days covers it.
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        {isLoading ? (
          <Skeleton className="h-14 w-14 rounded-full" />
        ) : (
          <GoalRing hours={hours} size={56} />
        )}
        <Link
          to="/profile/settings"
          className="text-[12px] font-medium text-primary-strong hover:underline"
        >
          Adjust
        </Link>
      </div>
    </section>
  );
};

export default DashboardPage;
