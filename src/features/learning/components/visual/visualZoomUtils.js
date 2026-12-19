export const VISUAL_MIN_ZOOM = 0.6;
export const VISUAL_MAX_ZOOM = 3;
export const VISUAL_ZOOM_STEP = 0.12;

export const clampVisualZoom = (value) =>
  Math.min(VISUAL_MAX_ZOOM, Math.max(VISUAL_MIN_ZOOM, Number(value.toFixed(2))));

/**
 * Wheel up (negative deltaY) zooms in, wheel down zooms out. The result is
 * clamped to the visual zoom range so repeated wheel turns stop at the limits.
 */
export const getWheelZoomLevel = (currentZoom, deltaY, step = VISUAL_ZOOM_STEP) => {
  const direction = deltaY > 0 ? -1 : 1;
  return clampVisualZoom(currentZoom + direction * step);
};
