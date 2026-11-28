/**
 * Resource metadata.
 *
 * Everything here is derived from the resource itself: the host comes from the
 * URL we already store, the type from the resource's own `type`, and pricing /
 * reading time from fields the author filled in. Nothing is guessed from the
 * domain and no value is invented when the author left a field empty.
 */

const HOST_LABELS = {
  "youtube.com": "YouTube",
  "youtu.be": "YouTube",
  "m.youtube.com": "YouTube",
  "github.com": "GitHub",
  "gist.github.com": "GitHub Gist",
  "medium.com": "Medium",
  "docs.google.com": "Google Docs",
  "drive.google.com": "Google Drive",
  "notion.so": "Notion",
  "notion.site": "Notion",
  "arxiv.org": "arXiv",
  "stackoverflow.com": "Stack Overflow",
  "geeksforgeeks.org": "GeeksforGeeks",
  "w3schools.com": "W3Schools",
  "coursera.org": "Coursera",
  "udemy.com": "Udemy",
  "freecodecamp.org": "freeCodeCamp",
  "developer.mozilla.org": "MDN",
};

const TYPE_LABELS = {
  link: "Link",
  document: "Doc",
  video: "Video",
  repository: "Repo",
};

const TIME_VERBS = {
  link: "read",
  document: "read",
  video: "watch",
  repository: "browse",
};

export const PRICING_BADGES = {
  free: { label: "Free", className: "bg-mint text-primary-strong" },
  freemium: { label: "Freemium", className: "bg-warning-soft text-warning" },
  paid: {
    label: "Paid",
    className:
      "border border-[color:var(--color-line)] bg-surface text-text-secondary",
  },
};

/** "https://www.github.com/..." -> "GitHub"; unknown hosts show their hostname. */
export const resourceHostLabel = (value) => {
  if (typeof value !== "string" || !value.trim()) return null;

  try {
    const host = new URL(value).hostname.replace(/^www\./, "").toLowerCase();
    if (!host) return null;
    return HOST_LABELS[host] || host;
  } catch {
    return null;
  }
};

export const describeResource = (resource) => {
  if (!resource) return null;

  const minutes = Number(resource.estimatedMinutes);
  const verb = TIME_VERBS[resource.type] || "read";

  return {
    host: resourceHostLabel(resource.url),
    typeLabel: TYPE_LABELS[resource.type] || null,
    pricing: PRICING_BADGES[resource.pricing] || null,
    timeLabel:
      Number.isFinite(minutes) && minutes > 0 ? `${minutes} min ${verb}` : null,
  };
};
