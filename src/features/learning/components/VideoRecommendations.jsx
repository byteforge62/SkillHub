import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Clock3, ExternalLink, Play, RefreshCw, SlidersHorizontal, Video, X } from "lucide-react";

import { cn } from "@/lib/cn";
import { getRecommendedVideos } from "../api/learningApi";
import { youtubeSearchUrl } from "../utils/youtubeSearchUrl";

const MAX_CARDS = 4;
const SKELETON_COUNT = 3;

const FILTER_GROUPS = [
  {
    key: "duration",
    label: "Length",
    Icon: Clock3,
    options: [
      { id: "any", label: "Any length", short: "Any" },
      { id: "short", label: "Under 4 min", short: "< 4m" },
      { id: "medium", label: "4–20 min", short: "4–20m" },
      { id: "long", label: "20+ min", short: "20m+" },
    ],
  },
  {
    key: "quality",
    label: "Quality",
    Icon: SlidersHorizontal,
    options: [
      { id: "any", label: "Any quality", short: "Any" },
      { id: "hd", label: "HD", short: "HD" },
      { id: "popular", label: "Popular", short: "Popular" },
    ],
  },
];

const formatDuration = (seconds) => {
  if (!Number.isFinite(seconds) || seconds <= 0) return null;

  const totalMinutes = Math.round(seconds / 60);
  if (totalMinutes < 60) return `${Math.max(1, totalMinutes)} min`;

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return minutes === 0 ? `${hours} h` : `${hours} h ${minutes} min`;
};

