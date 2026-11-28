import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  BookOpen,
  ExternalLink,
  RefreshCw,
  Search,
  Sparkles,
} from "lucide-react";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import Tabs from "@/components/ui/Tabs";
import { getSafeExternalUrl } from "@/features/learning/components/lessonBlockUtils";

import { searchContent } from "../api/searchApi";

const TYPES = [
  { value: "all", label: "Everything" },
  { value: "course", label: "Courses" },
  { value: "resource", label: "Resources" },
];

const MIN_QUERY_LENGTH = 2;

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
  const [term, setTerm] = useState("");
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");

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
      refetch();
      return;
    }

    setQuery(next);
  };

  return (
    <div>
      <PageHeader
        title="Search"
        description="Describe what you want to learn. Courses and resources are ranked by meaning, not just matching words."
        action={
          <Badge variant="outline" size="sm" icon={Sparkles}>
            Semantic
          </Badge>
        }
      />

      <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={15}
            strokeWidth={2}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
          />
          <label className="sr-only" htmlFor="semantic-search">
            Search courses and resources
          </label>
          <input
            id="semantic-search"
            type="search"
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="e.g. how to center a div, intro to statistics"
            maxLength={200}
            className="h-11 w-full rounded-[10px] border border-line bg-surface pl-9 pr-3 text-[14px] text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
          />
        </div>

        <Button
          type="submit"
          loading={isFetching && Boolean(query)}
          disabled={term.trim().length < MIN_QUERY_LENGTH}
        >
          Search
        </Button>
      </form>

      <div className="mt-4">
        <Tabs
          items={TYPES}
          value={type}
          onChange={setType}
          size="sm"
          ariaLabel="Filter search results"
        />
      </div>

      <div className="mt-6">
        {!hasQuery && (
          <EmptyState
            icon={Search}
            title="Start with what you want to be able to do"
            description={`Type at least ${MIN_QUERY_LENGTH} characters. A question works better than a single word: "center a div in flexbox" finds more than "css".`}
          />
        )}

        {hasQuery && isFirstLoad && (
          <div className="space-y-3" role="status">
            {[0, 1, 2].map((item) => (
              <Skeleton key={item} className="h-24 rounded-[12px]" />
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
            description={`Nothing in the library matched "${query}". Try a broader phrase or switch to everything.`}
          />
        )}

        {hasQuery && !isError && results.length > 0 && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
              <p className="text-[13px] text-text-muted">
                <span className="font-medium text-text-primary">
                  {results.length}
                </span>{" "}
                {results.length === 1 ? "match" : "matches"} for “{query}”
              </p>

              {data?.data?.provider && (
                <p className="text-[12px] text-text-muted">
                  Ranked by {data.data.provider} embeddings
                </p>
              )}
            </div>

            <ul className="space-y-3">
              {results.map((result) => {
                const isCourse = result.kind === "course";
                const externalUrl = isCourse
                  ? null
                  : getSafeExternalUrl(result.url);
                const detail = metaLine(result);

                const body = (
                  <>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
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

                        <h2 className="mt-2 text-[15px] font-semibold tracking-[-0.015em] text-text-primary group-hover:text-primary-strong">
                          {result.title}
                        </h2>

                        {result.description && (
                          <p className="mt-1 line-clamp-2 text-[13px] leading-6 text-text-secondary">
                            {result.description}
                          </p>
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
                        className="mt-1 shrink-0 text-text-muted transition-transform group-hover:-translate-y-0.5 group-hover:text-primary-strong"
                      />
                    </div>
                  </>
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
          </>
        )}
      </div>
    </div>
  );
};

export default SearchPage;
