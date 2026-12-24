/** Shared browser storage for external roadmap and starter path marks. */
const STORAGE_KEY = "skillhub-roadmap-progress";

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