const formatViews = (views) => {
  if (!Number.isFinite(views) || views <= 0) return null;
  if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(1)}M views`;
  if (views >= 1_000) return `${Math.round(views / 1_000)}K views`;
  return `${views} views`;
};

const FilterChip = ({ active, onClick, label, shortLabel }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    aria-label={label}
    className={cn(
      "inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2 py-1 text-[11px] font-medium transition-colors sm:px-2.5",
      active
        ? "border-primary bg-primary/10 text-primary-strong"
        : "border-line bg-surface text-text-secondary hover:border-border-strong hover:text-text-primary",
    )}
  >
    <span className="sm:hidden">{shortLabel || label}</span>
    <span className="hidden sm:inline">{label}</span>
  </button>
);

const VideoRecommendations = ({
  courseTitle,
  sectionTitle,
  lessonTitle,
  category,
  authorVideos = [],
  className,
}) => {
  const [activeId, setActiveId] = useState(null);
  const [filters, setFilters] = useState({ duration: "any", quality: "any" });

  const hasAuthorVideos = Array.isArray(authorVideos) && authorVideos.length > 0;
  const filtersActive = filters.duration !== "any" || filters.quality !== "any";

  const query = useQuery({
    queryKey: [
      "learning-videos",
      courseTitle || "",
      sectionTitle || "",
      lessonTitle || "",
      filters.duration,
      filters.quality,
    ],
    queryFn: () =>
      getRecommendedVideos({
        course: courseTitle,
        section: sectionTitle,
        topic: lessonTitle,
        category,
        ...filters,
      }),
    enabled: Boolean(lessonTitle) && !hasAuthorVideos,
    staleTime: 24 * 60 * 60 * 1000,
    gcTime: 24 * 60 * 60 * 1000,
    retry: false,
  });

  const data = query.data?.data;
  const videos = (hasAuthorVideos ? authorVideos : data?.videos || []).slice(0, MAX_CARDS);

  // Built locally so the link always carries the active filters, even when the
  // API response predates them.
  const searchUrl = youtubeSearchUrl(
    data?.query ||
      [courseTitle, sectionTitle, lessonTitle, "tutorial"].filter(Boolean).join(" "),
    filters,
  );

  const activeVideo = videos.find((video) => video.videoId === activeId) || null;

  if (!lessonTitle) return null;

  const emptyMessage = query.isError
    ? "Video suggestions are unavailable right now."
    : filtersActive
      ? "No videos matched these length and quality filters."
      : "No videos matched this lesson yet.";

  return (
    <section
      className={cn(
        "rounded-[14px] border border-line bg-paper/70 p-4 sm:p-5",
        className,
      )}
      aria-labelledby="recommended-videos-heading"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-primary-strong">
            <Video size={12} aria-hidden="true" />
            Matched to this lesson
          </p>
          <h3
            id="recommended-videos-heading"
            className="mt-1 text-[15px] font-semibold tracking-[-0.02em] text-text-primary"
          >
            Recommended video walkthroughs
          </h3>
          <p className="mt-1 text-[12px] leading-5 text-text-muted">
            {hasAuthorVideos
              ? "Hand-picked by the course author for this lesson."
              : "Relevant tutorials matched to this lesson title, ranked by keyword overlap."}
          </p>
        </div>

        <a
          href={searchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 text-[12px] font-medium text-primary-strong hover:underline"
        >
          Search on YouTube
          <ExternalLink size={11} aria-hidden="true" />
        </a>
      </div>

      {!hasAuthorVideos && (
        <div className="mt-3 space-y-1.5 rounded-[10px] border border-line/70 bg-surface/60 p-2 sm:space-y-2 sm:p-2.5">
          {FILTER_GROUPS.map(({ key, label, Icon, options }) => (
            <div key={key} className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-text-muted">
                <Icon size={11} aria-hidden="true" />
                {label}
              </span>

              {options.map((option) => (
                <FilterChip
                  key={option.id}
                  active={filters[key] === option.id}
                  onClick={() =>
                    setFilters((current) => ({ ...current, [key]: option.id }))
                  }
                  label={option.label}
                  shortLabel={option.short}
                />
              ))}
            </div>
          ))}
        </div>
      )}

      {activeVideo && (
        <div className="mt-4 overflow-hidden rounded-[12px] border border-line bg-surface">
          <div className="aspect-video w-full bg-black">
            <iframe
              src={`${activeVideo.embedUrl}?rel=0`}
              title={activeVideo.title}
              className="h-full w-full"
              loading="lazy"
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
            />
          </div>

          <div className="flex items-start justify-between gap-3 px-3 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-[12.5px] font-medium text-text-primary">
                {activeVideo.title}
              </p>
              <p className="truncate text-[11px] text-text-muted">
                {[activeVideo.channelTitle, formatDuration(activeVideo.durationSeconds)]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setActiveId(null)}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-line px-2.5 py-1 text-[11px] font-medium text-text-secondary hover:bg-sage hover:text-primary-strong"
            >
              <X size={11} aria-hidden="true" />
              Close
            </button>
          </div>
        </div>
      )}

      {query.isLoading && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: SKELETON_COUNT }, (_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-[12px] border border-line bg-surface"
            >
              <div className="skeleton aspect-video w-full" />
              <div className="space-y-2 p-3">
                <div className="skeleton h-3 w-4/5 rounded-full" />
                <div className="skeleton h-2.5 w-1/2 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!query.isLoading && videos.length > 0 && (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((video) => {
            const isActive = video.videoId === activeId;
            const durationLabel = formatDuration(video.durationSeconds);
            const viewsLabel = formatViews(video.viewCount);

            return (
              <li key={video.videoId}>
                <button
                  type="button"
                  onClick={() =>
                    setActiveId(isActive ? null : video.videoId)
                  }
                  className={cn(
                    "group flex w-full flex-col overflow-hidden rounded-[12px] border bg-surface text-left transition-all",
                    isActive
                      ? "border-primary shadow-[var(--shadow-hover)]"
                      : "border-line hover:border-border-strong hover:shadow-[var(--shadow-md)]",
                  )}
                >
                  <span className="relative block aspect-video w-full overflow-hidden bg-sage">
                    <img
                      src={video.thumbnailUrl}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    {durationLabel && (
                      <span className="absolute bottom-1.5 right-1.5 rounded bg-black/80 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                        {durationLabel}
                      </span>
                    )}
                    <span className="absolute inset-0 flex items-center justify-center bg-forest/20 opacity-0 transition-opacity group-hover:opacity-100">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface text-primary-strong shadow-[var(--shadow-md)]">
                        <Play size={13} aria-hidden="true" />
                      </span>
                    </span>
                  </span>

                  <span className="flex flex-1 flex-col gap-1 p-3">
                    <span className="line-clamp-2 text-[12.5px] font-semibold leading-5 text-text-primary">
                      {video.title}
                    </span>
                    <span className="mt-auto flex items-center justify-between gap-2 pt-1">
                      <span className="truncate text-[11px] text-text-muted">
                        {[video.channelTitle, viewsLabel].filter(Boolean).join(" · ")}
                      </span>
                      <span className="shrink-0 text-[11px] font-medium text-primary-strong">
                        {isActive ? "Playing" : "Watch inline"}
                      </span>
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {!query.isLoading && videos.length === 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-dashed border-line bg-surface px-4 py-3">
          <p className="text-[12.5px] leading-5 text-text-muted">
            {emptyMessage} You can still find a walkthrough on YouTube.
          </p>

          <div className="flex items-center gap-2">
            {filtersActive && (
              <button
                type="button"
                onClick={() => setFilters({ duration: "any", quality: "any" })}
                className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-[11.5px] font-medium text-text-secondary hover:bg-sage"
              >
                Clear filters
              </button>
            )}

            {query.isError && (
              <button
                type="button"
                onClick={() => query.refetch()}
                className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-[11.5px] font-medium text-text-secondary hover:bg-sage"
              >
                <RefreshCw size={11} aria-hidden="true" />
                Retry
              </button>
            )}

            <a
              href={searchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-[11.5px] font-semibold text-on-primary hover:bg-primary-hover"
            >
              Search tutorials on YouTube
              <ExternalLink size={11} aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </section>
  );
};

export default VideoRecommendations;
