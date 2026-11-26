import { Link } from "react-router-dom";
import { ArrowRight, Check, Play, Wrench } from "lucide-react";

import CourseThumbnail from "@/components/ui/CourseThumbnail";
import ProgressBar from "@/components/ui/ProgressBar";
import { cn } from "@/lib/cn";

const formatMinutes = (minutes) => {
  const value = Number(minutes) || 0;

  if (value <= 0) return null;
  if (value < 60) return `${value}m`;

  const hours = Math.floor(value / 60);
  const rest = value % 60;

  return rest > 0 ? `${hours}h ${rest}m` : `${hours}h`;
};

const metaOf = (course) =>
  [
    typeof course?.category === "object" ? course.category?.name : course?.category,
    course?.level,
    course?.lessonCount ? `${course.lessonCount} lessons` : null,
    course?.duration ? formatMinutes(course.duration) : null,
  ]
    .filter(Boolean)
    .join(" · ");

/**
 * Hero content panel. Signed-in learners see the course they are part-way
 * through; visitors see a real published course. Nothing here is invented.
 */
const CoursePanel = ({ course, progress }) => {
  const isLearner = Boolean(progress);
  const title = progress?.courseTitle || course?.title;
  const percent = progress?.percentComplete;
  const courseId = progress?.courseId || course?._id;

  if (!title) {
    return (
      <div className="rounded-[10px] border border-line bg-surface p-5">
        <p className="text-[13.5px] text-text-secondary">
          Course previews appear here once the catalog is published.
        </p>
        <Link
          to="/courses"
          className="mt-3 inline-flex items-center gap-1 text-[13px] font-medium text-primary-strong"
        >
          Open the catalog
          <ArrowRight size={12} aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[10px] border border-line bg-surface">
      <CourseThumbnail
        imageUrl={course?.imageUrl}
        title={title}
        categoryName={
          progress?.categoryName ||
          (typeof course?.category === "object"
            ? course?.category?.name
            : course?.category)
        }
        className="aspect-[16/7] w-full"
        rounded="rounded-none"
        iconSize={30}
      />

      <div className="p-4.5 sm:p-5">
        <p className="inline-flex items-center gap-2 text-[12.5px] text-text-muted">
          <span
            className="h-1.5 w-1.5 rounded-full bg-primary"
            aria-hidden="true"
          />
          {isLearner ? "Continue where you left off" : "In the catalog"}
        </p>

        <h2 className="mt-1.5 font-display text-[17.5px] font-semibold leading-snug tracking-[-0.025em] text-text-primary">
          {title}
        </h2>

        <p className="mt-1 text-[13px] text-text-muted">
          {isLearner
            ? [
                progress?.categoryName,
                progress?.timeRemaining
                  ? `${formatMinutes(progress.timeRemaining)} left`
                  : null,
              ]
                .filter(Boolean)
                .join(" · ")
            : metaOf(course)}
        </p>

        {isLearner ? (
          <div className="mt-4 rounded-[8px] bg-mint-soft px-3 py-2.5">
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-[12.5px] text-text-secondary">Progress</p>
              <p className="font-display text-[15px] font-bold tabular-nums tracking-[-0.02em] text-primary-strong">
                {Math.round(percent || 0)}%
              </p>
            </div>
            <ProgressBar value={percent} size="sm" className="mt-2" />
          </div>
        ) : (
          course?.description && (
            <p className="mt-2.5 line-clamp-2 text-[13.5px] leading-[1.65] text-text-secondary">
              {course.description}
            </p>
          )
        )}

        <Link
          to={
            courseId
              ? `/learning/${courseId}`
              : course?._id
                ? `/courses/${course._id}`
                : "/courses"
          }
          className="mt-4 inline-flex h-9 items-center gap-2 rounded-[8px] bg-primary px-3.5 text-[13px] font-semibold text-on-primary shadow-[var(--shadow-xs)] transition-[background-color,box-shadow] hover:bg-primary-hover hover:shadow-[var(--shadow-brand)]"
        >
          <Play size={12} aria-hidden="true" />
          {isLearner ? "Resume lesson" : "View course"}
        </Link>
      </div>
    </div>
  );
};

const SprintList = ({ tasks = [], onToggle, pending }) => {
  if (tasks.length === 0) return null;

  const done = tasks.filter((task) => task.completed).length;

  return (
    <div className="mt-5 border-t border-line pt-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-[13px] font-semibold text-text-primary">
          This week&apos;s plan
        </h2>
        <span className="text-[12px] tabular-nums text-text-muted">
          {done} of {tasks.length} done
        </span>
      </div>

      <ul className="mt-2.5 space-y-1">
        {tasks.map((task, index) => {
          const Row = onToggle ? "button" : "div";

          return (
            <li key={`${task.text}-${index}`}>
              <Row
                {...(onToggle
                  ? {
                      type: "button",
                      onClick: () => onToggle(index),
                      disabled: pending,
                      "aria-pressed": task.completed,
                    }
                  : {})}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-[6px] py-1.5 text-left text-[13px] transition-colors",
                  onToggle && "hover:bg-sage/70 disabled:opacity-60",
                  task.completed ? "text-text-muted" : "text-text-secondary",
                )}
              >
                <span
                  className={cn(
                    "flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border",
                    task.completed
                      ? "border-primary bg-primary text-on-primary"
                      : "border-border-strong",
                  )}
                  aria-hidden="true"
                >
                  {task.completed && <Check size={10} strokeWidth={3} />}
                </span>

                <span
                  className={cn(
                    task.completed && "line-through decoration-border-strong",
                  )}
                >
                  {task.text}
                </span>
              </Row>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export const HeroWidgets = ({
  learner = null,
  progress = null,
  course = null,
  onToggleSprintTask,
  sprintPending = false,
}) => (
  <div className="overflow-hidden rounded-[12px] border border-line bg-surface shadow-[var(--shadow-card)]">
    <div className="flex items-center justify-between gap-3 border-b border-line bg-paper px-4 py-2.5">
      <span className="inline-flex items-center gap-2 text-[12.5px] font-medium text-text-secondary">
        <span
          className="inline-flex h-[18px] w-[18px] items-center justify-center rounded-[4px] bg-primary text-[10px] font-bold text-on-primary"
          aria-hidden="true"
        >
          S
        </span>
        SkillHub workspace
      </span>

      <span className="text-[11.5px] text-text-muted">
        {learner ? "Signed in" : "Preview"}
      </span>
    </div>

    <div className="p-4">
      <CoursePanel course={course} progress={learner ? progress : null} />

      {learner && (
        <>
          {learner.streakDays > 0 && (
            <p className="mt-3 text-[13px] text-text-muted">
              <span className="font-semibold text-text-primary">
                {learner.streakDays}
              </span>{" "}
              day{learner.streakDays === 1 ? "" : "s"} in a row
            </p>
          )}

          <SprintList
            tasks={learner.sprintTasks || []}
            onToggle={onToggleSprintTask}
            pending={sprintPending}
          />
        </>
      )}

      {!learner && (
        <Link
          to="/tools"
          className="group mt-3 flex items-center justify-between gap-3 rounded-[8px] px-1 py-2 text-[13px] text-text-secondary transition-colors hover:text-primary-strong"
        >
          <span className="inline-flex items-center gap-2">
            <Wrench size={14} aria-hidden="true" className="text-text-muted" />
            Utilities that run entirely in the browser
          </span>
          <ArrowRight
            size={13}
            aria-hidden="true"
            className="shrink-0 transition-transform group-hover:translate-x-0.5"
          />
        </Link>
      )}
    </div>
  </div>
);

export default HeroWidgets;
