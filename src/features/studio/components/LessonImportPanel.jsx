import { useState } from "react";
import { AlertCircle, Globe, Link2, Search } from "lucide-react";

import Button from "@/components/ui/Button";
import { cn } from "@/lib/cn";

import { readLessonSource, searchLessonSources } from "../api/studioApi";

const fieldClass =
  "h-10 w-full rounded-[10px] border border-line bg-surface px-3 text-[13px] text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15";

const messageOf = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

/**
 * Search the web for lesson material, or read one link, and hand the result to
 * the authoring form as an editable draft. Nothing is saved here: the panel
 * only fills the form, and the author's own "Add lesson" is the confirmation.
 */
const LessonImportPanel = ({ onApply }) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [provider, setProvider] = useState("");
  const [searching, setSearching] = useState(false);
  const [pastedUrl, setPastedUrl] = useState("");
  const [readingUrl, setReadingUrl] = useState("");
  const [error, setError] = useState("");

  const read = async (url) => {
    if (!url) {
      setError("Paste a link first.");
      return;
    }

    setReadingUrl(url);
    setError("");

    try {
      const response = await readLessonSource(url);
      onApply(response?.data);
    } catch (readError) {
      setError(messageOf(readError, "That page could not be read."));
    } finally {
      setReadingUrl("");
    }
  };

  const search = async (event) => {
    event.preventDefault();

    const term = query.trim();

    if (term.length < 2) {
      setError("Search for at least two characters.");
      return;
    }

    setSearching(true);
    setError("");

    try {
      const response = await searchLessonSources(term);
      const next = response?.data?.results || [];

      setProvider(response?.data?.provider || "");
      setResults(next);

      if (next.length === 0) {
        setError("No sources matched that topic. Try other words, or paste a link below.");
      }
    } catch (searchError) {
      setResults([]);
      setError(messageOf(searchError, "The web search is unavailable right now."));
    } finally {
      setSearching(false);
    }
  };

  return (
    <section className="mt-3 rounded-[12px] border border-line bg-surface p-3.5">
      <p className="flex items-center gap-1.5 text-[12.5px] font-semibold text-text-primary">
        <Globe size={13} aria-hidden="true" className="text-primary-strong" />
        Import from the web
      </p>
      <p className="mt-1 text-[11.5px] leading-5 text-text-muted">
        Search a topic or paste a link. The page&apos;s title, summary and text
        land in this form as a draft you can edit before saving.
      </p>

      <form onSubmit={search} className="mt-3 flex gap-2">
        <input
          className={cn(fieldClass, "min-w-0 flex-1")}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setError("");
          }}
          placeholder="e.g. how the JavaScript event loop works"
          aria-label="Search the web for a lesson topic"
          maxLength={200}
        />
        <Button type="submit" size="sm" loading={searching} iconLeft={Search}>
          Search
        </Button>
      </form>

      {provider === "wikipedia" && results.length > 0 && (
        <p className="mt-2 text-[11px] leading-4 text-text-muted">
          General web search is unavailable right now, so these are Wikipedia
          results. Paste a link below for any other source.
        </p>
      )}

      {results.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {results.map((result) => (
            <li
              key={result.url}
              className="rounded-[9px] border border-line bg-background px-2.5 py-2"
            >
              <p className="text-[12.5px] font-medium leading-5 text-text-primary">
                {result.title}
              </p>
              <p className="mt-0.5 text-[11px] text-text-muted">
                {result.siteName}
              </p>
              {result.snippet && (
                <p className="mt-1 line-clamp-2 text-[11.5px] leading-4 text-text-secondary">
                  {result.snippet}
                </p>
              )}

              <div className="mt-1.5 flex justify-end">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  loading={readingUrl === result.url}
                  onClick={() => read(result.url)}
                >
                  Use this source
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-3 border-t border-border-subtle pt-3">
        <label
          htmlFor="lesson-source-url"
          className="block text-[11.5px] font-medium text-text-muted"
        >
          Or paste a link
        </label>

        <div className="mt-1.5 flex gap-2">
          <input
            id="lesson-source-url"
            className={cn(fieldClass, "min-w-0 flex-1")}
            value={pastedUrl}
            onChange={(event) => {
              setPastedUrl(event.target.value);
              setError("");
            }}
            placeholder="https://…"
            aria-label="Link to read as a lesson"
          />
          <Button
            type="button"
            size="sm"
            variant="secondary"
            iconLeft={Link2}
            loading={Boolean(pastedUrl.trim()) && readingUrl === pastedUrl.trim()}
            onClick={() => read(pastedUrl.trim())}
          >
            Read
          </Button>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-2.5 flex items-start gap-1.5 text-[12px] leading-5 text-error"
        >
          <AlertCircle size={12} aria-hidden="true" className="mt-0.5 shrink-0" />
          {error}
        </p>
      )}
    </section>
  );
};

export default LessonImportPanel;
