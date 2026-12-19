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

/**
 * Step back one change. The current scene goes onto the redo stack so Redo
 * can bring it back. Returns null when there is nothing to undo.
 */
export const applyVisualUndo = (past, future, current) => {
  const result = popVisualHistory(past);
  if (result.previous == null) return null;
  return {
    next: result.previous,
    past: result.past,
    future: pushVisualHistory(future, current),
  };
};

/**
 * Step forward again after an Undo. The current scene goes back onto the undo
 * stack so Undo can go back to it. Returns null when there is nothing to redo.
 */
export const applyVisualRedo = (past, future, current) => {
  const result = popVisualHistory(future);
  if (result.previous == null) return null;
  return {
    next: result.previous,
    past: pushVisualHistory(past, current),
    future: result.past,
  };
};
