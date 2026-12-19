import test from "node:test";
import assert from "node:assert/strict";

import {
  VISUAL_MAX_ZOOM,
  VISUAL_MIN_ZOOM,
  clampVisualZoom,
  getWheelZoomLevel,
} from "./visualZoomUtils.js";

test("wheel up zooms the visual in and wheel down zooms it out", () => {
  assert.ok(getWheelZoomLevel(1, -100) > 1);
  assert.ok(getWheelZoomLevel(1, 100) < 1);
});

test("wheel zoom stops at the minimum and maximum limits", () => {
  assert.equal(getWheelZoomLevel(VISUAL_MIN_ZOOM, 100), VISUAL_MIN_ZOOM);
  assert.equal(getWheelZoomLevel(VISUAL_MAX_ZOOM, -100), VISUAL_MAX_ZOOM);
  assert.equal(clampVisualZoom(0.1), VISUAL_MIN_ZOOM);
  assert.equal(clampVisualZoom(9), VISUAL_MAX_ZOOM);
});

test("wheel zoom keeps two decimal places and a custom step", () => {
  assert.equal(getWheelZoomLevel(1, -100, 0.25), 1.25);
  assert.equal(getWheelZoomLevel(1.1, 100), 0.98);
});
