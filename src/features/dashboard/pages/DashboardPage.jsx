import { useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowUpRight,
  Bookmark,
  CalendarDays,
  Menu,
  NotebookPen,
  Play,
  Users,
} from "lucide-react";

import Button from "@/components/ui/Button";
import Skeleton from "@/components/ui/Skeleton";

import useMyEnrollments from "@/features/enrollment/hooks/useEnrollment";
import { toggleSavedEnrollment } from "@/features/enrollment/api/enrollmentApi";
import { NotesDialog } from "@/features/enrollment/components/NotesDialog";
import useCourses from "@/features/courses/hooks/useCourses";
import { getEvents } from "@/features/events/api/eventsApi";
import { getLearnerSummary } from "@/features/platform/api/platformApi";
import { useAppSelector } from "@/store/hooks";
import {
  selectPreferencesLoading,
  selectPreference,
  selectWeeklyGoal,
} from "@/store/slices/preferencesSlice";
import {
  GoalRing,
  LeafGlyph,
  ProgressRing,
  SprigArt,
} from "../components/DashboardArt";

const courseOf = (enrollment) =>
  enrollment?.courseId && typeof enrollment.courseId === "object"
    ? enrollment.courseId
    : null;

const clampProgress = (value) =>
  Math.min(100, Math.max(0, Math.round(Number(value) || 0)));

const MAX_LESSON_BEADS = 8;

/**
 * One bead per lesson for short courses; longer courses scale the beads down
 * to eight so a row never turns into a dotted line.
 */
const lessonBeads = (done = 0, total = 0) => {
  if (!total) return [];

  const safeDone = Math.max(0, Math.min(done, total));
  const count = Math.min(total, MAX_LESSON_BEADS);
  const filled =
    total <= MAX_LESSON_BEADS
      ? safeDone
      : Math.round((safeDone / total) * count);

  return Array.from({ length: count }, (_, index) =>
    index < filled ? "done" : index === filled ? "next" : "todo",
  );
};

const levelTone = (level) => {
  switch (String(level || "").toLowerCase()) {
    case "beginner":
      return "border-primary-light/30 bg-primary/15 text-primary-light";
    case "intermediate":
      return "border-amber-300/30 bg-amber-300/15 text-amber-200";
    case "advanced":
      return "border-rose-300/30 bg-rose-300/15 text-rose-200";
    default:
      return "border-white/15 bg-white/10 text-text-on-dark-secondary";
  }
};

