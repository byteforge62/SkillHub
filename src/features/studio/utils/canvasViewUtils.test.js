import assert from "node:assert/strict";
import test from "node:test";

import {
  MAX_ZOOM,
  MIN_ZOOM,
  PAN_STEP,
  ZOOM_STEP,
  getPanButtonOffset,
  getPanScroll,
  getScrollForZoom,
  getWheelZoom,
  getZoomFocus,
} from "./canvasViewUtils.js";

const closeTo = (actual, expected, epsilon = 0.0001) =>
  assert.ok(
    Math.abs(actual - expected) < epsilon,
    `expected ${actual} to be close to ${expected}`,
  );

test("wheel up zooms in, wheel down zooms out, and zoom stays in range", () => {
  assert.equal(getWheelZoom(1, -100), 1 + ZOOM_STEP);
  closeTo(getWheelZoom(1, 100), 1 - ZOOM_STEP);
  assert.equal(getWheelZoom(MAX_ZOOM, -100), MAX_ZOOM);
  assert.equal(getWheelZoom(MIN_ZOOM, 100), MIN_ZOOM);
});

test("zooming keeps the content point under the cursor in place", () => {
  const currentZoom = 1;
  const scrollLeft = 200;
  const scrollTop = 120;
  const viewportX = 300;
  const viewportY = 180;

  const beforeX = (viewportX + scrollLeft) / currentZoom;
  const beforeY = (viewportY + scrollTop) / currentZoom;

  const result = getZoomFocus({
    currentZoom,
    nextZoom: 1.4,
    scrollLeft,
    scrollTop,
    viewportX,
    viewportY,
  });

  assert.ok(result);
  const nextScroll = getScrollForZoom(result.focus, result.zoom);

  closeTo((viewportX + nextScroll.scrollLeft) / result.zoom, beforeX);
  closeTo((viewportY + nextScroll.scrollTop) / result.zoom, beforeY);
  closeTo(result.focus.contentX, beforeX);
  closeTo(result.focus.contentY, beforeY);
});

test("different cursor points give different scroll offsets for the same zoom", () => {
  const base = {
    currentZoom: 1,
    nextZoom: 1.5,
    scrollLeft: 100,
    scrollTop: 100,
  };

  const topLeft = getZoomFocus({ ...base, viewportX: 40, viewportY: 30 });
  const bottomRight = getZoomFocus({ ...base, viewportX: 500, viewportY: 360 });
  const topLeftScroll = getScrollForZoom(topLeft.focus, topLeft.zoom);
  const bottomRightScroll = getScrollForZoom(bottomRight.focus, bottomRight.zoom);

  assert.notEqual(topLeftScroll.scrollLeft, bottomRightScroll.scrollLeft);
  assert.notEqual(topLeftScroll.scrollTop, bottomRightScroll.scrollTop);
});

test("zooming past a limit does nothing", () => {
  assert.equal(
    getZoomFocus({
      currentZoom: MAX_ZOOM,
      nextZoom: 2,
      scrollLeft: 0,
      scrollTop: 0,
      viewportX: 100,
      viewportY: 100,
    }),
    null,
  );
});

test("dragging the background pans opposite to the pointer movement", () => {
  const panned = getPanScroll({
    startScrollLeft: 300,
    startScrollTop: 200,
    startX: 100,
    startY: 100,
    clientX: 150,
    clientY: 130,
  });

  assert.deepEqual(panned, { scrollLeft: 250, scrollTop: 170 });
});

test("pan buttons move the view in all four directions", () => {
  assert.deepEqual(getPanButtonOffset("up"), { dx: 0, dy: -PAN_STEP });
  assert.deepEqual(getPanButtonOffset("down"), { dx: 0, dy: PAN_STEP });
  assert.deepEqual(getPanButtonOffset("left"), { dx: -PAN_STEP, dy: 0 });
  assert.deepEqual(getPanButtonOffset("right"), { dx: PAN_STEP, dy: 0 });
  assert.deepEqual(getPanButtonOffset("up", 50), { dx: 0, dy: -50 });
  assert.deepEqual(getPanButtonOffset("unknown"), { dx: 0, dy: 0 });
});
