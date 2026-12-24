import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  CheckCircle2,
  Clock3,
  ExternalLink,
  Languages,
  Layers,
  RefreshCw,
  Route,
  Sparkles,
  UserRound,
} from "lucide-react";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import CourseThumbnail from "@/components/ui/CourseThumbnail";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";

import { getCourseById } from "../api/courseApi";
import { getSafeExternalUrl } from "@/features/learning/components/lessonBlockUtils";

import useMyEnrollments from "@/features/enrollment/hooks/useEnrollment";
import useEnrollInCourse from "@/features/enrollment/hooks/useErollInCourse";

const metaItems = (course) =>
  [
    course.level && { icon: Layers, label: course.level },
    course.language && { icon: Languages, label: course.language },
    course.duration !== undefined &&
      course.duration !== null && {
        icon: Clock3,
        label: `${course.duration} min`,
      },
    course.lessonCount ? { icon: null, label: `${course.lessonCount} lessons` } : null,
  ].filter(Boolean);

export const CourseDetailsPage = () => {
  const { courseId } = useParams();
  const enrollmentQuery = useMyEnrollments();
  const enrollMutation = useEnrollInCourse();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["course", courseId],
    queryFn: () => getCourseById(courseId),
    enabled: Boolean(courseId),
  });

  const enrollments = enrollmentQuery.data?.data || [];
  const enrollment = enrollments.find(
    (item) => item.courseId?._id === courseId || item.courseId === courseId,
  );

  const isEnrolled = enrollment?.status === "active";
  const isCompleted = enrollment?.status === "completed";
  const course = data?.data;

  if (isLoading) {
    return (
      <div className="space-y-6" role="status">
        <Skeleton className="h-3.5 w-32" />
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div className="space-y-4">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-10 w-4/5" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-4 w-56" />
          </div>
          <Skeleton className="h-[360px] rounded-[14px]" />
        </div>
        <span className="sr-only">Loading course...</span>
      </div>
    );
  }

  if (isError) {
    return (
      <EmptyState
        tone="error"
        icon={RefreshCw}
        title="This course couldn't be loaded"
        description={
          error?.response?.data?.message ||
          error?.message ||
          "Something went wrong while loading this course."
        }
        action={
          <div className="flex flex-wrap gap-2.5">
            <Button variant="secondary" size="sm" onClick={() => refetch()}>
              Try again
            </Button>
            <Button as={Link} to="/courses" variant="ghost" size="sm">
              Back to catalog
            </Button>
          </div>
        }
      />
    );
  }

  if (!course) return null;

  const categoryName =
    typeof course.category === "object" ? course.category?.name : course.category;
  const isFree = !Number(course.price);

  return (
    <div className="pb-4">
      <Link
        to="/courses"
        className="text-[13px] font-medium text-text-muted transition-colors hover:text-primary-strong"
      >
        ← Course catalog
      </Link>

      <div className="mt-4 grid gap-10 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:items-start lg:gap-12">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-text-muted">
            {categoryName && <span>{categoryName}</span>}
            {course.level && (
              <>
                <span aria-hidden="true">·</span>
                <span>{course.level}</span>
              </>
            )}
            {isCompleted && (
              <Badge variant="success" size="sm" className="ml-1">
                Completed
              </Badge>
            )}
            {isEnrolled && (
              <Badge variant="sage" size="sm" className="ml-1">
                In progress
              </Badge>
            )}
          </div>

          <h1 className="mt-2 text-[28px] font-semibold leading-[1.2] tracking-[-0.025em] text-text-primary sm:text-[32px]">
            {course.title}
          </h1>

          <p className="mt-3 max-w-[62ch] text-[14.5px] leading-[1.7] text-text-secondary">
            {course.description}
          </p>

          <dl className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-y border-line py-3 text-[13px]">
            {metaItems(course).map((item) => {
              const Icon = item.icon;

              return (
                <div key={item.label} className="flex items-center gap-1.5">
                  {Icon && (
                    <Icon
                      size={14}
                      strokeWidth={1.8}
                      aria-hidden="true"
                      className="text-text-muted"
                    />
                  )}
                  <dt className="sr-only">Detail</dt>
                  <dd className="text-text-secondary">{item.label}</dd>
                </div>
              );
            })}
          </dl>

          {Array.isArray(course.tags) && course.tags.length > 0 && (
            <section aria-labelledby="cover-heading" className="mt-8">
              <h2
                id="cover-heading"
                className="text-[16px] font-semibold tracking-[-0.01em] text-text-primary"
              >
                What you&apos;ll cover
              </h2>

              <ul className="mt-3 grid gap-x-8 gap-y-2 sm:grid-cols-2">
                {course.tags.map((tag) => (
                  <li
                    key={tag}
                    className="flex items-start gap-2 text-[13.5px] leading-6 text-text-secondary"
                  >
                    <CheckCircle2
                      size={15}
                      strokeWidth={2}
                      className="mt-1 shrink-0 text-primary-strong"
                      aria-hidden="true"
                    />
                    {tag}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {course.overview && (
            <section aria-labelledby="overview-heading" className="mt-8">
              <h2
                id="overview-heading"
                className="text-[16px] font-semibold tracking-[-0.01em] text-text-primary"
              >
                Overview
              </h2>
              <p className="mt-3 max-w-[68ch] whitespace-pre-line text-[14px] leading-[1.75] text-text-secondary">
                {course.overview}
              </p>
            </section>
          )}

          {Array.isArray(course.externalResources) &&
            course.externalResources.length > 0 && (
              <section aria-labelledby="resources-heading" className="mt-8">
                <h2
                  id="resources-heading"
                  className="text-[16px] font-semibold tracking-[-0.01em] text-text-primary"
                >
                  External resources
                </h2>
                <ul className="mt-3 space-y-2">
                  {course.externalResources.map((resource, index) => {
                    const safeUrl = getSafeExternalUrl(resource?.url);
                    return (
                      <li key={`${resource?.url}-${index}`}>
                        {safeUrl ? (
                          <a
                            href={safeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-[14px] font-medium text-primary-strong hover:underline"
                          >
                            <ExternalLink size={14} aria-hidden="true" />
                            {resource?.title || safeUrl}
                          </a>
                        ) : (
                          <span className="text-[14px] text-text-muted">
                            {resource?.title || "Invalid link"}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}

          {course.createdBy && (
            <section
              aria-labelledby="instructor-heading"
              className="mt-8 border-t border-line pt-5"
            >
              <h2
                id="instructor-heading"
                className="text-[13px] font-medium text-text-muted"
              >
                Instructor
              </h2>

              <div className="mt-2 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sage text-[12.5px] font-semibold text-primary-strong">
                  {course.createdBy.fullname
                    ? course.createdBy.fullname
                        .split(" ")
                        .slice(0, 2)
                        .map((word) => word[0])
                        .join("")
                        .toUpperCase()
                    : <UserRound size={16} aria-hidden="true" />}
                </span>

                <div className="min-w-0">
                  <p className="truncate text-[14px] font-medium text-text-primary">
                    {course.createdBy.fullname}
                  </p>
                  {course.createdBy.email && (
                    <p className="truncate text-[12.5px] text-text-muted">
                      {course.createdBy.email}
                    </p>
                  )}
                </div>
              </div>
            </section>
          )}
        </div>

        <aside className="lg:sticky lg:top-[76px]">
          <div className="rounded-[14px] border border-line bg-surface p-4">
            <CourseThumbnail
              imageUrl={course.thumbnail || course.imageUrl}
              title={course.title}
              categoryName={categoryName}
              className="aspect-[16/10] w-full"
              rounded="rounded-[8px]"
              iconSize={34}
            />

            <div className="mt-4 flex items-baseline justify-between gap-4">
              <p className="text-[24px] font-semibold leading-none tracking-[-0.03em] text-text-primary">
                {isFree ? "Free" : `$${course.price}`}
              </p>

              <p className="text-[12.5px] text-text-muted">
                {course.duration ? `${course.duration} min of video` : "Self-paced"}
              </p>
            </div>

            <div className="mt-5">
              {enrollmentQuery.isLoading ? (
                <Button fullWidth disabled>
                  Checking enrollment...
                </Button>
              ) : isEnrolled || isCompleted ? (
                <Button
                  as={Link}
                  to={`/learning/${courseId}`}
                  fullWidth
                  variant={isCompleted ? "secondary" : "primary"}
                  iconRight={isCompleted ? undefined : Sparkles}
                >
                  {isCompleted ? "Review course" : "Continue learning"}
                </Button>
              ) : (
                <Button
                  fullWidth
                  loading={enrollMutation.isPending}
                  onClick={() => enrollMutation.mutate(courseId)}
                >
                  Enrol and start learning
                </Button>
              )}
            </div>

            {enrollMutation.isError && (
              <p className="mt-3 text-[13px] text-error" role="alert">
                {enrollMutation.error?.response?.data?.message ||
                  "Enrolment failed. Please try again."}
              </p>
            )}

            <Button
              as={Link}
              to={`/skills?tab=external&courseId=${encodeURIComponent(courseId)}`}
              fullWidth
              variant="secondary"
              iconLeft={Route}
              className="mt-2.5"
            >
              View roadmap
            </Button>

            <p className="mt-3 text-[12.5px] leading-5 text-text-muted">
              Includes all sections, lessons and quizzes in this course.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CourseDetailsPage;
