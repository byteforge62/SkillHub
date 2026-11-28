/**
 * Video URL adapter.
 *
 * One place decides how a stored video URL is turned into a safe player. The
 * lesson editor and the learner renderer both call this, so a URL that previews
 * successfully is the same URL that plays after publishing.
 *
 * Nothing here fetches remote metadata: provider metadata requires API keys and
 * network calls, so the adapter reports what can be derived from the URL alone.
 * Unsupported sources are reported honestly instead of being wrapped in an
 * embed that would silently fail.
 *
 * Clips: a video can carry a start and/or end timestamp. Both the stored fields
 * and a timestamp already present in a pasted URL are honoured, so "watch 14:20
 * to 28:10" survives the trip from the author to the learner.
 */

const YOUTUBE_ID = /^[A-Za-z0-9_-]{6,20}$/;
const VIMEO_ID = /^\d{5,12}$/;

const DIRECT_VIDEO_EXTENSIONS = [".mp4", ".webm", ".ogg", ".ogv", ".m4v", ".mov"];

const parseUrl = (value) => {
  if (typeof value !== "string" || !value.trim()) return null;

  try {
    const url = new URL(value.trim());
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url;
  } catch {
    return null;
  }
};

/* ---------------------------------------------------------------
   Timestamps
   --------------------------------------------------------------- */

const toSeconds = (value) => {
  if (typeof value === "number") {
    return Number.isFinite(value) && value >= 0 ? Math.floor(value) : null;
  }

  if (typeof value !== "string" || !value.trim()) return null;

  const numeric = Number(value.trim());
  if (Number.isFinite(numeric) && numeric >= 0) return Math.floor(numeric);

  return null;
};

/**
 * Reads a provider timestamp value such as "90", "90s", "1m30s" or "1h2m3s".
 * Returns null for anything it cannot understand rather than guessing.
 */
const parseProviderTimestamp = (value) => {
  if (typeof value !== "string" || !value.trim()) return null;

  const raw = value.trim().toLowerCase();
  const hours = /(\d+)h/.exec(raw);
  const minutes = /(\d+)m/.exec(raw);
  const seconds = /(\d+)s/.exec(raw);

  if (hours || minutes || seconds) {
    return (
      Number(hours?.[1] || 0) * 3600 +
      Number(minutes?.[1] || 0) * 60 +
      Number(seconds?.[1] || 0)
    );
  }

  return toSeconds(raw);
};

/**
 * Parses a timecode typed by a human: "14:20", "1:02:03" or plain seconds.
 * Returns null for empty or malformed input.
 */
export const parseTimecode = (value) => {
  if (typeof value === "number") return toSeconds(value);
  if (typeof value !== "string" || !value.trim()) return null;

  const raw = value.trim();

  if (!raw.includes(":")) return toSeconds(raw);

  const parts = raw.split(":");
  if (parts.length > 3) return null;

  const numbers = parts.map((part) => {
    const trimmed = part.trim();
    return /^\d+$/.test(trimmed) ? Number(trimmed) : NaN;
  });

  if (numbers.some((number) => !Number.isFinite(number))) return null;

  return numbers.reduce((total, number) => total * 60 + number, 0);
};

/** 860 -> "14:20", 3723 -> "1:02:03". */
export const formatTimecode = (value) => {
  const seconds = toSeconds(value);
  if (seconds === null) return "";

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = seconds % 60;
  const pad = (number) => String(number).padStart(2, "0");

  return hours > 0
    ? `${hours}:${pad(minutes)}:${pad(rest)}`
    : `${minutes}:${pad(rest)}`;
};

const timestampFromUrl = (url) => {
  const fromQuery = parseProviderTimestamp(
    url.searchParams.get("start") || url.searchParams.get("t") || "",
  );

  if (fromQuery !== null) return fromQuery;

  const hash = url.hash.startsWith("#") ? url.hash.slice(1) : url.hash;
  if (!hash) return null;

  const hashParams = new URLSearchParams(hash);
  return parseProviderTimestamp(
    hashParams.get("t") || hashParams.get("start") || "",
  );
};

/**
 * Explicit fields win over a timestamp already in the URL. An end without a
 * start, or an end at or before the start, is dropped: a player given that
 * range shows nothing at all.
 */
const resolveRange = (url, options = {}) => {
  const start =
    toSeconds(options.startSeconds) ?? timestampFromUrl(url);
  let end = toSeconds(options.endSeconds);

  if (start === null) end = null;
  if (end !== null && start !== null && end <= start) end = null;

  return { start, end };
};

const withQuery = (base, params) => {
  const entries = Object.entries(params).filter(
    ([, value]) => value !== null && value !== undefined,
  );

  if (entries.length === 0) return base;

  const url = new URL(base);
  for (const [key, value] of entries) {
    url.searchParams.set(key, String(value));
  }
  return url.href;
};

const range = (start, end) => {
  if (start === null || start === undefined) return { startSeconds: null, endSeconds: null };

  return {
    startSeconds: start,
    endSeconds: end ?? null,
    durationSeconds: end ? end - start : null,
    rangeLabel:
      end ? `${formatTimecode(start)}\u2013${formatTimecode(end)}` : `from ${formatTimecode(start)}`,
  };
};

/* ---------------------------------------------------------------
   Providers
   --------------------------------------------------------------- */

