import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ExternalLink,
  GraduationCap,
  Link2,
  RefreshCw,
  Route,
  Search,
  Sparkles,
} from "lucide-react";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";
import { getCourses } from "@/features/courses/api/courseApi";
import { cn } from "@/lib/cn";

import {
  getExternalRoadmaps,
  resolveExternalRoadmap,
  saveRoadmapProgress,
} from "../api/skillTreeApi";
import {
  starterPathKey,
  writeProgress,
} from "../roadmapProgressStorage";
import useRoadmapProgress from "../useRoadmapProgress";
import ExternalRoadmapFlow from "./ExternalRoadmapFlow";
import RoadmapPreviewGraph from "./RoadmapGraph";
import { ExternalRoadmapGlyph, RoadmapCornerArt } from "./SkillPathArt";

const PAGE_SIZE = 12;
const SOURCE_URL = "https://roadmap.sh";

const TYPE_FILTERS = [
  { value: "all", label: "All roadmaps" },
  { value: "role", label: "Roles" },
  { value: "skill", label: "Skills" },
  { value: "best-practice", label: "Best practices" },
];

const messageOf = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

const formatUpdated = (value) => {
  if (!value) return null;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    year: "numeric",
  }).format(date);
};

/** Dark card shell shared by the roadmap header and the starter path. */
const DarkPanel = ({ children, className }) => (
  <section
    className={cn(
      "relative overflow-hidden rounded-[14px] border border-line bg-forest-deep text-text-on-dark shadow-[var(--shadow-card)]",
      className,
    )}
  >
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <RoadmapCornerArt className="absolute -bottom-12 -right-10 h-44 w-44 text-white/10" />
    </div>
    <div className="relative p-5 sm:p-6">{children}</div>
  </section>
);

const GlassPill = ({ children }) => (
  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-text-on-dark backdrop-blur">
    {children}
  </span>
);

