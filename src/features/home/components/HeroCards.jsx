import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Wrench } from "lucide-react";

import ProgressBar from "@/components/ui/ProgressBar";

/**
 * The hero deck: three small pieces of the actual product, floating over the
 * photograph. Each one reads a real record — a course, a tool, an event — and
 * each one is a link. Nothing is a mock.
 */

const dateParts = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return {
    day: new Intl.DateTimeFormat(undefined, { day: "2-digit" }).format(date),
    month: new Intl.DateTimeFormat(undefined, { month: "short" }).format(date),
    time: new Intl.DateTimeFormat(undefined, {
      hour: "numeric",
      minute: "2-digit",
    }).format(date),
  };
};

/** Shown when the catalog is empty or still loading, so the deck keeps its
 * shape without inventing a course. */
export const CatalogCard = () => (
  <Link to="/courses" className="hero-card hero-card--lesson">
    <span className="hero-card__top">
      <span className="hero-card__kicker">Course catalog</span>
      <span className="hero-card__count">Open</span>
    </span>

    <span className="hero-card__title">Lessons, quizzes, saved progress</span>
    <span className="hero-card__sub">Browse by discipline and level</span>

    <span className="hero-card__cta">
      Open the catalog
      <ArrowRight size={12} aria-hidden="true" />
    </span>
  </Link>
);

const metaOf = (course) =>
  [
    course?.lessonCount ? `${course.lessonCount} lessons` : null,
    course?.duration ? `${course.duration} min` : null,
    typeof course?.category === "object" ? course?.category?.name : course?.category,
  ]
    .filter(Boolean)
    .join("  ·  ");

export const NextLessonCard = ({ course = null, progress = null }) => {
  const title = progress?.courseTitle || course?.title;

  if (!title) return null;

  const isLearner = Boolean(progress);
  const percent = Math.round(progress?.percentComplete || 0);
  const to = progress?.courseId
    ? `/learning/${progress.courseId}`
    : course?._id
      ? `/courses/${course._id}`
      : "/courses";

  return (
    <Link to={to} className="hero-card hero-card--lesson">
      <span className="hero-card__top">
        <span className="hero-card__kicker">
          {isLearner ? "Next lesson" : "In the catalog"}
        </span>
        <span className="hero-card__count">
          {isLearner ? `${percent}% done` : "New"}
        </span>
      </span>

      <span className="hero-card__title">{title}</span>

      <span className="hero-card__sub">
        {isLearner
          ? progress?.categoryName || "Self-paced"
          : metaOf(course) || "Self-paced"}
      </span>

      {isLearner && (
        <span className="hero-card__progress">
          <ProgressBar value={progress?.percentComplete} size="sm" />
          <span className="hero-card__percent">{percent}%</span>
        </span>
      )}

      <span className="hero-card__cta">
        {isLearner ? "Resume lesson" : "View course"}
        <ArrowRight size={12} aria-hidden="true" />
      </span>
    </Link>
  );
};

export const ToolTile = ({ tool }) => {
  if (!tool) return null;

  return (
    <Link to={`/tools/${tool.id}`} className="hero-card hero-card--tool">
      <span className="hero-card__icon">
        <Wrench size={14} strokeWidth={1.8} aria-hidden="true" />
      </span>

      <span className="min-w-0">
        <span className="hero-card__tool-name">{tool.name}</span>
        <span className="hero-card__tool-note">Runs in this tab</span>
      </span>

      <ArrowUpRight size={14} strokeWidth={1.8} aria-hidden="true" />
    </Link>
  );
};

export const WorkshopChip = ({ event }) => {
  const date = event?.date ? dateParts(event.date) : null;

  if (!event || !date) return null;

  return (
    <Link to={`/events/${event._id}`} className="hero-card hero-card--event">
      <span className="hero-card__date">
        {date.day}
        <small>{date.month}</small>
      </span>

      <span className="min-w-0">
        <span className="hero-card__event-title">{event.title}</span>
        <span className="hero-card__sub">
          {date.time}
          {event.host?.fullname ? ` with ${event.host.fullname}` : ""}
        </span>
      </span>
    </Link>
  );
};

export default NextLessonCard;
