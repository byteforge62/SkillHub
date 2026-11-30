// One source of truth for every outbound URL (axios, Socket.IO, uploads).
// Values are baked in at build time, so Vercel must set them before building.

const DEFAULT_DEV_API_URL = "http://localhost:8000";

const TRAILING_SLASHES = /\/+$/;
const TRAILING_API_SEGMENT = /\/api$/i;

const normalizeBaseUrl = (value) =>
  String(value || "")
    .trim()
    // A trailing slash would produce `//path` once an endpoint is appended.
    .replace(TRAILING_SLASHES, "")
    // The API is mounted at the server root; a stale `/api` suffix would turn
    // every request into a 404.
    .replace(TRAILING_API_SEGMENT, "");

const apiUrl =
  normalizeBaseUrl(import.meta.env?.VITE_API_URL) || DEFAULT_DEV_API_URL;

const ENV = {
  API_URL: apiUrl,
  // Socket.IO shares the HTTP server, so the API origin is the socket origin
  // unless a separate one is configured.
  SOCKET_URL: normalizeBaseUrl(import.meta.env?.VITE_SOCKET_URL) || apiUrl,
  APP_NAME: import.meta.env?.VITE_APP_NAME || "SkillHub",
};

export default ENV;
