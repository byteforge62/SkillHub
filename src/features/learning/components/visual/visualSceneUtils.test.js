import assert from "node:assert/strict";
import test from "node:test";
import {
  buildVisualSteps,
  categoryMeta,
  normalizeVisualScene,
  validateVisualScene,
} from "./visualSceneUtils.js";

const scene = {
  visualMode: "network-flow",
  title: "Request path",
  nodes: [
    {
      id: "node-1",
      label: "Client",
      category: "client",
      x: 0,
      y: 0,
      hoverSummary: "The browser starts the request.",
      deepDetail: "DNS then TLS then HTTP.",
    },
    {
      id: "node-2",
      label: "Server",
      category: "server",
      x: 240,
      y: 0,
      hoverSummary: "The API handles the call.",
      deepDetail: "Auth, routing, service layer.",
    },
  ],
  edges: [
    { from: "node-1", to: "node-2", label: "HTTPS", stepOrder: 2 },
    { from: "node-2", to: "node-1", label: "Response", stepOrder: 1 },
  ],
};

test("a lesson without a scene normalises to null", () => {
  assert.equal(normalizeVisualScene(null), null);
  assert.equal(normalizeVisualScene({ nodes: [] }), null);
});

test("stored fields are coerced into a render-safe scene", () => {
  const normalized = normalizeVisualScene({
    ...scene,
    nodes: [{ ...scene.nodes[0], x: "120", y: "45", codeSnippet: undefined }],
    edges: [],
  });

  assert.equal(normalized.nodes[0].x, 120);
  assert.equal(normalized.nodes[0].y, 45);
  assert.equal(normalized.nodes[0].codeSnippet, "");
});

test("unknown categories and modes fall back instead of crashing", () => {
  const normalized = normalizeVisualScene({
    ...scene,
    visualMode: "nope",
    nodes: [{ ...scene.nodes[0], category: "mainframe" }],
    edges: [],
  });

  assert.equal(normalized.visualMode, "custom-diagram");
  assert.equal(normalized.nodes[0].category, "server");
  assert.equal(categoryMeta("mainframe").label, "Node");
});

test("edges that reference missing nodes are dropped", () => {
  const normalized = normalizeVisualScene({
    ...scene,
    edges: [{ from: "node-1", to: "ghost", label: "Broken", stepOrder: 1 }],
  });

  assert.equal(normalized.edges.length, 0);
});

test("steps are ordered by their authored step order", () => {
  const steps = buildVisualSteps(scene);

  assert.equal(steps.length, 2);
  assert.equal(steps[0].edge.label, "Response");
  assert.equal(steps[0].from.label, "Server");
  assert.equal(steps[1].edge.label, "HTTPS");
});

test("a complete scene validates", () => {
  assert.equal(validateVisualScene(scene), null);
});

test("missing deep detail is reported", () => {
  const message = validateVisualScene({
    ...scene,
    nodes: [{ ...scene.nodes[0], deepDetail: "" }],
    edges: [],
  });

  assert.match(message, /deep detail/);
});

test("connections to missing nodes are reported", () => {
  const message = validateVisualScene({
    ...scene,
    edges: [{ from: "node-1", to: "ghost", stepOrder: 1 }],
  });

  assert.match(message, /doesn't exist/);
});

test("duplicate node ids are reported", () => {
  const message = validateVisualScene({
    ...scene,
    nodes: [scene.nodes[0], { ...scene.nodes[1], id: "node-1" }],
    edges: [],
  });

  assert.match(message, /unique id/);
});

test("more than 30 nodes are rejected", () => {
  const nodes = Array.from({ length: 31 }, (_, index) => ({
    ...scene.nodes[0],
    id: `node-${index + 1}`,
  }));

  assert.match(validateVisualScene({ ...scene, nodes, edges: [] }), /at most 30 nodes/);
});

test("more than 50 connections are rejected", () => {
  const edges = Array.from({ length: 51 }, (_, index) => ({
    from: "node-1",
    to: "node-2",
    label: `Step ${index + 1}`,
    stepOrder: index + 1,
  }));

  assert.match(validateVisualScene({ ...scene, edges }), /at most 50 connections/);
});
