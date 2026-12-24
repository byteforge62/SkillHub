/** Shared browser storage for external roadmap and starter path marks. */
const STORAGE_KEY = "skillhub-roadmap-progress";

/**
 * Account and browser key for one starter path. The colon is not allowed in
 * roadmap.sh slugs, so this key cannot clash with a roadmap key.
 */
export const starterPathKey = (query) => {
  const slug = String(query ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50)
    .replace(/-+$/g, "");

  return `starter:${slug || "topic"}`;
};

/** Reads the browser marks for one roadmap slug or starter path key. */
export const readProgress = (key) => {
  try {
    const all = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "{}");
    const saved = all?.[key];
    return new Set(Array.isArray(saved) ? saved : []);
  } catch {
    return new Set();
  }
};

/** Writes the browser marks for one roadmap slug or starter path key. */
export const writeProgress = (key, done) => {
  try {
    const all = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "{}");
    all[key] = [...done];
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Progress still works for this visit when storage is blocked.
  }
};
