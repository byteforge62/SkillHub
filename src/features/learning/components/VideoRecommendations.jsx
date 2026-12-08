import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink, Play, RefreshCw, Video, X } from "lucide-react";

import { cn } from "@/lib/cn";
import { getRecommendedVideos } from "../api/learningApi";

const SKELETON_KEYS = ["one", "two", "three"];

const VideoRecommendations = ({
  courseTitle,
  sectionTitle,
  lessonTitle,
  tags = [],
  category,
  authorVideos = [],
  className,
}) => {
  const tagKey = Array.isArray(tags) ? tags.join(",") : String(tags || "");
  const [activeId, setActiveId] = useState(null);

  const hasAuthorVideos = Array.isArray(authorVideos) && authorVideos.length > 0;

  const query = useQuery({
    queryKey: ["learning-videos", courseTitle || "", sectionTitle || "", lessonTitle || "", tagKey],
    queryFn: () =>
      getRecommendedVideos({
        course: courseTitle,
        section: sectionTitle,
        topic: lessonTitle,
        tags: tagKey,
        category,
      }),
    enabled: Boolean(lessonTitle) && !hasAuthorVideos,
    staleTime: 24 * 60 * 60 * 1000,
    gcTime: 24 * 60 * 60 * 1000,
    retry: false,
  });

  const data = query.data?.data;
  const recommendedVideos = useMemo(
    () => (Array.isArray(data?.videos) ? data.videos.slice(0, 4) : []),
    [data],
  );

  const videos = hasAuthorVideos ? authorVideos.slice(0, 4) : recommendedVideos;

  const searchUrl =
    data?.searchUrl ||
    `https://www.youtube.com/results?search_query=${encodeURIComponent(
      [courseTitle, sectionTitle, lessonTitle, "tutorial"].filter(Boolean).join(" "),
    )}`;

  const activeVideo = videos.find((video) => video.videoId === activeId) || null;

  if (!lessonTitle) return null;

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
            Free tutorials picked automatically from the lesson title — no links
            to maintain.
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
                {activeVideo.channelTitle}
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
          {SKELETON_KEYS.map((key) => (
            <div
              key={key}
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
                        {video.channelTitle}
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
            {query.isError
              ? "Video suggestions are unavailable right now."
              : "No videos matched this lesson yet."}{" "}
            You can still find a walkthrough on YouTube.
          </p>

          <div className="flex items-center gap-2">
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
