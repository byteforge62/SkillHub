/*
 * YouTube encodes result filters in the base64 `sp` protobuf parameter:
 *   SearchFilter.sortBy (field 1) -> 0x08, filters message (field 2) -> 0x12
 *   Filters.duration (field 3) -> 0x18 (1 = under 4 min, 2 = 4-20 min, 3 = 20+ min)
 *   Filters.hd (field 14) -> 0x70
 * "Popular" maps to YouTube's own sort-by-view-count, the closest thing the
 * results page offers to the backend's view-count filter.
 */
const SP_DURATION = { short: 1, medium: 2, long: 3 };
const SP_SORT_VIEW_COUNT = 3;
const SP_HD_FIELD = 0x70;

export const buildYouTubeSp = ({ duration, quality } = {}) => {
  const filters = [];

  const durationValue = SP_DURATION[duration];
  if (durationValue) filters.push(0x18, durationValue);
  if (quality === "hd") filters.push(SP_HD_FIELD, 0x01);

  const bytes = [];
  if (quality === "popular") bytes.push(0x08, SP_SORT_VIEW_COUNT);
  if (filters.length > 0) bytes.push(0x12, filters.length, ...filters);

  if (bytes.length === 0) return "";

  return btoa(String.fromCharCode(...bytes));
};

export const youtubeSearchUrl = (query, filters = {}) => {
  const params = new URLSearchParams({ search_query: String(query || "") });
  const sp = buildYouTubeSp(filters);

  if (sp) params.set("sp", sp);

  return `https://www.youtube.com/results?${params.toString()}`;
};
