import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ExternalLink,
  Library,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input, { Textarea } from "@/components/ui/Input";
import { fieldStyles } from "@/components/ui/fieldStyles";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { getSafeExternalUrl } from "@/features/learning/components/lessonBlockUtils";

import {
  checkResourceDuplicates,
  createResource,
  getResources,
} from "../api/resourceApi";

const RESOURCE_TYPES = [
  { value: "link", label: "Article or link" },
  { value: "document", label: "Document" },
  { value: "video", label: "Video" },
  { value: "repository", label: "Repository" },
];

const INITIAL_FORM = {
  title: "",
  url: "",
  type: "link",
  description: "",
  tags: "",
};

const messageOf = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

const isHttpUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

export const ResourcesPage = () => {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState("");
  const [duplicate, setDuplicate] = useState(null);
  const [submittedTitle, setSubmittedTitle] = useState("");

  const resourcesQuery = useQuery({
    queryKey: ["resources", "recent"],
    queryFn: () => getResources({ page: 1, limit: 8 }),
  });

  const checkMutation = useMutation({ mutationFn: checkResourceDuplicates });
  const createMutation = useMutation({ mutationFn: createResource });

  const resources = resourcesQuery.data?.data?.resources || [];
  const isSubmitting = checkMutation.isPending || createMutation.isPending;

  const setField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setError("");
    setDuplicate(null);
    setSubmittedTitle("");
  };

  const payload = () => ({
    title: form.title.trim(),
    url: form.url.trim(),
    type: form.type,
    description: form.description.trim(),
    tags: form.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean)
      .slice(0, 10),
  });

  const save = async () => {
    try {
      const response = await createMutation.mutateAsync(payload());
      setSubmittedTitle(response?.data?.title || form.title.trim());
      setForm(INITIAL_FORM);
      setDuplicate(null);
      setError("");
      queryClient.invalidateQueries({ queryKey: ["resources"] });
    } catch (createError) {
      setError(messageOf(createError, "The resource could not be submitted."));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmittedTitle("");

    if (form.title.trim().length < 2) {
      setError("Give the resource a title of at least two characters.");
      return;
    }

    if (!isHttpUrl(form.url.trim())) {
      setError("Add the resource link as an http:// or https:// address.");
      return;
    }

    try {
      // Nothing is written until the library has been asked about this URL and
      // title: an exact link or a close semantic match stops here first.
      const response = await checkMutation.mutateAsync({
        url: form.url.trim(),
        title: form.title.trim(),
      });

      if (response?.data?.isDuplicate) {
        setDuplicate(response.data);
        return;
      }

      await save();
    } catch (checkError) {
      setError(
        messageOf(
          checkError,
          "The duplicate check did not complete, so nothing was submitted.",
        ),
      );
    }
  };

  return (
    <div>
      <PageHeader
        title="Share a resource"
        description="Add a link to the library used by lessons. Every URL is checked against what is already here before it is saved."
      />

      <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <Card>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Title"
              value={form.title}
              onChange={setField("title")}
              placeholder="Flexbox in practice"
              maxLength={200}
              required
            />

            <Input
              label="Link"
              type="url"
              value={form.url}
              onChange={setField("url")}
              placeholder="https://example.com/article"
              hint="Only http and https links are accepted."
              required
            />

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="resource-type"
                className="text-[13px] font-medium text-text-secondary"
              >
                Type
              </label>
              <select
                id="resource-type"
                value={form.type}
                onChange={setField("type")}
                className={cn(fieldStyles(false), "h-11")}
              >
                {RESOURCE_TYPES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <Textarea
              label="Description"
              value={form.description}
              onChange={setField("description")}
              placeholder="What does this cover, and who is it for?"
              rows={4}
              maxLength={1000}
            />

            <Input
              label="Tags"
              value={form.tags}
              onChange={setField("tags")}
              placeholder="css, layout, flexbox"
              hint="Comma separated, up to ten."
            />

            {error && (
              <p className="text-[13px] leading-5 text-error" role="alert">
                {error}
              </p>
            )}

            {submittedTitle && (
              <p
                className="flex items-start gap-2 rounded-[10px] bg-sage/60 px-3 py-2 text-[13px] leading-5 text-primary-strong"
                role="status"
              >
                <ShieldCheck size={14} aria-hidden="true" className="mt-0.5" />
                “{submittedTitle}” is now in the library.
              </p>
            )}

            {duplicate ? (
              <div className="rounded-[12px] border border-warning/30 bg-warning-soft/60 p-4">
                <p className="flex items-center gap-2 text-[13px] font-semibold text-warning">
                  <AlertTriangle size={15} aria-hidden="true" />
                  This looks like something already in the library
                </p>

                {duplicate.exactUrlMatch && (
                  <div className="mt-3 rounded-[10px] border border-line bg-surface px-3 py-2">
                    <p className="text-[12px] text-text-muted">
                      The same link was already submitted as
                    </p>
                    <p className="mt-0.5 text-[13px] font-medium text-text-primary">
                      {duplicate.exactUrlMatch.title}
                    </p>
                    {getSafeExternalUrl(duplicate.exactUrlMatch.url) && (
                      <a
                        href={getSafeExternalUrl(duplicate.exactUrlMatch.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center gap-1 text-[12.5px] font-medium text-primary-strong hover:underline"
                      >
                        Open the existing resource
                        <ExternalLink size={11} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                )}

                {duplicate.similar?.length > 0 && (
                  <ul className="mt-3 space-y-1.5">
                    {duplicate.similar.map((match) => (
                      <li
                        key={`${match.kind}-${match.id}`}
                        className="flex items-start justify-between gap-3 rounded-[10px] border border-line bg-surface px-3 py-2"
                      >
                        <div className="min-w-0">
                          {match.kind === "course" ? (
                            <Link
                              to={`/courses/${match.id}`}
                              className="text-[13px] font-medium text-text-primary hover:text-primary-strong hover:underline"
                            >
                              {match.title}
                            </Link>
                          ) : (
                            <p className="text-[13px] font-medium text-text-primary">
                              {match.title}
                            </p>
                          )}
                          <p className="mt-0.5 text-[11.5px] capitalize text-text-muted">
                            {match.kind}
                          </p>
                        </div>

                        {typeof match.score === "number" && (
                          <span className="shrink-0 text-[11.5px] tabular-nums text-text-muted">
                            {Math.round(match.score * 100)}% similar
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    loading={createMutation.isPending}
                    onClick={save}
                  >
                    Submit anyway
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setDuplicate(null)}
                  >
                    Go back and edit
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-3 border-t border-border-subtle pt-4">
                <Button type="submit" loading={isSubmitting}>
                  Check and submit
                </Button>
                <p className="text-[12.5px] text-text-muted">
                  The link is checked for duplicates before it is saved.
                </p>
              </div>
            )}
          </form>
        </Card>

        <Card>
          <div className="flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-[14px] font-semibold tracking-[-0.02em]">
              <Library size={15} aria-hidden="true" className="text-primary-strong" />
              Recently added
            </h2>

            {resourcesQuery.isFetching && !resourcesQuery.isLoading && (
              <span className="text-[11.5px] text-text-muted">Refreshing…</span>
            )}
          </div>

          <div className="mt-4">
            {resourcesQuery.isLoading && (
              <div className="space-y-2" role="status">
                {[0, 1, 2, 3].map((item) => (
                  <Skeleton key={item} className="h-14 rounded-[10px]" />
                ))}
                <span className="sr-only">Loading resources…</span>
              </div>
            )}

            {resourcesQuery.isError && (
              <div>
                <p className="text-[13px] leading-6 text-error" role="alert">
                  {messageOf(resourcesQuery.error, "The library could not be loaded.")}
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-3"
                  iconLeft={RefreshCw}
                  onClick={() => resourcesQuery.refetch()}
                >
                  Try again
                </Button>
              </div>
            )}

            {!resourcesQuery.isLoading &&
              !resourcesQuery.isError &&
              resources.length === 0 && (
                <p className="rounded-[10px] bg-background p-3 text-[13px] leading-6 text-text-muted">
                  Nothing has been added yet. The first resource you submit
                  appears here.
                </p>
              )}

            {resources.length > 0 && (
              <ul className="space-y-2">
                {resources.map((resource) => {
                  const url = getSafeExternalUrl(resource.url);

                  return (
                    <li
                      key={resource._id}
                      className="rounded-[10px] border border-line px-3 py-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-medium text-text-primary">
                            {resource.title}
                          </p>
                          <p className="mt-0.5 text-[11.5px] capitalize text-text-muted">
                            {[resource.type, resource.category?.name]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        </div>

                        {url && (
                          <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${resource.title}`}
                            className="shrink-0 text-text-muted transition-colors hover:text-primary-strong"
                          >
                            <ExternalLink size={13} aria-hidden="true" />
                          </a>
                        )}
                      </div>

                      {resource.linkStatus === "broken" && (
                        <Badge variant="outline" size="sm" className="mt-2">
                          Broken link
                        </Badge>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default ResourcesPage;
