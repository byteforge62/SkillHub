import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Clock,
  ExternalLink,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from "lucide-react";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import CourseThumbnail from "@/components/ui/CourseThumbnail";
import EmptyState from "@/components/ui/EmptyState";
import PageBanner, { GlassPill } from "@/components/ui/PageBanner";
import Skeleton from "@/components/ui/Skeleton";
import Tabs from "@/components/ui/Tabs";
import VoiceSearchButton from "@/components/ui/VoiceSearchButton";
import { getSafeExternalUrl } from "@/features/learning/components/lessonBlockUtils";
import useCourses from "@/features/courses/hooks/useCourses";
import useVoiceSearch from "@/hooks/useVoiceSearch";

import { searchContent } from "../api/searchApi";

const TYPES = [
  { value: "all", label: "Everything" },
  { value: "course", label: "Courses" },
  { value: "resource", label: "Resources" },
];

const MIN_QUERY_LENGTH = 2;
const DEBOUNCE_MS = 350;
const RECENT_KEY = "skillhub:recent-searches";
const MAX_RECENT = 5;

const SUGGESTIONS = [
  "Beginner courses",
  "JavaScript",
  "Design",
  "Data and analytics",
];

const readRecent = () => {
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((item) => typeof item === "string").slice(0, MAX_RECENT)
      : [];
  } catch {
    return [];
  }
};

const metaLine = (result) =>
  [
    result.category,
    result.meta?.level,
    result.meta?.type,
    result.meta?.pricing,
    result.meta?.durationMinutes
      ? `${result.meta.durationMinutes} min`
      : result.meta?.estimatedMinutes
        ? `${result.meta.estimatedMinutes} min`
        : null,
  ]
    .filter(Boolean)
    .join(" · ");

