import assert from "node:assert/strict";
import test from "node:test";

import {
  INSPECTOR_DEFAULT_WIDTH,
  INSPECTOR_MAX_WIDTH,
  INSPECTOR_MIN_WIDTH,
  getInspectorMaxWidth,
  getInspectorWidth,
} from "./panelResize.js";

test("the default edit panel width sits inside the allowed range", () => {
  assert.ok(INSPECTOR_DEFAULT_WIDTH >= INSPECTOR_MIN_WIDTH);
  assert.ok(INSPECTOR_DEFAULT_WIDTH <= INSPECTOR_MAX_WIDTH);
});

test("the panel width follows the divider pointer", () => {
  assert.equal(
    getInspectorWidth({ bodyWidth: 1400, bodyRight: 1400, clientX: 900 }),
    500,
  );
  assert.equal(
    getInspectorWidth({ bodyWidth: 1400, bodyRight: 1400, clientX: 720 }),
    680,
  );
});

test("the panel stays inside the minimum and maximum width", () => {
  assert.equal(
    getInspectorWidth({ bodyWidth: 1400, bodyRight: 1400, clientX: 1380 }),
    INSPECTOR_MIN_WIDTH,
  );
  assert.equal(
    getInspectorWidth({ bodyWidth: 1400, bodyRight: 1400, clientX: 100 }),
    INSPECTOR_MAX_WIDTH,
  );
});

test("the panel leaves room for the canvas on smaller workspaces", () => {
  assert.equal(getInspectorMaxWidth(900), 580);
  assert.equal(
    getInspectorWidth({ bodyWidth: 900, bodyRight: 900, clientX: 200 }),
    580,
  );
});

test("the max width never drops below the minimum width", () => {
  assert.equal(getInspectorMaxWidth(400), INSPECTOR_MIN_WIDTH);
});