/** Starter path steps with marks saved in the browser and on the account. */
const StarterStepsBoard = ({ steps, storageKey, initialDone, canSync }) => {
  const [done, setDone] = useState(() => new Set(initialDone));

  const { mutate: pushProgress } = useMutation({
    mutationFn: (stepIds) => saveRoadmapProgress(storageKey, stepIds),
  });

  const save = (next) => {
    setDone(next);
    writeProgress(storageKey, next);
    if (canSync) pushProgress([...next]);
  };

  const toggle = (stepId) => {
    const next = new Set(done);
    if (next.has(stepId)) next.delete(stepId);
    else next.add(stepId);
    save(next);
  };

  const doneCount = steps.filter((step) =>
    done.has(step.url || `step-${step.order}`),
  ).length;

  return (
    <>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[12px] text-text-on-dark-secondary">
        <span>
          {doneCount} of {steps.length} steps done
        </span>
        {doneCount > 0 && (
          <button
            type="button"
            onClick={() => save(new Set())}
            className="font-medium text-primary-light hover:underline"
          >
            Reset progress
          </button>
        )}
      </div>

      <ol className="mt-2 space-y-2.5">
        {steps.map((step) => {
          const stepId = step.url || `step-${step.order}`;
          const isDone = done.has(stepId);

          return (
            <li
              key={stepId}
              className={cn(
                "flex items-start gap-3 rounded-[10px] border px-3 py-2.5 backdrop-blur transition-colors",
                isDone
                  ? "border-primary/50 bg-primary/15"
                  : "border-white/10 bg-white/5",
              )}
            >
              <button
                type="button"
                aria-pressed={isDone}
                aria-label={
                  isDone
                    ? `Mark ${step.title} as not done`
                    : `Mark ${step.title} as done`
                }
                title={isDone ? "Done. Click to clear." : "Mark as done"}
                onClick={() => toggle(stepId)}
                className={cn(
                  "mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-light",
                  isDone
                    ? "border-primary bg-primary text-on-primary"
                    : "border-white/25 bg-white/10 text-primary-light hover:border-primary-light",
                )}
              >
                {isDone ? (
                  <Check size={13} strokeWidth={2.6} aria-hidden="true" />
                ) : (
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-current"
                  />
                )}
              </button>
              <span className="min-w-0">
                <a
                  href={step.url}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(
                    "inline-flex items-start gap-1.5 text-[13.5px] font-medium leading-5 hover:text-primary-light",
                    isDone
                      ? "text-text-on-dark-secondary line-through decoration-primary-light/60"
                      : "text-white",
                  )}
                >
                  {step.title}
                  <ExternalLink
                    size={11}
                    aria-hidden="true"
                    className="mt-1 shrink-0"
                  />
                </a>
                {step.siteName && (
                  <span className="ml-2 align-middle text-[11px] text-text-on-dark-muted">
                    {step.siteName}
                  </span>
                )}
                {step.snippet && (
                  <span className="mt-1 block text-[12.5px] leading-5 text-text-on-dark-secondary">
                    {step.snippet}
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ol>
    </>
  );
};

/** Waits for the account marks before the starter path shows its steps. */
const StarterSteps = ({ steps, storageKey }) => {
  const { ready, signedIn, initialDone } = useRoadmapProgress(storageKey);

  if (!ready) {
    return (
      <p
        role="status"
        className="mt-4 text-[12px] text-text-on-dark-secondary"
      >
        Loading your saved progress…
      </p>
    );
  }

  return (
    <StarterStepsBoard
      key={`${storageKey}:${signedIn ? "account" : "guest"}`}
      steps={steps}
      storageKey={storageKey}
      initialDone={initialDone}
      canSync={signedIn}
    />
  );
};

const SkillHubLinks = ({ courses = [], resources = [] }) => {
  if (courses.length === 0 && resources.length === 0) return null;

  return (
    <div className="mt-4 grid gap-3 lg:grid-cols-2">
      {courses.length > 0 && (
        <Card>
          <h3 className="flex items-center gap-2 text-[14px] font-semibold tracking-[-0.02em]">
            <GraduationCap
              size={15}
              aria-hidden="true"
              className="text-primary-strong"
            />
            SkillHub courses on this path
          </h3>
          <ul className="mt-3 space-y-2">
            {courses.map((course) => (
              <li key={course._id}>
                <Link
                  to={course.url}
                  className="flex items-center justify-between gap-3 rounded-[10px] border border-line px-3 py-2.5 transition-colors hover:border-primary/40 hover:bg-mint-soft"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-medium text-text-primary">
                      {course.title}
                    </span>
                    <span className="mt-0.5 block text-[11.5px] text-text-muted">
                      {course.level}
                      {course.tags?.length ? ` · ${course.tags.join(", ")}` : ""}
                    </span>
                  </span>
                  <span aria-hidden="true" className="shrink-0 text-text-muted">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {resources.length > 0 && (
        <Card>
          <h3 className="flex items-center gap-2 text-[14px] font-semibold tracking-[-0.02em]">
            <Link2
              size={15}
              aria-hidden="true"
              className="text-primary-strong"
            />
            Shared resources on this path
          </h3>
          <ul className="mt-3 space-y-2">
            {resources.map((resource) => (
              <li key={resource._id}>
                <a
                  href={resource.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-3 rounded-[10px] border border-line px-3 py-2.5 transition-colors hover:border-primary/40 hover:bg-mint-soft"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-medium text-text-primary">
                      {resource.title}
                    </span>
                    <span className="mt-0.5 block text-[11.5px] text-text-muted">
                      {resource.type}
                      {resource.tags?.length ? ` · ${resource.tags.join(", ")}` : ""}
                    </span>
                  </span>
                  <ExternalLink
                    size={12}
                    aria-hidden="true"
                    className="shrink-0 text-text-muted"
                  />
                </a>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
};

/** Two-letter monogram from the roadmap title, for the card badge. */
const roadmapInitials = (title = "") => {
  const words = title
    .replace(/roadmap/gi, " ")
    .split(/[\s/-]+/)
    .filter(Boolean);
  if (words.length === 0) return "R";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
};

const RoadmapCard = ({ item, onOpen }) => {
  const cardRef = useRef(null);
  const [visible, setVisible] = useState(
    () => typeof IntersectionObserver === "undefined",
  );

  useEffect(() => {
    const el = cardRef.current;
    if (!el || visible || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);

  // The card shows the real roadmap graph as its background. The graph loads
  // only when the card comes near the screen and is cached after that.
  const previewQuery = useQuery({
    queryKey: ["roadmaps", "external", "preview", item.slug],
    queryFn: () => resolveExternalRoadmap({ slug: item.slug }),
    enabled: visible,
    staleTime: 30 * 60 * 1000,
    retry: false,
  });
  const graph = previewQuery.data?.data?.roadmap?.graph;

  return (
    <button
      ref={cardRef}
      type="button"
      onClick={() => onOpen(item.slug)}
      className="group relative flex flex-col overflow-hidden rounded-[12px] border border-line bg-forest-deep p-4 text-left text-text-on-dark shadow-[var(--shadow-card)] transition-colors hover:border-white/25"
    >
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {graph ? (
          <div className="absolute inset-0 opacity-70 saturate-[0.9] transition-opacity duration-300 group-hover:opacity-95">
            <RoadmapPreviewGraph graph={graph} />
          </div>
        ) : (
          <div className="absolute right-4 top-1/2 flex h-24 w-24 -translate-y-1/2 rotate-6 items-center justify-center rounded-[22px] border border-white/10 bg-white/[0.06] transition-colors duration-300 group-hover:border-primary/40 group-hover:bg-primary/15">
            <span className="font-display text-[40px] font-bold leading-none tracking-[-0.05em] text-white/25 transition-colors duration-300 group-hover:text-primary-light/45">
              {roadmapInitials(item.shortTitle || item.title)}
            </span>
            <ExternalRoadmapGlyph
              size={13}
              className="absolute right-2.5 top-2.5 text-primary-light/60"
            />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#08241c] via-[#08241c]/85 to-[#08241c]/45" />
      </div>

    <div className="relative flex items-start justify-between gap-2">
      <GlassPill>
        <ExternalRoadmapGlyph size={11} className="text-primary-light" />
        {item.typeLabel}
      </GlassPill>
      <ExternalLink
        size={13}
        aria-hidden="true"
        className="shrink-0 text-text-on-dark-muted transition-colors group-hover:text-primary-light"
      />
    </div>

    <h3 className="relative mt-3 font-display text-[15px] font-semibold leading-[1.3] tracking-[-0.015em] text-white transition-colors group-hover:text-primary-light">
      {item.shortTitle || item.title}
    </h3>

    <p className="relative mt-1.5 line-clamp-2 text-[12.5px] leading-5 text-text-on-dark-secondary">
      {item.description || `Roadmap for ${item.title}.`}
    </p>

      <span className="relative mt-3 inline-flex items-center gap-1.5 text-[12px] font-medium text-primary-light">
        View steps <span aria-hidden="true">→</span>
      </span>
    </button>
  );
};

export const ExternalRoadmapsPanel = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [topic, setTopic] = useState("");
  const [formError, setFormError] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [visible, setVisible] = useState(PAGE_SIZE);
  // A courseId in the URL (from a course page) opens that course's roadmap.
  const [active, setActive] = useState(() => {
    const courseId = searchParams.get("courseId");
    return courseId ? { courseId } : null;
  });

  const catalogueQuery = useQuery({
    queryKey: ["roadmaps", "external", "catalogue"],
    queryFn: getExternalRoadmaps,
    staleTime: 10 * 60 * 1000,
  });

  const coursesQuery = useQuery({
    queryKey: ["courses", "roadmap-picker"],
    queryFn: () => getCourses({ limit: 50, sort: "newest" }),
    staleTime: 5 * 60 * 1000,
  });

  const resolveQuery = useQuery({
    queryKey: ["roadmaps", "external", "resolve", active],
    queryFn: () => resolveExternalRoadmap(active),
    enabled: Boolean(active),
    retry: false,
  });

  const catalogue = useMemo(
    () => catalogueQuery.data?.data?.roadmaps ?? [],
    [catalogueQuery.data],
  );
  const courses = coursesQuery.data?.data?.courses ?? [];

  const filtered = useMemo(
    () =>
      catalogue.filter(
        (entry) => typeFilter === "all" || entry.type === typeFilter,
      ),
    [catalogue, typeFilter],
  );

  const syncCourseParam = (next) => {
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        if (next?.courseId) {
          params.set("courseId", next.courseId);
        } else {
          params.delete("courseId");
        }
        return params;
      },
      { replace: true },
    );
  };

  const openRoadmap = (next) => {
    setActive(next);
    syncCourseParam(next);
  };

  const clearFormError = () => setFormError("");

  const handleTopicSubmit = (event) => {
    event.preventDefault();
    const value = topic.trim();

    if (!value) {
      setFormError("Type a topic, for example React or Docker.");
      return;
    }

    setFormError("");
    openRoadmap({ q: value });
  };

  const handleCoursePick = (event) => {
    const value = event.target.value;
    if (!value) return;

    setFormError("");
    setTopic("");
    openRoadmap({ courseId: value });
  };

  const openSlug = (slug) => {
    setFormError("");
    openRoadmap({ slug });
  };

  const backToBrowse = () => {
    setActive(null);
    syncCourseParam(null);
  };

  const result = resolveQuery.data?.data;
  const roadmap = result?.roadmap ?? null;

  // The picker must show the picked course even when it is not in the first
  // page of courses loaded for the list.
  const activeCourseId = active?.courseId ? String(active.courseId) : "";
  const activeCourseOption =
    activeCourseId &&
    !courses.some((course) => String(course._id) === activeCourseId)
      ? {
          _id: activeCourseId,
          title: result?.course?.title || "Selected course",
        }
      : null;
  const pickerCourses = activeCourseOption
    ? [activeCourseOption, ...courses]
    : courses;
  const starterSteps = result?.starter?.steps ?? [];
  const starterKey = starterPathKey(result?.query);
  const hasSkillHub =
    (result?.courses?.length ?? 0) > 0 || (result?.resources?.length ?? 0) > 0;

  const moreRoadmaps = useMemo(() => {
    if (!roadmap) return [];

    const seen = new Set([roadmap.slug]);
    const list = [];

    [...(result?.matches ?? []).slice(1), ...(roadmap.related ?? [])].forEach(
      (item) => {
        if (!item?.slug || seen.has(item.slug)) return;
        seen.add(item.slug);
        list.push(item);
      },
    );

    return list.slice(0, 10);
  }, [result, roadmap]);

  return (
    <div>
      {/* Topic or course picker */}
      <Card className="mt-4">
        <form
          onSubmit={handleTopicSubmit}
          className="flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="min-w-0 flex-1">
            <label
              htmlFor="roadmap-topic"
              className="text-[12px] font-medium text-text-secondary"
            >
              Any topic
            </label>
            <div className="relative mt-1.5">
              <Search
                size={15}
                strokeWidth={1.9}
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted"
              />
              <input
                id="roadmap-topic"
                type="search"
                value={topic}
                onChange={(event) => {
                  setTopic(event.target.value);
                  clearFormError();
                }}
                placeholder="React, Docker, system design, cooking…"
                maxLength={100}
                className="h-10 w-full rounded-full border border-line bg-surface pl-9 pr-4 text-[13.5px] text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
              />
            </div>
          </div>

          <Button type="submit" iconLeft={Sparkles}>
            Find roadmap
          </Button>

          <span className="hidden pb-2.5 text-[12px] text-text-muted sm:inline">
            or
          </span>

          <div className="min-w-0 sm:w-64">
            <label
              htmlFor="roadmap-course"
              className="text-[12px] font-medium text-text-secondary"
            >
              Pick a course
            </label>
            <select
              id="roadmap-course"
              value={activeCourseId}
              onChange={handleCoursePick}
              disabled={coursesQuery.isLoading}
              className="mt-1.5 h-10 w-full rounded-[10px] border border-line bg-surface px-3 text-[13px] text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:bg-background-subtle"
            >
              <option value="">
                {coursesQuery.isLoading
                  ? "Loading courses…"
                  : "Choose a SkillHub course…"}
              </option>
              {pickerCourses.map((course) => (
                <option key={course._id} value={String(course._id)}>
                  {course.title}
                </option>
              ))}
            </select>
          </div>
        </form>

        {formError && (
          <p role="alert" className="mt-2 text-[13px] text-error">
            {formError}
          </p>
        )}

        <p className="mt-2.5 text-[12px] leading-5 text-text-muted">
          Roadmaps come from roadmap.sh. SkillHub adds matching courses and
          shared resources. When roadmap.sh has no roadmap for a topic, you get
          a starter path built from an open web search.
        </p>
      </Card>

      {active ? (
        <div className="mt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={backToBrowse}
              className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-text-muted transition-colors hover:text-primary-strong"
            >
              <ArrowLeft size={13} aria-hidden="true" />
              All external roadmaps
            </button>
            {active.q && (
              <span className="text-[12px] text-text-muted">
                Result for “{active.q}”
              </span>
            )}
          </div>

          {resolveQuery.isLoading && (
            <div className="mt-3 space-y-3" role="status">
              <Skeleton className="h-[176px] rounded-[14px]" />
              <Skeleton className="h-[320px] rounded-[12px]" />
              <span className="sr-only">Finding the roadmap…</span>
            </div>
          )}

          {resolveQuery.isError && (
            <EmptyState
              className="mt-3"
              tone="error"
              icon={RefreshCw}
              title="The roadmap couldn't be loaded"
              description={messageOf(
                resolveQuery.error,
                "The roadmap service did not answer. Try again in a moment.",
              )}
              action={
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="secondary"
                    onClick={() => resolveQuery.refetch()}
                  >
                    Try again
                  </Button>
                  <Button variant="ghost" onClick={backToBrowse}>
                    Back to all roadmaps
                  </Button>
                </div>
              }
            />
          )}

          {!resolveQuery.isLoading && !resolveQuery.isError && roadmap && (
            <>
              <DarkPanel className="mt-3">
                <div className="flex flex-wrap items-center gap-2">
                  <GlassPill>
                    <ExternalRoadmapGlyph
                      size={11}
                      className="text-primary-light"
                    />
                    From roadmap.sh
                  </GlassPill>
                  <GlassPill>{roadmap.typeLabel}</GlassPill>
                </div>

                <h2 className="mt-3 font-display text-[24px] font-bold leading-[1.15] tracking-[-0.03em] text-white sm:text-[28px]">
                  {roadmap.title}
                </h2>

                <p className="mt-2 max-w-2xl text-[13.5px] leading-[1.6] text-text-on-dark-secondary">
                  {roadmap.description}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-text-on-dark-muted">
                  <span className="inline-flex items-center gap-1.5 text-text-on-dark-secondary">
                    <Route
                      size={13}
                      aria-hidden="true"
                      className="text-primary-light"
                    />
                    {roadmap.stepCount} steps
                  </span>
                  <span>{roadmap.topics.length} topics</span>
                  {formatUpdated(roadmap.updatedAt) && (
                    <span>Updated {formatUpdated(roadmap.updatedAt)}</span>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    as="a"
                    href={roadmap.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    size="sm"
                    iconRight={ExternalLink}
                  >
                    Open on roadmap.sh
                  </Button>
                  <Button
                    variant="onDark"
                    size="sm"
                    onClick={backToBrowse}
                  >
                    Try another topic
                  </Button>
                </div>
              </DarkPanel>

              {result.kind === "course" && result.course && (
                <p className="mt-3 text-[12.5px] text-text-muted">
                  Picked for your course{" "}
                  <Link
                    to={result.course.url}
                    className="font-medium text-primary-strong hover:underline"
                  >
                    {result.course.title}
                  </Link>
                  .
                </p>
              )}

              <ExternalRoadmapFlow key={roadmap.slug} roadmap={roadmap} />

              {moreRoadmaps.length > 0 && (
                <div className="mt-4">
                  <h3 className="text-[13px] font-semibold text-text-primary">
                    More roadmaps on roadmap.sh
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {moreRoadmaps.map((item) => (
                      <button
                        key={item.slug}
                        type="button"
                        onClick={() => openSlug(item.slug)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-[12px] font-medium text-text-secondary transition-colors hover:border-border-strong hover:bg-mint-soft"
                      >
                        {item.title}
                        <span aria-hidden="true" className="text-text-muted">
                          →
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <SkillHubLinks
                courses={result.courses}
                resources={result.resources}
              />
            </>
          )}

          {!resolveQuery.isLoading &&
            !resolveQuery.isError &&
            result &&
            !roadmap &&
            (starterSteps.length > 0 || hasSkillHub) && (
              <>
                <DarkPanel className="mt-3">
                  <GlassPill>
                    <ExternalRoadmapGlyph
                      size={11}
                      className="text-primary-light"
                    />
                    Starter path
                  </GlassPill>

                  <h2 className="mt-3 font-display text-[22px] font-bold leading-[1.2] tracking-[-0.025em] text-white sm:text-[26px]">
                    No roadmap.sh roadmap for “{result.query}” yet
                  </h2>

                  <p className="mt-2 max-w-2xl text-[13px] leading-[1.6] text-text-on-dark-secondary">
                    roadmap.sh has no roadmap that matches this topic. This
                    starter path uses an open web search
                    {hasSkillHub ? " and SkillHub content below" : ""}. Try a
                    related roadmap or add a SkillHub course on the topic.
                  </p>

                  {starterSteps.length > 0 && (
                    <StarterSteps
                      key={starterKey}
                      steps={starterSteps}
                      storageKey={starterKey}
                    />
                  )}

                  {starterSteps.length > 0 && (
                    <p className="mt-3 text-[11.5px] leading-5 text-text-on-dark-muted">
                      Click the circle on a step to mark it done. Your progress
                      is saved in this browser and on your account, so it
                      follows you to other devices.
                    </p>
                  )}
                </DarkPanel>

                <SkillHubLinks
                  courses={result.courses}
                  resources={result.resources}
                />
              </>
            )}

          {!resolveQuery.isLoading &&
            !resolveQuery.isError &&
            result &&
            !roadmap &&
            starterSteps.length === 0 &&
            !hasSkillHub && (
              <EmptyState
                className="mt-3"
                icon={Route}
                title="No roadmap found for this topic yet"
                description="roadmap.sh has no matching roadmap and the web search found no reading for it. Try a broader topic, for example React, Docker, Python or System design."
                action={
                  <Button variant="secondary" onClick={backToBrowse}>
                    Browse all roadmaps
                  </Button>
                }
              />
            )}
        </div>
      ) : (
        <div className="mt-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="section-title flex items-center gap-1.5">
                <ExternalRoadmapGlyph
                  size={15}
                  className="text-primary"
                />
                Browse roadmaps from roadmap.sh
              </h2>
              <p className="mt-1 text-[12.5px] leading-5 text-text-muted">
                Official roadmaps, each shown as a flow chart. Pick one to see
                its topics, mark your progress, and find SkillHub content on the
                same path.
              </p>
            </div>
            <a
              href={SOURCE_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-primary-strong hover:underline"
            >
              roadmap.sh
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          </div>

          <div
            className="mt-3 flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Filter external roadmaps by type"
          >
            {TYPE_FILTERS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={typeFilter === option.value}
                onClick={() => {
                  setTypeFilter(option.value);
                  setVisible(PAGE_SIZE);
                }}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors",
                  typeFilter === option.value
                    ? "border-primary bg-primary-soft text-primary-strong"
                    : "border-line bg-surface text-text-secondary hover:border-border-strong hover:bg-mint-soft",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>

          {catalogueQuery.isLoading && (
            <div
              className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
              role="status"
            >
              {[0, 1, 2, 3, 4, 5].map((item) => (
                <Skeleton key={item} className="h-[148px] rounded-[12px]" />
              ))}
              <span className="sr-only">Loading external roadmaps…</span>
            </div>
          )}

          {catalogueQuery.isError && (
            <EmptyState
              className="mt-3"
              tone="error"
              icon={RefreshCw}
              title="External roadmaps couldn't be loaded"
              description={messageOf(
                catalogueQuery.error,
                "roadmap.sh did not answer. Try again in a moment.",
              )}
              action={
                <Button
                  variant="secondary"
                  onClick={() => catalogueQuery.refetch()}
                >
                  Try again
                </Button>
              }
            />
          )}

          {!catalogueQuery.isLoading &&
            !catalogueQuery.isError &&
            filtered.length === 0 && (
              <EmptyState
                className="mt-3"
                icon={Route}
                title="No roadmaps in this group"
                description="Pick another group to see the other roadmaps from roadmap.sh."
                action={
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setTypeFilter("all");
                      setVisible(PAGE_SIZE);
                    }}
                  >
                    Show all roadmaps
                  </Button>
                }
              />
            )}

          {!catalogueQuery.isLoading &&
            !catalogueQuery.isError &&
            filtered.length > 0 && (
              <>
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {filtered.slice(0, visible).map((item) => (
                    <RoadmapCard
                      key={item.slug}
                      item={item}
                      onOpen={openSlug}
                    />
                  ))}
                </div>

                {visible < filtered.length && (
                  <div className="mt-4 flex justify-center">
                    <Button
                      variant="secondary"
                      size="sm"
                      iconLeft={ChevronDown}
                      onClick={() => setVisible((current) => current + PAGE_SIZE)}
                    >
                      Show more roadmaps ({filtered.length - visible} left)
                    </Button>
                  </div>
                )}
              </>
            )}
        </div>
      )}
    </div>
  );
};

export default ExternalRoadmapsPanel;