const youtubeResult = (id, clip) => {
  if (!YOUTUBE_ID.test(id)) return null;

  const timestamps = range(clip.start, clip.end);

  return {
    provider: "youtube",
    providerLabel: "YouTube",
    id,
    embedUrl: withQuery(
      `https://www.youtube-nocookie.com/embed/${id}`,
      { start: timestamps.startSeconds, end: timestamps.endSeconds },
    ),
    watchUrl: withQuery(
      `https://www.youtube.com/watch?v=${id}`,
      { t: timestamps.startSeconds },
    ),
    thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    // 16:9 is the only shape YouTube serves.
    aspectRatio: "16 / 9",
    embeddable: true,
    ...timestamps,
  };
};

const detectYouTube = (url, clip) => {
  const host = url.hostname.replace(/^www\./, "").toLowerCase();

  if (host === "youtu.be") {
    return youtubeResult(url.pathname.split("/").filter(Boolean)[0] || "", clip);
  }

  if (host === "youtube.com" || host === "m.youtube.com" || host === "music.youtube.com") {
    if (url.pathname === "/watch") {
      return youtubeResult(url.searchParams.get("v") || "", clip);
    }

    const parts = url.pathname.split("/").filter(Boolean);
    if (["embed", "shorts", "live", "v"].includes(parts[0])) {
      return youtubeResult(parts[1] || "", clip);
    }
  }

  if (host === "youtube-nocookie.com" || host === "www.youtube-nocookie.com") {
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts[0] === "embed") return youtubeResult(parts[1] || "", clip);
  }

  return null;
};

const detectVimeo = (url, clip) => {
  const host = url.hostname.replace(/^www\./, "").toLowerCase();
  if (host !== "vimeo.com" && host !== "player.vimeo.com") return null;

  const parts = url.pathname.split("/").filter(Boolean);
  const candidate = parts[0] === "video" ? parts[1] : parts[parts.length - 1];

  if (!candidate || !VIMEO_ID.test(candidate)) return null;

  const timestamps = range(clip.start, clip.end);
  // Vimeo's player reads a start offset from the URL hash. It has no
  // equivalent for stopping at a timestamp, so a clip end is reported but not
  // forced on the player.
  const base = `https://player.vimeo.com/video/${candidate}`;
  const embedUrl =
    timestamps.startSeconds !== null
      ? `${base}#t=${timestamps.startSeconds}s`
      : base;

  return {
    provider: "vimeo",
    providerLabel: "Vimeo",
    id: candidate,
    embedUrl,
    watchUrl: timestamps.startSeconds !== null
      ? `${base}#t=${timestamps.startSeconds}s`
      : `https://vimeo.com/${candidate}`,
    thumbnail: null,
    aspectRatio: "16 / 9",
    embeddable: true,
    ...timestamps,
  };
};

const detectDirect = (url, clip) => {
  const path = url.pathname.toLowerCase();
  if (!DIRECT_VIDEO_EXTENSIONS.some((extension) => path.endsWith(extension))) {
    return null;
  }

  const timestamps = range(clip.start, clip.end);
  // Browsers honour media fragments ("#t=90") on a direct video file.
  const embedUrl =
    timestamps.startSeconds !== null
      ? `${url.href.split("#")[0]}#t=${timestamps.startSeconds}`
      : url.href;

  return {
    provider: "direct",
    providerLabel: "Video file",
    id: null,
    embedUrl,
    watchUrl: embedUrl,
    thumbnail: null,
    aspectRatio: "16 / 9",
    embeddable: true,
    ...timestamps,
  };
};

/* ---------------------------------------------------------------
   Entry points
   --------------------------------------------------------------- */

export const detectVideoSource = (value, options = {}) => {
  const url = parseUrl(value);

  if (!url) {
    return {
      provider: "invalid",
      providerLabel: "Not a video link",
      id: null,
      embedUrl: null,
      watchUrl: null,
      thumbnail: null,
      aspectRatio: "16 / 9",
      embeddable: false,
      startSeconds: null,
      endSeconds: null,
      durationSeconds: null,
      rangeLabel: null,
      message: "Enter a full http(s) link.",
    };
  }

  const clip = resolveRange(url, options);
  const detected =
    detectYouTube(url, clip) || detectVimeo(url, clip) || detectDirect(url, clip);

  if (detected) return detected;

  const looksLikeFile = /\.(mp4|webm|ogg|ogv|m4v|mov)$/i.test(url.pathname);

  return {
    provider: "external",
    providerLabel: url.hostname.replace(/^www\./, ""),
    id: null,
    embedUrl: null,
    watchUrl: url.href,
    thumbnail: null,
    aspectRatio: "16 / 9",
    embeddable: false,
    looksLikeFile,
    startSeconds: null,
    endSeconds: null,
    durationSeconds: null,
    rangeLabel: null,
    message:
      "This source cannot be embedded here. Learners can still open the link in a new tab.",
  };
};

/**
 * Only providers that generate a known-safe embed URL are accepted. An
 * arbitrary URL is never placed in an iframe.
 */
export const getSafeEmbedUrl = (value, options) => {
  const source = detectVideoSource(value, options);
  return source.embeddable ? source.embedUrl : null;
};

export const isEmbeddableVideoUrl = (value) =>
  detectVideoSource(value).embeddable;

export default detectVideoSource;
