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

const youtubeResult = (id) => {
  if (!YOUTUBE_ID.test(id)) return null;

  return {
    provider: "youtube",
    providerLabel: "YouTube",
    id,
    embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
    watchUrl: `https://www.youtube.com/watch?v=${id}`,
    thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    // 16:9 is the only shape YouTube serves.
    aspectRatio: "16 / 9",
    embeddable: true,
  };
};

const detectYouTube = (url) => {
  const host = url.hostname.replace(/^www\./, "").toLowerCase();

  if (host === "youtu.be") {
    return youtubeResult(url.pathname.split("/").filter(Boolean)[0] || "");
  }

  if (host === "youtube.com" || host === "m.youtube.com" || host === "music.youtube.com") {
    if (url.pathname === "/watch") {
      return youtubeResult(url.searchParams.get("v") || "");
    }

    const parts = url.pathname.split("/").filter(Boolean);
    if (["embed", "shorts", "live", "v"].includes(parts[0])) {
      return youtubeResult(parts[1] || "");
    }
  }

  if (host === "youtube-nocookie.com" || host === "www.youtube-nocookie.com") {
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts[0] === "embed") return youtubeResult(parts[1] || "");
  }

  return null;
};

const detectVimeo = (url) => {
  const host = url.hostname.replace(/^www\./, "").toLowerCase();
  if (host !== "vimeo.com" && host !== "player.vimeo.com") return null;

  const parts = url.pathname.split("/").filter(Boolean);
  const candidate = parts[0] === "video" ? parts[1] : parts[parts.length - 1];

  if (!candidate || !VIMEO_ID.test(candidate)) return null;

  return {
    provider: "vimeo",
    providerLabel: "Vimeo",
    id: candidate,
    embedUrl: `https://player.vimeo.com/video/${candidate}`,
    watchUrl: `https://vimeo.com/${candidate}`,
    thumbnail: null,
    aspectRatio: "16 / 9",
    embeddable: true,
  };
};

const detectDirect = (url) => {
  const path = url.pathname.toLowerCase();
  if (!DIRECT_VIDEO_EXTENSIONS.some((extension) => path.endsWith(extension))) {
    return null;
  }

  return {
    provider: "direct",
    providerLabel: "Video file",
    id: null,
    embedUrl: url.href,
    watchUrl: url.href,
    thumbnail: null,
    aspectRatio: "16 / 9",
    embeddable: true,
  };
};

export const detectVideoSource = (value) => {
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
      message: "Enter a full http(s) link.",
    };
  }

  const detected =
    detectYouTube(url) || detectVimeo(url) || detectDirect(url);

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
    message:
      "This source cannot be embedded here. Learners can still open the link in a new tab.",
  };
};

/**
 * Only providers that generate a known-safe embed URL are accepted. An
 * arbitrary URL is never placed in an iframe.
 */
export const getSafeEmbedUrl = (value) => {
  const source = detectVideoSource(value);
  return source.embeddable ? source.embedUrl : null;
};

export const isEmbeddableVideoUrl = (value) =>
  detectVideoSource(value).embeddable;

export default detectVideoSource;