export const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = (searchParams.get("q") || "").trim();

  const [term, setTerm] = useState(initialQuery);
  const [query, setQuery] = useState(
    initialQuery.length >= MIN_QUERY_LENGTH ? initialQuery : "",
  );
  const [type, setType] = useState("all");
  const [recent, setRecent] = useState(readRecent);

  const coursesQuery = useCourses({ page: 1, limit: 6 });
  const popularCourses = useMemo(
    () => coursesQuery.data?.data?.courses ?? [],
    [coursesQuery.data],
  );

  const rememberSearch = useCallback((value) => {
    setRecent((current) => {
      const updated = [
        value,
        ...current.filter(
          (item) => item.toLowerCase() !== value.toLowerCase(),
        ),
      ].slice(0, MAX_RECENT);

      try {
        window.localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
      } catch {
        // Private mode can block storage; recent searches still work in memory.
      }

      return updated;
    });
  }, []);

  /**
   * Sets the active query, mirrors it into the URL (?q=...) so the search can
   * be shared or reloaded, and optionally updates the input and recent list.
   */
  const applyQuery = useCallback(
    (raw, { syncTerm = false, remember = false } = {}) => {
      const next = String(raw || "").trim().replace(/\s+/g, " ");

      if (syncTerm) setTerm(next);
      setQuery(next.length >= MIN_QUERY_LENGTH ? next : "");

      setSearchParams(
        (previous) => {
          const params = new URLSearchParams(previous);
          if (next.length >= MIN_QUERY_LENGTH) params.set("q", next);
          else params.delete("q");
          return params;
        },
        { replace: true },
      );

      if (remember && next.length >= MIN_QUERY_LENGTH) rememberSearch(next);
    },
    [rememberSearch, setSearchParams],
  );

  // Live search: results follow what is typed, with a short debounce so every
  // keypress does not fire a request.
  useEffect(() => {
    const next = term.trim();
    const delay = next.length < MIN_QUERY_LENGTH ? 0 : DEBOUNCE_MS;
    const timer = window.setTimeout(() => applyQuery(next), delay);

    return () => window.clearTimeout(timer);
  }, [term, applyQuery]);

  const voice = useVoiceSearch({
    onResult: (transcript) => {
      applyQuery(transcript, { syncTerm: true, remember: true });
    },
  });

  const { data, isFetching, isError, error, refetch } = useQuery({
    queryKey: ["search", query, type],
    queryFn: () => searchContent({ q: query, type, limit: 20 }),
    enabled: query.length >= MIN_QUERY_LENGTH,
  });

  const results = data?.data?.results || [];
  const hasQuery = query.length >= MIN_QUERY_LENGTH;
  const isFirstLoad = isFetching && !data;

  const handleSubmit = (event) => {
    event.preventDefault();

    const next = term.trim();

    if (next.length < MIN_QUERY_LENGTH) return;

    if (next === query) {
      rememberSearch(next);
      refetch();
      return;
    }

    applyQuery(next, { syncTerm: true, remember: true });
  };

  const clearSearch = () => {
    setTerm("");
    applyQuery("", { syncTerm: true });
  };

  const clearRecent = () => {
    setRecent([]);
    try {
      window.localStorage.removeItem(RECENT_KEY);
    } catch {
      // Ignore storage errors.
    }
  };

  const showPopular = !hasQuery && !isError;

  return (
    <div className="pb-4">
      {/* Header — forest banner with the search box */}
      <PageBanner
        art={
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-primary/20 blur-2xl"
          />
        }
      >

        <div className="relative">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="min-w-0 max-w-2xl">
              <nav
                aria-label="Breadcrumb"
                className="flex items-center gap-1.5 text-[12px] text-text-on-dark-muted"
              >
                <Link
                  to="/dashboard"
                  className="transition-colors hover:text-white"
                >
                  Dashboard
                </Link>
                <span aria-hidden="true">/</span>
                <span className="font-medium text-text-on-dark-secondary">Search</span>
              </nav>

              <h1 className="mt-1.5 font-display text-[26px] font-bold leading-[1.15] tracking-[-0.03em] text-white sm:text-[30px]">
                Search the library
              </h1>

              <p className="mt-1.5 max-w-xl text-[13.5px] leading-[1.6] text-text-on-dark-secondary">
                Find courses and resources by title, tag or description. Results
                are matched by meaning and by the exact words you use.
              </p>
            </div>

            <GlassPill className="w-fit shrink-0 md:mt-1">
              <Sparkles size={12} aria-hidden="true" className="text-primary-light" />
              Meaning + keywords
            </GlassPill>
          </div>

          <form
            onSubmit={handleSubmit}
            className="relative mt-4 flex flex-col gap-2.5 sm:flex-row"
            role="search"
          >
            <div className="relative flex-1">
              <Search
                size={16}
                strokeWidth={2}
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-on-dark-muted"
              />
              <label className="sr-only" htmlFor="semantic-search">
                Search courses and resources
              </label>
              <input
                id="semantic-search"
                type="search"
                value={term}
                autoFocus
                onChange={(event) => {
                  setTerm(event.target.value);
                  voice.clearError();
                }}
                placeholder={
                  voice.listening
                    ? "Listening… say a course title or topic"
                    : "Search by title, tag or description"
                }
                maxLength={200}
                aria-describedby="search-hint"
                className="h-11 w-full rounded-[10px] border border-white/15 bg-white/10 pl-9 pr-20 text-[14px] text-white placeholder:text-text-on-dark-muted backdrop-blur focus:border-primary-light focus:outline-none focus:ring-2 focus:ring-primary-light/25"
              />

              <div className="absolute right-1.5 top-1/2 flex -translate-y-1/2 items-center gap-0.5">
                <VoiceSearchButton
                  listening={voice.listening}
                  supported={voice.supported}
                  onClick={voice.toggle}
                  className="text-text-on-dark-secondary hover:bg-white/15 hover:text-white"
                />
                {term && (
                  <button
                    type="button"
                    onClick={clearSearch}
                    aria-label="Clear search"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-text-on-dark-secondary transition-colors hover:bg-white/15 hover:text-white"
                  >
                    <X size={14} aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            <Button
              type="submit"
              loading={isFetching && Boolean(query)}
              disabled={term.trim().length < MIN_QUERY_LENGTH}
              className="sm:h-11"
            >
              Search
            </Button>
          </form>

          <div className="mt-2 min-h-5">
            {voice.listening ? (
              <p
                role="status"
                className="inline-flex items-center gap-2 text-[12.5px] font-medium text-primary-light"
              >
                <span
                  aria-hidden="true"
                  className="h-2 w-2 animate-pulse rounded-full bg-primary-light"
                />
                Listening… speak now. The course name or topic will fill the
                box.
              </p>
            ) : voice.error ? (
              <p role="alert" className="text-[12.5px] text-[#fca5a5]">
                {voice.error}
              </p>
            ) : (
              <p id="search-hint" className="text-[12.5px] text-text-on-dark-muted">
                Results update as you type. Use the microphone to search by
                voice.
              </p>
            )}
          </div>
        </div>
      </PageBanner>

      {/* Type tabs and status */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
        <Tabs
          items={TYPES}
          value={type}
          onChange={setType}
          size="sm"
          ariaLabel="Filter search results"
        />

        {hasQuery && !isFirstLoad && !isError && (
          <p
            className="text-[12.5px] text-text-muted"
            role="status"
            aria-live="polite"
          >
            <span className="font-medium text-text-primary">
              {results.length}
            </span>{" "}
            {results.length === 1 ? "match" : "matches"} for “{query}”
          </p>
        )}
      </div>

      <div className="mt-5">
        {/* Empty state: suggestions, recent searches and popular courses */}
        {showPopular && (
          <div className="space-y-7">
            <div className="grid gap-6 lg:grid-cols-2">
              <section aria-labelledby="suggestions-heading">
                <h2
                  id="suggestions-heading"
                  className="section-title flex items-center gap-1.5"
                >
                  <Sparkles
                    size={14}
                    aria-hidden="true"
                    className="text-primary"
                  />
                  Try a search
                </h2>

                <div className="mt-3 flex flex-wrap gap-2">
                  {SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() =>
                        applyQuery(suggestion, {
                          syncTerm: true,
                          remember: true,
                        })
                      }
                      className="rounded-full border border-line bg-surface px-3 py-1.5 text-[12.5px] font-medium text-text-secondary transition-colors hover:border-border-strong hover:bg-mint-soft hover:text-primary-strong"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>

                <p className="mt-3 text-[12.5px] leading-6 text-text-muted">
                  A question works better than one word: “how to center a div
                  in flexbox” finds more than “css”.
                </p>
              </section>

              {recent.length > 0 && (
                <section aria-labelledby="recent-heading">
                  <div className="flex items-center justify-between gap-3">
                    <h2
                      id="recent-heading"
                      className="section-title flex items-center gap-1.5"
                    >
                      <Clock
                        size={14}
                        aria-hidden="true"
                        className="text-primary"
                      />
                      Recent searches
                    </h2>
                    <button
                      type="button"
                      onClick={clearRecent}
                      className="text-[12px] font-medium text-primary-strong hover:underline"
                    >
                      Clear
                    </button>
                  </div>

                  <ul className="mt-3 space-y-1">
                    {recent.map((item) => (
                      <li key={item}>
                        <button
                          type="button"
                          onClick={() =>
                            applyQuery(item, { syncTerm: true })
                          }
                          className="group flex w-full items-center justify-between gap-3 rounded-[10px] px-2.5 py-2 text-left transition-colors hover:bg-sage/60"
                        >
                          <span className="inline-flex min-w-0 items-center gap-2 text-[13px] text-text-secondary group-hover:text-primary-strong">
                            <Clock
                              size={13}
                              aria-hidden="true"
                              className="shrink-0 text-text-muted"
                            />
                            <span className="truncate">{item}</span>
                          </span>
                          <ArrowUpRight
                            size={13}
                            aria-hidden="true"
                            className="shrink-0 text-text-muted group-hover:text-primary-strong"
                          />
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            <section aria-labelledby="popular-heading">
              <div className="mb-3 flex items-baseline justify-between gap-3">
                <h2 id="popular-heading" className="section-title">
                  Popular courses
                </h2>
                <Link
                  to="/courses"
                  className="inline-flex items-center gap-1 text-[13px] font-medium text-primary-strong hover:underline"
                >
                  All courses
                  <ArrowUpRight size={12} aria-hidden="true" />
                </Link>
              </div>

              {coursesQuery.isLoading ? (
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {[0, 1, 2].map((item) => (
                    <Skeleton key={item} className="h-24 rounded-[12px]" />
                  ))}
                </div>
              ) : popularCourses.length > 0 ? (
                <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {popularCourses.map((course) => (
                    <li key={course._id} className="min-w-0">
                      <Link
                        to={`/courses/${course._id}`}
                        className="group flex h-full items-center gap-3 rounded-[12px] border border-line bg-surface p-3 transition-[border-color,background-color,box-shadow] duration-150 hover:border-border-strong hover:bg-mint-soft hover:shadow-[var(--shadow-card)]"
                      >
                        <CourseThumbnail
                          imageUrl={course.thumbnail || course.imageUrl}
                          title={course.title}
                          categoryName={
                            typeof course.category === "object"
                              ? course.category?.name
                              : course.category
                          }
                          className="h-16 w-24 shrink-0"
                          rounded="rounded-[8px]"
                          iconSize={20}
                        />

                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13.5px] font-semibold text-text-primary group-hover:text-primary-strong">
                            {course.title}
                          </span>
                          <span className="mt-0.5 block truncate text-[12px] text-text-muted">
                            {[
                              typeof course.category === "object"
                                ? course.category?.name
                                : course.category,
                              course.level,
                              course.lessonCount
                                ? `${course.lessonCount} lessons`
                                : null,
                            ]
                              .filter(Boolean)
                              .join(" · ") || "Course"}
                          </span>
                        </span>

                        <ArrowUpRight
                          size={14}
                          aria-hidden="true"
                          className="shrink-0 text-text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary-strong"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[13px] text-text-muted">
                  Published courses will appear here once they are available.
                </p>
              )}
            </section>
          </div>
        )}

        {hasQuery && isFirstLoad && (
          <div className="space-y-3" role="status">
            {[0, 1, 2].map((item) => (
              <Skeleton key={item} className="h-28 rounded-[12px]" />
            ))}
            <span className="sr-only">Searching…</span>
          </div>
        )}

        {hasQuery && isError && (
          <EmptyState
            tone="error"
            icon={RefreshCw}
            title="Search is unavailable"
            description={
              error?.response?.data?.message ||
              error?.message ||
              "The search service did not respond."
            }
            action={
              <Button variant="secondary" size="sm" onClick={() => refetch()}>
                Try again
              </Button>
            }
          />
        )}

        {hasQuery && !isFirstLoad && !isError && results.length === 0 && (
          <EmptyState
            icon={Search}
            title="No matches yet"
            description={`Nothing in the library matched "${query}". Try a broader phrase, share a course title, or switch to everything.`}
            action={
              <div className="flex flex-wrap items-center justify-center gap-2">
                <Button variant="secondary" size="sm" onClick={clearSearch}>
                  New search
                </Button>
                <Button as={Link} to="/courses" variant="secondary" size="sm">
                  Browse courses
                </Button>
              </div>
            }
          />
        )}

        {hasQuery && !isError && results.length > 0 && (
          <>
            {data?.data?.provider && (
              <p className="mb-2 text-right text-[12px] text-text-muted">
                {data.data.provider === "keyword"
                  ? "Matched by title, tags and description"
                  : "Ranked by meaning and keywords"}
              </p>
            )}

            <ul className="space-y-3">
              {results.map((result) => {
                const isCourse = result.kind === "course";
                const externalUrl = isCourse
                  ? null
                  : getSafeExternalUrl(result.url);
                const detail = metaLine(result);

                const body = (
                  <div className="flex items-start gap-4">
                    {isCourse ? (
                      <CourseThumbnail
                        imageUrl={result.thumbnail}
                        title={result.title}
                        categoryName={result.category}
                        className="hidden h-24 w-36 shrink-0 sm:block"
                        rounded="rounded-[10px]"
                        iconSize={22}
                      />
                    ) : (
                      <span className="hidden h-24 w-36 shrink-0 items-center justify-center rounded-[10px] bg-sage text-primary-strong sm:flex">
                        <ExternalLink
                          size={22}
                          strokeWidth={1.7}
                          aria-hidden="true"
                        />
                      </span>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant={isCourse ? "sage" : "outline"}
                          size="sm"
                          icon={isCourse ? BookOpen : ExternalLink}
                        >
                          {isCourse ? "Course" : "Resource"}
                        </Badge>

                        {typeof result.score === "number" && (
                          <span className="text-[11.5px] tabular-nums text-text-muted">
                            {Math.round(result.score * 100)}% match
                          </span>
                        )}
                      </div>

                      <h2 className="mt-1.5 text-[15px] font-semibold tracking-[-0.015em] text-text-primary group-hover:text-primary-strong">
                        {result.title}
                      </h2>

                      {result.description && (
                        <p className="mt-1 line-clamp-2 text-[13px] leading-6 text-text-secondary">
                          {result.description}
                        </p>
                      )}

                      {Array.isArray(result.tags) && result.tags.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {result.tags.map((tag) => (
                            <Badge key={tag} variant="soft" size="sm">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}

                      {detail && (
                        <p className="mt-1.5 text-[12px] text-text-muted">
                          {detail}
                        </p>
                      )}
                    </div>

                    <ArrowUpRight
                      size={15}
                      aria-hidden="true"
                      className="mt-1 hidden shrink-0 text-text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary-strong sm:block"
                    />
                  </div>
                );

                return (
                  <li key={`${result.kind}-${result.id}`}>
                    {isCourse ? (
                      <Link to={`/courses/${result.id}`} className="group block">
                        <Card className="transition-colors group-hover:border-border-strong">
                          {body}
                        </Card>
                      </Link>
                    ) : externalUrl ? (
                      <a
                        href={externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group block"
                      >
                        <Card className="transition-colors group-hover:border-border-strong">
                          {body}
                        </Card>
                      </a>
                    ) : (
                      <Card>{body}</Card>
                    )}
                  </li>
                );
              })}
            </ul>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
              <p className="text-[12.5px] text-text-muted">
                Showing {results.length} of the best matches for “{query}”.
              </p>
              <Link
                to="/courses"
                className="inline-flex items-center gap-1 text-[13px] font-medium text-primary-strong hover:underline"
              >
                Browse all courses
                <ArrowRight size={12} aria-hidden="true" />
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default SearchPage;
