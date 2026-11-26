import { Link } from "react-router-dom";
import { ArrowRight, Clock3, Star } from "lucide-react";

import Badge from "@/components/ui/Badge";
import CourseThumbnail from "@/components/ui/CourseThumbnail";

const formatMinutes = (minutes) => {
  const value = Number(minutes) || 0;

  if (value <= 0) return null;
  if (value < 60) return `${value}m`;

  const hours = Math.floor(value / 60);
  const rest = value % 60;

  return rest > 0 ? `${hours}h ${rest}m` : `${hours}h`;
};

export const CourseCard = ({ course }) => {
  if (!course) return null;

  const {
    _id,
    title = "Untitled course",
    description,
    imageUrl,
    thumbnail,
    level,
    category,
    duration,
    durationLabel,
    rating,
    isNew,
  } = course;

  const categoryName = typeof category === "object" ? category?.name : category;
  const durationText = durationLabel || formatMinutes(duration);
  const score = Number(rating) || 0;

  return (
    <Link
      to={`/courses/${_id}`}
      className="group flex h-full flex-col overflow-hidden rounded-[12px] border border-line bg-surface shadow-[var(--shadow-xs)] transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[var(--shadow-hover)]"
    >
      <CourseThumbnail
        imageUrl={thumbnail || imageUrl}
        title={title}
        categoryName={categoryName}
        rounded="rounded-none"
        className="aspect-[16/10]"
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3.5">
          {level && (
            <span className="rounded-[6px] bg-white/92 px-2 py-1 text-[11.5px] font-medium text-forest">
              {level}
            </span>
          )}

          {isNew && (
            <Badge variant="forest" size="sm">
              New
            </Badge>
          )}
        </div>
      </CourseThumbnail>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3">
          {categoryName && (
            <p className="truncate text-[12.5px] font-medium text-primary-strong">
              {categoryName}
            </p>
          )}

          {score > 0 && (
            <Badge variant="rating" size="sm" className="shrink-0 !gap-1">
              <Star
                size={10}
                strokeWidth={2.4}
                className="fill-[#9a5b09] text-[#9a5b09]"
                aria-hidden="true"
              />
              <span className="tabular-nums text-text-primary">
                {score.toFixed(1)}
              </span>
            </Badge>
          )}
        </div>

        <h3 className="mt-2 line-clamp-2 font-display text-[16.5px] font-bold leading-6 tracking-[-0.028em] text-text-primary">
          {title}
        </h3>

        <p className="mt-2 line-clamp-2 flex-1 text-[13.5px] leading-6 text-text-secondary">
          {description || "Start learning with this course."}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 border-t border-line pt-3.5 text-[12px] text-text-muted">
          {durationText && (
            <span className="inline-flex items-center gap-1.5">
              <Clock3 size={12} strokeWidth={1.9} aria-hidden="true" />
              {durationText}
            </span>
          )}

          <span className="ml-auto inline-flex items-center gap-1 font-semibold text-primary-strong">
            View
            <ArrowRight
              size={12}
              className="transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </div>
      </div>
    </Link>
  );
};

export default CourseCard;
