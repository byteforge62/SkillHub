import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";

import ProgressBar from "@/components/ui/ProgressBar";

/**
 * A single ruled line of continuity for signed-in members: the course they
 * are part-way through, plus this week's sprint tasks. Every value comes
 * from the learner summary endpoint.
 */
export const LearnerStrip = ({
  learner = null,
  onToggleSprintTask,
  pending = false,
}) => {
  if (!learner) return null;

  const progress = learner.activeCourseProgress;
  const tasks = learner.sprintTasks ?? [];
  const done = tasks.filter((task) => task.completed).length;
  const percent = Math.round(progress?.percentComplete || 0);

  if (!progress && tasks.length === 0 && !learner.streakDays) return null;

  return (
    <section className="learner-strip" aria-label="Pick up where you left off">
      <div className="container-wide learner-strip__inner">
        {progress ? (
          <div className="learner-strip__resume">
            <div className="min-w-0">
              <p className="learner-strip__label">Continue</p>
              <Link
                to={`/learning/${progress.courseId}`}
                className="learner-strip__title block hover:text-[color:var(--color-primary-strong)]"
              >
                {progress.courseTitle}
              </Link>
            </div>

            <div className="learner-strip__progress">
              <ProgressBar value={progress.percentComplete} size="sm" className="w-24 sm:w-32" />
              <span className="learner-strip__percent">{percent}%</span>
            </div>

            <Link
              to={`/learning/${progress.courseId}`}
              className="landing-link !mt-0 shrink-0"
            >
              Resume
              <ArrowRight size={12} aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <p className="learner-strip__label">
            No course in progress.{" "}
            <Link to="/courses" className="text-[color:var(--color-primary-strong)] hover:underline">
              Choose one
            </Link>
          </p>
        )}

        {tasks.length > 0 && (
          <div className="learner-strip__sprint">
            <p className="learner-strip__label">
              This week · {done}/{tasks.length}
            </p>

            <ul className="learner-strip__tasks">
              {tasks.map((task, index) => (
                <li key={`${task.text}-${index}`}>
                  <button
                    type="button"
                    onClick={() => onToggleSprintTask?.(index)}
                    disabled={pending || !onToggleSprintTask}
                    aria-pressed={task.completed}
                    className="learner-strip__task disabled:opacity-60"
                  >
                    <span className="learner-strip__tick" aria-hidden="true">
                      {task.completed && <Check size={9} strokeWidth={3} />}
                    </span>
                    {task.text}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {learner.streakDays > 0 && (
          <p className="learner-strip__label shrink-0">
            {learner.streakDays} day streak
          </p>
        )}
      </div>
    </section>
  );
};

export default LearnerStrip;