const coverInitial = (title) =>
  (title || "C").trim().charAt(0).toUpperCase() || "C";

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

  const firstCurated = curated[0];
  const curatedCover = firstCurated?.thumbnail || firstCurated?.imageUrl || null;

  const events = (eventsQuery.data?.data ?? [])
    .filter((event) => new Date(event.date) > new Date())
    .slice(0, 4);

  const today = new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date());

  const media = spotlightCourse?.thumbnail || spotlightCourse?.imageUrl;

  const otherActive = active.filter((item) => item._id !== spotlight?._id);

  const firstOtherCourse = otherActive.length
    ? courseOf(otherActive[0])
    : null;
  const alsoCover = firstOtherCourse?.thumbnail || firstOtherCourse?.imageUrl;

  const stats = [
    { label: "Active", value: active.length },
    { label: "Lessons done", value: lessonsComplete },
    { label: "Finished", value: completed.length },
  ];

  return (
    <div className="flex flex-col gap-3.5 lg:h-[calc(100vh-2.5rem)] lg:min-h-[620px] lg:overflow-hidden">
      {/* Compact top bar — page title, stats and resume action */}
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

          <div className="flex min-w-0 items-baseline gap-2.5">
            <h1 className="truncate font-display text-[20px] font-bold leading-tight tracking-[-0.028em] text-text-primary sm:text-[22px]">
              Dashboard
            </h1>
            <p className="truncate text-[12px] text-text-muted">{today}</p>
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

      {/* Main cockpit — fills the rest of the screen, lists scroll inside */}
      <div className="grid min-h-0 flex-1 gap-3.5 lg:grid-cols-12">
        <div className="flex min-h-0 flex-col gap-3.5 lg:col-span-8">
          {enrollmentsQuery.isLoading ||
          enrollmentsQuery.isError ||
          !spotlight ? (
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
              ) : (
                <div className="flex items-center justify-between gap-3 py-2">
                  <p className="text-[13px] text-text-muted">
                    No active course yet. Enrol in a course to start.
                  </p>
                  <Button
                    as={Link}
                    to="/courses"
                    size="sm"
                    iconRight={ArrowUpRight}
                  >
                    Browse courses
                  </Button>
                </div>
              )}
            </Panel>
          ) : (
            <section className="relative shrink-0 overflow-hidden rounded-[14px] border border-line bg-forest-deep text-text-on-dark shadow-[var(--shadow-card)]">
              <div className="absolute inset-0" aria-hidden="true">
                {media ? (
                  <img
                    src={media}
                    alt=""
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <SprigArt className="absolute -right-10 -top-12 h-[280px] w-[280px] text-white/10" />
                )}
                <div className="absolute inset-0 bg-gradient-to-r from-[#08241c] via-[#08241c]/85 to-[#08241c]/35" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#08241c]/80 via-transparent to-[#08241c]/30" />
              </div>

              <div className="relative flex flex-col gap-4 p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-text-on-dark-secondary">
                    <LeafGlyph size={14} className="shrink-0 text-primary-light" />
                    Continue learning
                  </h2>

                  <Link
                    to="/learning"
                    className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[12px] font-medium text-text-on-dark backdrop-blur transition-colors hover:border-white/30 hover:bg-white/15"
                  >
                    All courses
                    <ArrowUpRight size={11} aria-hidden="true" />
                  </Link>
                </div>

                <div className="flex items-end justify-between gap-4 sm:gap-6">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-medium text-text-on-dark-secondary">
                      {spotlightCourse?.title || "Course"}
                      {lesson?.sectionTitle ? ` · ${lesson.sectionTitle}` : ""}
                    </p>
                    <h3 className="mt-1 line-clamp-2 font-display text-[22px] font-bold leading-[1.2] tracking-[-0.025em] text-white sm:text-[26px]">
                      {lesson?.title ||
                        spotlightCourse?.title ||
                        "Your next lesson"}
                    </h3>
                    <p className="mt-1.5 truncate text-[12.5px] text-text-on-dark-secondary">
                      Lesson {lesson?.index ?? 1} of {totalLessons || "—"} ·{" "}
                      {instructor} ·{" "}
                      {lesson?.duration
                        ? formatMinutes(lesson.duration)
                        : formatMinutes(spotlight?.minutesRemaining)}
                    </p>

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
                        variant="onDark"
                        iconLeft={Bookmark}
                        loading={saveMutation.isPending}
                        onClick={() => saveMutation.mutate(spotlight._id)}
                        aria-pressed={Boolean(spotlight.saved)}
                        className={
                          spotlight.saved
                            ? "!border-primary-light/50 !bg-primary/25 !text-white"
                            : ""
                        }
                      >
                        {spotlight.saved ? "Saved" : "Save"}
                      </Button>

                      <Button
                        size="sm"
                        variant="onDark"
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

                  <div className="flex shrink-0 flex-col items-center gap-2">
                    <div className="flex items-center justify-center rounded-full border border-white/15 bg-white/10 p-2.5 backdrop-blur">
                      <ProgressRing
                        value={progress}
                        size={64}
                        strokeWidth={5}
                        trackColor="rgba(255, 255, 255, 0.2)"
                        barColor="var(--color-primary-light)"
                        textColor="#ffffff"
                      />
                    </div>
                    <p className="hidden text-center text-[11.5px] leading-4 text-text-on-dark-muted sm:block">
                      <span className="font-semibold text-white">
                        {doneLessons} of {totalLessons || "—"}
                      </span>{" "}
                      lessons complete
                    </p>
                  </div>
                </div>
              </div>
            </section>
          )}

          <div className="grid min-h-0 flex-1 gap-3.5 md:grid-cols-2">
            <section className="relative flex min-h-0 flex-col overflow-hidden rounded-[12px] border border-line bg-forest-deep text-text-on-dark shadow-[var(--shadow-card)]">
              <div className="absolute inset-0" aria-hidden="true">
                {alsoCover ? (
                  <img
                    src={alsoCover}
                    alt=""
                    className="h-full w-full scale-110 object-cover opacity-25 blur-xl"
                    loading="lazy"
                  />
                ) : (
                  <SprigArt className="absolute -bottom-12 -right-10 h-[240px] w-[240px] text-white/10" />
                )}
                <div className="absolute inset-0 bg-gradient-to-br from-[#08241c]/95 via-[#0b3025]/90 to-[#08241c]/80" />
              </div>

              <div className="relative flex min-h-0 flex-1 flex-col p-4">
                <div className="mb-2.5 flex shrink-0 items-center justify-between gap-2">
                  <h2 className="flex min-w-0 items-center gap-1.5 whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.14em] text-text-on-dark-secondary">
                    <LeafGlyph
                      size={14}
                      className="shrink-0 text-primary-light"
                    />
                    Also in progress
                  </h2>

                  <span className="flex shrink-0 items-center gap-1.5">
                    {otherActive.length > 0 && (
                      <span className="whitespace-nowrap rounded-full border border-white/10 bg-white/10 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-white backdrop-blur">
                        {otherActive.length} active
                      </span>
                    )}
                    <Link
                      to="/learning"
                      aria-label="Open My learning"
                      className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[12px] font-medium text-text-on-dark backdrop-blur transition-colors hover:border-white/30 hover:bg-white/15"
                    >
                      My learning
                      <ArrowUpRight size={11} aria-hidden="true" />
                    </Link>
                  </span>
                </div>

                {enrollmentsQuery.isLoading ? (
                  <div className="space-y-2">
                    {[0, 1, 2].map((item) => (
                      <div
                        key={item}
                        className="h-14 animate-pulse rounded-[10px] bg-white/10"
                      />
                    ))}
                  </div>
                ) : otherActive.length > 0 ? (
                  <ul className="-mr-1 min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-1">
                    {otherActive.map((enrollment) => {
                      const course = courseOf(enrollment);
                      const value = clampProgress(enrollment.progress);
                      const nextLesson =
                        enrollment.currentLesson ?? enrollment.lastAccessedLesson;
                      const total =
                        enrollment.totalLessons ?? course?.lessonCount ?? 0;
                      const done = enrollment.completedLessonsCount ?? 0;
                      const cover = course?.thumbnail || course?.imageUrl;
                      const beads = lessonBeads(done, total);

                      return (
                        <li key={enrollment._id}>
                          <Link
                            to={
                              course?._id ? `/learning/${course._id}` : "/learning"
                            }
                            className="group flex items-center gap-3 rounded-[10px] border border-white/10 bg-white/[0.06] px-2.5 py-2 backdrop-blur-sm transition-colors hover:border-white/25 hover:bg-white/[0.12]"
                          >
                            <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-[9px] bg-forest-mid ring-1 ring-white/15">
                              {cover ? (
                                <img
                                  src={cover}
                                  alt=""
                                  loading="lazy"
                                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.06]"
                                />
                              ) : (
                                <span className="flex h-full w-full items-center justify-center font-display text-[16px] font-bold text-white/85">
                                  {coverInitial(course?.title)}
                                </span>
                              )}
                            </span>

                            <span className="min-w-0 flex-1">
                              <span className="flex items-baseline justify-between gap-2">
                                <span className="truncate text-[13px] font-semibold text-white">
                                  {course?.title || "Course"}
                                </span>
                                <span className="shrink-0 text-[11px] font-semibold tabular-nums text-primary-light">
                                  {value}%
                                </span>
                              </span>

                              <span className="mt-0.5 flex items-center gap-1 text-[11.5px] text-text-on-dark-muted">
                                <Play
                                  size={10}
                                  className="shrink-0 text-primary-light"
                                  aria-hidden="true"
                                />
                                <span className="truncate">
                                  {nextLesson?.title || "Next lesson ready"}
                                </span>
                              </span>

                              <span className="mt-1.5 flex items-center gap-2">
                                <span
                                  className="flex flex-1 items-center gap-[3px]"
                                  aria-hidden="true"
                                >
                                  {beads.map((state, index) => (
                                    <span
                                      key={index}
                                      className={`h-[5px] flex-1 rounded-full ${
                                        state === "done"
                                          ? "bg-primary-light"
                                          : state === "next"
                                            ? "bg-white/80"
                                            : "bg-white/15"
                                      }`}
                                    />
                                  ))}
                                </span>
                                <span className="shrink-0 text-[10.5px] tabular-nums text-text-on-dark-muted">
                                  {done}/{total || "—"}
                                </span>
                              </span>
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="flex items-center gap-2 text-[13px] text-text-on-dark-muted">
                    <LeafGlyph
                      size={16}
                      className="shrink-0 text-primary-light/70"
                    />
                    Other active courses will appear here.
                  </p>
                )}
              </div>
            </section>

            <section className="relative flex min-h-0 flex-col overflow-hidden rounded-[12px] border border-line bg-forest-deep text-text-on-dark shadow-[var(--shadow-card)]">
              <div className="absolute inset-0" aria-hidden="true">
                {curatedCover ? (
                  <img
                    src={curatedCover}
                    alt=""
                    className="h-full w-full scale-110 object-cover opacity-25 blur-xl"
                    loading="lazy"
                  />
                ) : (
                  <SprigArt className="absolute -bottom-12 -right-10 h-[240px] w-[240px] text-white/10" />
                )}
                <div className="absolute inset-0 bg-gradient-to-br from-[#08241c]/95 via-[#0b3025]/90 to-[#08241c]/80" />
              </div>

              <div className="relative flex min-h-0 flex-1 flex-col p-4">
                <div className="mb-2.5 flex shrink-0 items-center justify-between gap-2">
                  <h2 className="flex min-w-0 items-center gap-1.5 whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.14em] text-text-on-dark-secondary">
                    <LeafGlyph
                      size={14}
                      className="shrink-0 text-primary-light"
                    />
                    Popular right now
                  </h2>

                  <Link
                    to="/courses"
                    aria-label="Open Catalog"
                    className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[12px] font-medium text-text-on-dark backdrop-blur transition-colors hover:border-white/30 hover:bg-white/15"
                  >
                    Catalog
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </Link>
                </div>

                {coursesQuery.isLoading ? (
                  <div className="space-y-2">
                    {[0, 1, 2].map((item) => (
                      <div
                        key={item}
                        className="h-14 animate-pulse rounded-[10px] bg-white/10"
                      />
                    ))}
                  </div>
                ) : curated.length > 0 ? (
                  <ul className="-mr-1 min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-1">
                    {curated.map((course) => {
                      const cover = course.thumbnail || course.imageUrl;

                      return (
                        <li key={course._id}>
                          <Link
                            to={`/courses/${course._id}`}
                            className="group flex items-center gap-3 rounded-[10px] border border-white/10 bg-white/[0.06] px-2.5 py-2 backdrop-blur-sm transition-colors hover:border-white/25 hover:bg-white/[0.12]"
                          >
                            <span className="relative h-12 w-16 shrink-0 overflow-hidden rounded-[9px] bg-forest-mid ring-1 ring-white/15">
                              {cover ? (
                                <img
                                  src={cover}
                                  alt=""
                                  loading="lazy"
                                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.06]"
                                />
                              ) : (
                                <span className="flex h-full w-full items-center justify-center font-display text-[16px] font-bold text-white/85">
                                  {coverInitial(course.title)}
                                </span>
                              )}
                            </span>

                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[13px] font-semibold text-white">
                                {course.title}
                              </span>

                              <span className="mt-1 flex min-w-0 items-center gap-1.5 text-[11.5px] text-text-on-dark-muted">
                                {course.level && (
                                  <span
                                    className={`shrink-0 whitespace-nowrap rounded-full border px-1.5 py-px text-[10px] font-semibold ${levelTone(course.level)}`}
                                  >
                                    {course.level}
                                  </span>
                                )}
                                <span className="truncate">
                                  {[
                                    course.category?.name,
                                    course.lessonCount
                                      ? `${course.lessonCount} lessons`
                                      : null,
                                  ]
                                    .filter(Boolean)
                                    .join(" · ")}
                                </span>
                              </span>
                            </span>

                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-text-on-dark backdrop-blur transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-on-primary">
                              <ArrowUpRight size={13} aria-hidden="true" />
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="flex items-start gap-2 text-[13px] text-text-on-dark-muted">
                    <LeafGlyph
                      size={16}
                      className="mt-0.5 shrink-0 text-primary-light/70"
                    />
                    {catalog.length > 0
                      ? "You are enrolled in every published course."
                      : "New courses will appear here once they are published."}
                  </p>
                )}
              </div>
            </section>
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

const WEEK_GOAL_DAYS = 5;

const localDayKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`;

const weekStartFor = (date, mondayFirst) => {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const weekday = start.getDay();
  const offset = mondayFirst ? (weekday + 6) % 7 : weekday;
  start.setDate(start.getDate() - offset);
  return start;
};

const streakFromDayKeys = (activeKeys) => {
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);

  if (!activeKeys.has(localDayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!activeKeys.has(localDayKey(cursor))) return 0;
  }

  let streak = 0;
  while (activeKeys.has(localDayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
};

/**
 * The weekly goal comes straight from the account preferences, so changing it
 * in Settings is reflected here without a separate request. The week dots use
 * the sign-in and lesson-complete days from the learner summary.
 */
const WeeklyGoalBlock = () => {
  const isPrefsLoading = useAppSelector(selectPreferencesLoading);
  // Memoized derivation: returns the same object until the goal itself changes,
  // so saving an unrelated preference does not touch this block.
  const { hours, perDay } = useAppSelector(selectWeeklyGoal);
  const mondayFirst =
    useAppSelector(selectPreference("startWeekOnMonday")) !== false;

  const learnerQuery = useQuery({
    queryKey: ["learner-summary"],
    queryFn: getLearnerSummary,
    staleTime: 60 * 1000,
    retry: false,
  });

  const learner = learnerQuery.data ?? null;
  const activityDays = learner?.activityDays ?? [];

  const activeKeys = new Set();
  activityDays.forEach((moment) => {
    const date = new Date(moment);
    if (!Number.isNaN(date.getTime())) activeKeys.add(localDayKey(date));
  });

  const now = new Date();
  const todayKey = localDayKey(now);
  const weekStart = weekStartFor(now, mondayFirst);
  const narrowDay = new Intl.DateTimeFormat(undefined, { weekday: "narrow" });
  const longDay = new Intl.DateTimeFormat(undefined, { weekday: "long" });

  const week = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + index);
    const key = localDayKey(date);

    return {
      key,
      letter: narrowDay.format(date),
      name: longDay.format(date),
      active: activeKeys.has(key),
      isToday: key === todayKey,
      isFuture: date.getTime() > now.getTime(),
    };
  });

  const activeThisWeek = week.filter((day) => day.active).length;
  const streak = activityDays.length
    ? streakFromDayKeys(activeKeys)
    : Number(learner?.streakDays) || 0;
  const remaining = Math.max(WEEK_GOAL_DAYS - activeThisWeek, 0);

  const motivation =
    streak === 0
      ? { emoji: "🌱", text: "Sign in or finish a lesson to start a streak." }
      : activeThisWeek >= WEEK_GOAL_DAYS
        ? { emoji: "🏆", text: "Goal covered — five active days this week!" }
        : activeThisWeek > 0
          ? {
              emoji: "💪",
              text: `${remaining} more active ${
                remaining === 1 ? "day" : "days"
              } to cover the goal.`,
            }
          : { emoji: "🔥", text: `${streak}-day streak — keep it alive today!` };

  return (
    <section className="relative shrink-0 overflow-hidden rounded-[12px] border border-line bg-forest-deep text-text-on-dark shadow-[var(--shadow-card)]">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_88%_10%,rgba(251,146,60,0.3),transparent_58%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_100%,rgba(22,168,128,0.18),transparent_55%)]" />
        <SprigArt className="absolute -bottom-14 -right-12 h-[200px] w-[200px] text-white/10" />
      </div>

      <div className="relative px-4 py-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="flex items-center gap-1.5 whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.14em] text-text-on-dark-secondary">
              <span
                className="emoji-bob text-[14px] leading-none"
                aria-hidden="true"
              >
                🎯
              </span>
              Weekly study goal
            </h2>
            <p className="mt-1 text-[12px] leading-4 text-text-on-dark-muted">
              About {perDay} minutes on five days covers it.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {isPrefsLoading ? (
              <div className="h-[68px] w-[68px] animate-pulse rounded-full bg-white/10" />
            ) : (
              <div className="flex items-center justify-center rounded-full border border-white/15 bg-white/10 p-2 backdrop-blur">
                <GoalRing
                  hours={hours}
                  size={52}
                  trackColor="rgba(255, 255, 255, 0.18)"
                  barColor="var(--color-primary-light)"
                  textColor="#ffffff"
                  labelColor="var(--color-text-on-dark-muted)"
                />
              </div>
            )}
            <Link
              to="/profile/settings"
              className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[12px] font-medium text-text-on-dark backdrop-blur transition-colors hover:border-white/30 hover:bg-white/15"
            >
              Adjust
            </Link>
          </div>
        </div>

        <div className="mt-3 border-t border-white/10 pt-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-text-on-dark-muted">
              This week
            </p>
            <p className="flex items-center gap-1 text-[11.5px] text-text-on-dark-secondary">
              <span
                className="emoji-flicker text-[13px] leading-none"
                aria-hidden="true"
              >
                🔥
              </span>
              {streak > 0 ? (
                <span>
                  <span className="font-semibold text-white">{streak}</span>{" "}
                  day streak
                </span>
              ) : (
                <span>No streak yet</span>
              )}
            </p>
          </div>

        <ol
          className="mt-2 grid grid-cols-7 gap-1.5"
          aria-label="Active days this week"
        >
          {learnerQuery.isLoading
            ? week.map((day) => (
                <li key={day.key} className="flex justify-center">
                  <div className="h-8 w-8 animate-pulse rounded-full bg-white/10" />
                </li>
              ))
            : week.map((day) => (
                <li key={day.key} className="flex justify-center">
                  {day.active ? (
                    <span
                      role="img"
                      title={`${day.name}: active`}
                      aria-label={`${day.name}: active`}
                      className="relative flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 text-[12px] font-bold text-white shadow-[0_4px_10px_rgba(249,115,22,0.35)]"
                    >
                      <span
                        aria-hidden="true"
                        className="animate-fire-glow absolute inset-0 rounded-full bg-orange-400/50 blur-[6px]"
                      />
                      <span className="relative">{day.letter}</span>
                      <span
                        aria-hidden="true"
                        className="emoji-flicker absolute -top-2 left-1/2 -translate-x-1/2 text-[12px] leading-none drop-shadow-[0_2px_3px_rgba(194,65,12,0.35)]"
                      >
                        🔥
                      </span>
                    </span>
                  ) : (
                    <span
                      role="img"
                      title={`${day.name}: ${
                        day.isToday ? "not active yet" : "no activity"
                      }`}
                      aria-label={`${day.name}: ${
                        day.isToday ? "not active yet" : "no activity"
                      }`}
                      className={
                        day.isToday
                          ? "flex h-8 w-8 items-center justify-center rounded-full border-2 border-dashed border-primary-light/60 bg-primary/15 text-[12px] font-bold text-primary-light"
                          : day.isFuture
                            ? "flex h-8 w-8 items-center justify-center rounded-full border border-dashed border-white/15 text-[12px] font-medium text-text-on-dark-muted/50"
                            : "flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.07] text-[12px] font-medium text-text-on-dark-muted"
                      }
                    >
                      {day.letter}
                    </span>
                  )}
                </li>
              ))}
        </ol>

        <p className="mt-2 flex items-center gap-1.5 text-[11.5px] leading-4 text-text-on-dark-secondary">
          <span
            className="emoji-bob text-[13px] leading-none"
            aria-hidden="true"
          >
            {motivation.emoji}
          </span>
          {motivation.text}
        </p>
        </div>
      </div>
    </section>
  );
};

export default DashboardPage;
