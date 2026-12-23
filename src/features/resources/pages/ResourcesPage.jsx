import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ExternalLink,
  Eye,
  FileText,
  GitBranch,
  Globe,
  Library,
  Link2,
  RefreshCw,
  ShieldCheck,
  Video,
} from "lucide-react";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input, { Textarea } from "@/components/ui/Input";
import { cn } from "@/lib/cn";
import { getSafeExternalUrl } from "@/features/learning/components/lessonBlockUtils";

import {
  checkResourceDuplicates,
  createResource,
  getResources,
} from "../api/resourceApi";
import {
  LibraryShelfArt,
  LinkOrbitArt,
  ResourceLeaf,
  ResourceSprigArt,
} from "../components/ResourceArt";

const RESOURCE_TYPES = [
  { value: "link", label: "Article or link", icon: Link2 },
  { value: "document", label: "Document", icon: FileText },
  { value: "video", label: "Video", icon: Video },
  { value: "repository", label: "Repository", icon: GitBranch },
];

const typeMeta = (value) =>
  RESOURCE_TYPES.find((option) => option.value === value) || RESOURCE_TYPES[0];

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

const hostOf = (value) => {
  try {
    return new URL(value).hostname.replace(/^www\./i, "");
  } catch {
    return "";
  }
};

const splitTags = (value) =>
  value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 10);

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
  const totalLinks =
    resourcesQuery.data?.data?.pagination?.total ?? resources.length;
  const isSubmitting = checkMutation.isPending || createMutation.isPending;

  const setField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setError("");
    setDuplicate(null);
    setSubmittedTitle("");
  };

  const selectType = (value) => {
    setForm((current) => ({ ...current, type: value }));
    setError("");
    setDuplicate(null);
    setSubmittedTitle("");
  };

  const payload = () => ({
    title: form.title.trim(),
    url: form.url.trim(),
    type: form.type,
    description: form.description.trim(),
    tags: splitTags(form.tags),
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

  const validUrl = isHttpUrl(form.url.trim());
  const previewHost = validUrl ? hostOf(form.url.trim()) : "";
  const tagChips = splitTags(form.tags);
  const previewType = typeMeta(form.type);
  const PreviewIcon = previewType.icon;

  return (
    <div className="pb-4">
      {/* Dark library header with shelf art and trust chips */}
      <section className="relative overflow-hidden rounded-[14px] border border-line bg-forest-deep text-text-on-dark shadow-[var(--shadow-card)]">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute inset-0 bg-gradient-to-br from-[#08241c]/95 via-[#0b3025]/90 to-[#08241c]/80" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_88%_8%,rgba(63,201,163,0.26),transparent_58%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_8%_100%,rgba(251,146,60,0.16),transparent_55%)]" />
          <LibraryShelfArt className="absolute -right-4 -top-8 hidden h-72 w-80 text-white/10 lg:block" />
          <LinkOrbitArt className="absolute -bottom-16 left-1/3 hidden h-48 w-48 text-white/[0.07] xl:block" />
        </div>

        <div className="relative flex flex-col gap-4 px-5 py-5 sm:px-7 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0 max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-text-on-dark-secondary">
              <ResourceLeaf size={13} className="shrink-0 text-primary-light" />
              Resource library
            </p>

            <h1 className="mt-1.5 font-display text-[26px] font-bold leading-[1.15] tracking-[-0.03em] text-white sm:text-[30px]">
              Share a resource
            </h1>

            <p className="mt-1.5 max-w-xl text-[13.5px] leading-[1.6] text-text-on-dark-secondary">
              Add a link to the library used by lessons. Every URL is checked
              against what is already here before it is saved.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2 md:pb-0.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[12px] font-medium text-text-on-dark backdrop-blur">
              <Library
                size={13}
                aria-hidden="true"
                className="text-primary-light"
              />
              {totalLinks} {totalLinks === 1 ? "link" : "links"} in the library
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[12px] font-medium text-text-on-dark backdrop-blur">
              <ShieldCheck
                size={13}
                aria-hidden="true"
                className="text-primary-light"
              />
              Duplicate check on
            </span>
          </div>
        </div>
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        {/* Share form */}
        <Card>
          <h2 className="flex items-center gap-2 font-display text-[16px] font-semibold tracking-[-0.02em]">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-primary-soft text-primary-strong">
              <Link2 size={15} aria-hidden="true" />
            </span>
            Add a link to the library
          </h2>

          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            <div className="grid gap-3.5 sm:grid-cols-2">
              <Input
                label="Title"
                value={form.title}
                onChange={setField("title")}
                placeholder="Flexbox in practice"
                maxLength={200}
                required
              />

              <div>
                <Input
                  label="Link"
                  type="url"
                  value={form.url}
                  onChange={setField("url")}
                  placeholder="https://example.com/article"
                  required
                />
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  {previewHost ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-primary/25 bg-primary-soft px-2 py-0.5 text-[11.5px] font-medium text-primary-strong">
                      <Globe size={11} aria-hidden="true" />
                      {previewHost}
                    </span>
                  ) : (
                    <span className="text-[12.5px] leading-snug text-text-muted">
                      Only http and https links are accepted.
                    </span>
                  )}
                </div>
              </div>
            </div>

            <fieldset>
              <legend className="text-[13px] font-medium text-text-secondary">
                Type
              </legend>
              <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {RESOURCE_TYPES.map((option) => {
                  const OptionIcon = option.icon;
                  const checked = form.type === option.value;

                  return (
                    <label key={option.value} className="block cursor-pointer">
                      <input
                        type="radio"
                        name="resource-type"
                        value={option.value}
                        checked={checked}
                        onChange={() => selectType(option.value)}
                        className="peer sr-only"
                      />
                      <span
                        className={cn(
                          "flex h-full items-center gap-2 rounded-[10px] border px-2.5 py-2 text-[12.5px] font-medium transition-colors",
                          "peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40 peer-focus-visible:ring-offset-2",
                          checked
                            ? "border-primary bg-primary-soft text-primary-strong"
                            : "border-line bg-surface text-text-secondary hover:border-border-strong hover:bg-mint-soft",
                        )}
                      >
                        <OptionIcon
                          size={14}
                          aria-hidden="true"
                          className={checked ? "text-primary" : "text-text-muted"}
                        />
                        {option.label}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <Textarea
              label="Description"
              value={form.description}
              onChange={setField("description")}
              placeholder="What does this cover, and who is it for?"
              rows={3}
              maxLength={1000}
              className="min-h-[88px]"
              hint={`Optional. ${form.description.length}/1000 characters used.`}
            />

            <div>
              <Input
                label="Tags"
                value={form.tags}
                onChange={setField("tags")}
                placeholder="css, layout, flexbox"
                hint="Comma separated, up to ten."
              />

              {tagChips.length > 0 && (
                <ul
                  className="mt-1.5 flex flex-wrap gap-1.5"
                  aria-label="Tags to save"
                >
                  {tagChips.map((tag, index) => (
                    <li
                      key={`${tag}-${index}`}
                      className="rounded-full border border-line bg-sage px-2 py-0.5 text-[11.5px] font-medium text-primary-strong"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              )}
            </div>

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
              <div className="flex flex-wrap items-center gap-3 border-t border-border-subtle pt-3.5">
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

        <div className="flex flex-col gap-4 lg:sticky lg:top-4">
          {/* Live preview of the card learners will see */}
          <Card padded={false} className="p-4">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-primary-soft text-primary-strong">
                <Eye size={14} aria-hidden="true" />
              </span>
              <h2 className="font-display text-[14px] font-semibold tracking-[-0.02em]">
                Library preview
              </h2>
            </div>

            <div className="relative mt-3 overflow-hidden rounded-[12px] border border-line bg-forest-deep p-3.5 text-text-on-dark">
              <div
                className="pointer-events-none absolute inset-0"
                aria-hidden="true"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-[#08241c]/95 via-[#0b3025]/90 to-[#08241c]/80" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_90%_0%,rgba(63,201,163,0.24),transparent_60%)]" />
                <ResourceSprigArt className="absolute -bottom-12 -right-8 h-32 w-32 text-white/10" />
              </div>

              <div className="relative flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] border border-white/15 bg-white/10 text-primary-light backdrop-blur">
                  <PreviewIcon size={16} aria-hidden="true" />
                </span>

                <div className="min-w-0 flex-1">
                  <p
                    className={cn(
                      "truncate text-[13px] font-semibold",
                      form.title.trim()
                        ? "text-white"
                        : "text-text-on-dark-muted/70",
                    )}
                  >
                    {form.title.trim() || "Your resource title"}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-text-on-dark-muted">
                    <Globe size={10} aria-hidden="true" />
                    <span className="truncate">
                      {previewHost || "example.com"}
                    </span>
                    <span
                      className="shrink-0 rounded-full border border-white/10 bg-white/[0.07] px-1.5 py-px text-[10px] font-medium text-text-on-dark-secondary"
                    >
                      {previewType.label}
                    </span>
                  </p>
                </div>
              </div>

              <p
                className={cn(
                  "relative mt-2.5 line-clamp-2 text-[12px] leading-5",
                  form.description.trim()
                    ? "text-text-on-dark-secondary"
                    : "text-text-on-dark-muted/70",
                )}
              >
                {form.description.trim() ||
                  "A short description tells learners what the link covers."}
              </p>

              {tagChips.length > 0 && (
                <ul className="relative mt-2.5 flex flex-wrap gap-1.5">
                  {tagChips.map((tag, index) => (
                    <li
                      key={`preview-${tag}-${index}`}
                      className="rounded-full border border-white/10 bg-white/[0.07] px-2 py-0.5 text-[10.5px] font-medium text-text-on-dark-secondary backdrop-blur-sm"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <p className="mt-2.5 text-[12px] leading-5 text-text-muted">
              Learners see this card in the library and in search results.
            </p>
          </Card>

          {/* Recently added — dark media list */}
          <section className="relative overflow-hidden rounded-[12px] border border-line bg-forest-deep text-text-on-dark shadow-[var(--shadow-card)]">
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              <div className="absolute inset-0 bg-gradient-to-br from-[#08241c]/95 via-[#0b3025]/90 to-[#08241c]/80" />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_88%_6%,rgba(63,201,163,0.2),transparent_58%)]" />
              <LinkOrbitArt className="absolute -bottom-14 -right-12 h-44 w-44 text-white/10" />
            </div>

            <div className="relative p-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="flex items-center gap-1.5 whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.14em] text-text-on-dark-secondary">
                  <ResourceLeaf
                    size={14}
                    className="shrink-0 text-primary-light"
                  />
                  Recently added
                </h2>

                <span className="flex shrink-0 items-center gap-1.5">
                  {resources.length > 0 && (
                    <span className="rounded-full border border-white/10 bg-white/10 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-white backdrop-blur">
                      {totalLinks} total
                    </span>
                  )}
                  {resourcesQuery.isFetching && !resourcesQuery.isLoading && (
                    <span className="text-[11px] text-text-on-dark-muted">
                      Refreshing…
                    </span>
                  )}
                </span>
              </div>

              <div className="mt-3">
                {resourcesQuery.isLoading && (
                  <div className="space-y-2" role="status">
                    {[0, 1, 2, 3].map((item) => (
                      <div
                        key={item}
                        className="h-14 animate-pulse rounded-[10px] bg-white/10"
                      />
                    ))}
                    <span className="sr-only">Loading resources…</span>
                  </div>
                )}

                {resourcesQuery.isError && (
                  <div>
                    <p
                      className="text-[12.5px] leading-5 text-rose-200"
                      role="alert"
                    >
                      {messageOf(
                        resourcesQuery.error,
                        "The library could not be loaded.",
                      )}
                    </p>
                    <Button
                      variant="onDark"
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
                    <p className="flex items-start gap-2 rounded-[10px] border border-white/10 bg-white/[0.06] p-3 text-[12.5px] leading-5 text-text-on-dark-muted">
                      <ResourceLeaf
                        size={15}
                        className="mt-0.5 shrink-0 text-primary-light/70"
                      />
                      Nothing has been added yet. The first resource you submit
                      appears here.
                    </p>
                  )}

                {resources.length > 0 && (
                  <ul className="-mr-1 max-h-[282px] space-y-1.5 overflow-y-auto pr-1">
                    {resources.map((resource) => {
                      const url = getSafeExternalUrl(resource.url);
                      const RowTag = url ? "a" : "div";
                      const type = typeMeta(resource.type);
                      const TypeIcon = type.icon;
                      const host = hostOf(resource.url);

                      return (
                        <li key={resource._id}>
                          <RowTag
                            {...(url
                              ? {
                                  href: url,
                                  target: "_blank",
                                  rel: "noopener noreferrer",
                                  "aria-label": `Open ${resource.title}`,
                                }
                              : {})}
                            className="group flex items-center gap-3 rounded-[10px] border border-white/10 bg-white/[0.06] px-2.5 py-1.5 backdrop-blur-sm transition-colors hover:border-white/25 hover:bg-white/[0.12]"
                          >
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] border border-white/15 bg-white/10 text-primary-light">
                              <TypeIcon size={15} aria-hidden="true" />
                            </span>

                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[12.5px] font-semibold text-white">
                                {resource.title}
                              </span>
                              <span className="mt-0.5 flex min-w-0 items-center gap-1.5 text-[11px] text-text-on-dark-muted">
                                <span className="truncate">
                                  {[
                                    host,
                                    resource.category?.name,
                                  ]
                                    .filter(Boolean)
                                    .join(" · ") ||
                                    type.label}
                                </span>
                                <span className="shrink-0 rounded-full border border-white/10 bg-white/[0.07] px-1.5 py-px text-[10px] font-medium capitalize text-text-on-dark-secondary">
                                  {resource.type}
                                </span>
                              </span>

                              {resource.linkStatus === "broken" && (
                                <span className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-amber-300/30 bg-amber-300/15 px-2 py-px text-[10.5px] font-medium text-amber-200">
                                  <span
                                    aria-hidden="true"
                                    className="h-1 w-1 rounded-full bg-amber-300"
                                  />
                                  Broken link
                                </span>
                              )}
                            </span>

                            {url && (
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-text-on-dark backdrop-blur transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-on-primary">
                                <ExternalLink
                                  size={12}
                                  aria-hidden="true"
                                />
                              </span>
                            )}
                          </RowTag>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default ResourcesPage;
