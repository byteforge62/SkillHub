export const MIN_ZOOM = 0.5;
export const MAX_ZOOM = 1.5;
export const ZOOM_STEP = 0.1;
export const PAN_STEP = 140;

export const clampZoom = (value) =>
  Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(value.toFixed(2))));

export const getWheelZoom = (currentZoom, deltaY) => {
  const direction = deltaY > 0 ? -1 : 1;
  return clampZoom(currentZoom + direction * ZOOM_STEP);
};

/**
 * Work out the content point under the cursor before zooming so the same
 * point can stay under the cursor after the zoom.
 */
export const getZoomFocus = ({
  currentZoom,
  nextZoom,
  scrollLeft,
  scrollTop,
  viewportX,
  viewportY,
}) => {
  const next = clampZoom(nextZoom);
  if (next === currentZoom) return null;

  return {
    zoom: next,
    focus: {
      contentX: (viewportX + scrollLeft) / currentZoom,
      contentY: (viewportY + scrollTop) / currentZoom,
      viewportX,
      viewportY,
    },
  };
};

export const getScrollForZoom = (focus, zoom) => ({
  scrollLeft: focus.contentX * zoom - focus.viewportX,
  scrollTop: focus.contentY * zoom - focus.viewportY,
});

export const getPanScroll = ({
  startScrollLeft,
  startScrollTop,
  startX,
  startY,
  clientX,
  clientY,
}) => ({
  scrollLeft: startScrollLeft - (clientX - startX),
  scrollTop: startScrollTop - (clientY - startY),
});

const PAN_DIRECTIONS = {
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 },
};

export const getPanButtonOffset = (direction, step = PAN_STEP) => {
  const vector = PAN_DIRECTIONS[direction];
  if (!vector) return { dx: 0, dy: 0 };
  return { dx: vector.dx * step, dy: vector.dy * step };
};
