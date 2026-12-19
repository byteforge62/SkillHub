export const VISUAL_HISTORY_LIMIT = 50;

/**
 * Keep the last few scene snapshots so Undo can go back one change at a time.
 * The oldest snapshot is dropped once the limit is reached.
 */
export const pushVisualHistory = (
  past,
  snapshot,
  limit = VISUAL_HISTORY_LIMIT,
) => {
  if (snapshot == null) return past;
  const next = [...past, snapshot];
  return next.length > limit ? next.slice(next.length - limit) : next;
};

/**
 * Take the most recent snapshot off the stack and return it with the
 * remaining stack. An empty stack returns `previous: null`.
 */
export const popVisualHistory = (past) => {
  if (!past || past.length === 0) {
    return { previous: null, past: past || [] };
  }

  return {
    previous: past[past.length - 1],
    past: past.slice(0, -1),
  };
};
