import test from "node:test";
import assert from "node:assert/strict";

import {
  applyVisualRedo,
  applyVisualUndo,
  popVisualHistory,
  pushVisualHistory,
} from "./visualHistoryUtils.js";

test("pushing snapshots keeps them in order", () => {
  let past = [];
  past = pushVisualHistory(past, { edges: [] });
  past = pushVisualHistory(past, { edges: ["wrong"] });

  assert.equal(past.length, 2);
  assert.deepEqual(past[0], { edges: [] });
  assert.deepEqual(past[1], { edges: ["wrong"] });
});

test("popping returns the last snapshot and removes it from the stack", () => {
  const past = [{ id: "a" }, { id: "b" }];
  const result = popVisualHistory(past);

  assert.deepEqual(result.previous, { id: "b" });
  assert.equal(result.past.length, 1);
  assert.deepEqual(result.past[0], { id: "a" });
  assert.equal(past.length, 2);
});

test("popping an empty stack returns no previous scene", () => {
  assert.deepEqual(popVisualHistory([]), { previous: null, past: [] });
  assert.deepEqual(popVisualHistory(null), { previous: null, past: [] });
});

test("history keeps only the newest snapshots up to the limit", () => {
  let past = [];
  for (let index = 1; index <= 5; index += 1) {
    past = pushVisualHistory(past, { step: index }, 3);
  }

  assert.deepEqual(
    past.map((entry) => entry.step),
    [3, 4, 5],
  );
});

test("undo moves the current scene onto the redo stack", () => {
  const step = applyVisualUndo([{ id: "before" }], [], { id: "now" });

  assert.deepEqual(step.next, { id: "before" });
  assert.deepEqual(step.past, []);
  assert.deepEqual(step.future, [{ id: "now" }]);
});

test("redo brings the undone scene back and puts the current one on the undo stack", () => {
  const undone = applyVisualUndo([{ id: "before" }], [], { id: "now" });
  const redone = applyVisualRedo(undone.past, undone.future, undone.next);

  assert.deepEqual(redone.next, { id: "now" });
  assert.deepEqual(redone.past, [{ id: "before" }]);
  assert.deepEqual(redone.future, []);
});

test("undo and redo return null on empty stacks", () => {
  assert.equal(applyVisualUndo([], [], { id: "now" }), null);
  assert.equal(applyVisualRedo([], [], { id: "now" }), null);
});
