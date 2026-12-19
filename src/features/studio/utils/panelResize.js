export const INSPECTOR_DEFAULT_WIDTH = 520;
export const INSPECTOR_MIN_WIDTH = 340;
export const INSPECTOR_MAX_WIDTH = 800;
const MIN_CANVAS_WIDTH = 320;

export const getInspectorMaxWidth = (bodyWidth) =>
  Math.min(
    INSPECTOR_MAX_WIDTH,
    Math.max(INSPECTOR_MIN_WIDTH, bodyWidth - MIN_CANVAS_WIDTH),
  );

/**
 * The edit panel sits on the right side of the workspace. Its width is the
 * gap between the pointer and the right edge of the workspace, kept inside
 * the allowed limits.
 */
export const getInspectorWidth = ({ bodyWidth, bodyRight, clientX }) => {
  const maxWidth = getInspectorMaxWidth(bodyWidth);
  const desiredWidth = bodyRight - clientX;
  return Math.min(maxWidth, Math.max(INSPECTOR_MIN_WIDTH, desiredWidth));
};
