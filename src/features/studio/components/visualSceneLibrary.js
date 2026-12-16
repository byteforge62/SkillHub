/**
 * Central store of pre-built 3D diagram bases.
 *
 * These diagrams are created once and shipped with the app. An author can
 * select one or several of them and merge them into a lesson's interactive
 * visual, instead of drawing every node by hand. Each entry exposes `id`,
 * `label`, `description` and a `build()` factory that returns a valid scene.
 */

const node = (id, label, category, x, y, hoverSummary, deepDetail, codeSnippet = "") => ({
  id,
  label,
  category,
  x,
  y,
  hoverSummary,
  deepDetail,
  codeSnippet,
});

const edge = (from, to, label, stepOrder) => ({ from, to, label, stepOrder });

const buildScene = (visualMode, title, nodes, edges) => ({
  visualMode,
  title,
  nodes,
  edges,
});

export const BASE_DIAGRAMS = [
  {
    id: "request-lifecycle",
    label: "Request lifecycle",
    description: "Browser to edge, API, cache and database, then back.",
    build: () =>
      buildScene("network-flow", "How a request reaches the database", [
        node("browser", "Browser", "client", 40, 40, "Where the user acts.", "Starts the request and owns the loading state.", "fetch('/api/lessons')"),
        node("edge", "CDN / edge", "server", 320, 40, "The first hop.", "Serves cached assets and forwards API calls."),
        node("api", "API server", "server", 40, 200, "Validates and answers.", "Runs the service layer and decides what is cacheable."),
        node("cache", "Cache", "queue", 320, 200, "Repeated reads are cheap.", "A hit answers in milliseconds; a miss falls through."),
        node("db", "Database", "database", 600, 200, "The source of truth.", "Returns rows plus a version so the cache can be invalidated."),
      ], [
        edge("browser", "edge", "HTTPS request", 1),
        edge("edge", "api", "Forwarded to the region", 2),
        edge("api", "cache", "Look for a cached response", 3),
        edge("cache", "db", "Miss: read the source", 4),
        edge("db", "api", "Rows plus a version", 5),
      ]),
  },
  {
    id: "render-pipeline",
    label: "Render pipeline",
    description: "Event, update, render, diff, commit and paint.",
    build: () =>
      buildScene("v8-runtime", "From a click to a painted frame", [
        node("handler", "Event handler", "client", 40, 40, "The user did something.", "Your handler runs on the call stack."),
        node("state", "setState", "client", 320, 40, "Schedules an update.", "React batches the update instead of rendering immediately."),
        node("render", "Render phase", "server", 600, 40, "Builds an element tree.", "Component functions run and must stay pure.", "<Card>{title}</Card>"),
        node("diff", "Reconciliation", "server", 600, 200, "Diffs the trees.", "Keys decide which nodes survive and keep their state."),
        node("commit", "Commit and paint", "client", 320, 200, "Writes the DOM.", "Only changed attributes reach the real DOM."),
      ], [
        edge("handler", "state", "Schedule an update", 1),
        edge("state", "render", "Re-render", 2),
        edge("render", "diff", "New element tree", 3),
        edge("diff", "commit", "Minimal DOM patch", 4),
      ]),
  },
  {
    id: "component-tree",
    label: "Component tree",
    description: "Mount point to page, list and leaf components.",
    build: () =>
      buildScene("dom-tree", "How the page is assembled", [
        node("html", "index.html", "client", 40, 40, "The parsed document.", "Contains one empty mount point."),
        node("root", "#root", "client", 320, 40, "Mount point.", "createRoot owns this element's children."),
        node("app", "<App />", "server", 600, 40, "The root component.", "Holds routing and providers."),
        node("list", "<LessonList />", "server", 600, 200, "Renders a collection.", "Maps data into children with stable keys."),
        node("card", "<LessonCard />", "server", 320, 200, "One row of the list.", "A leaf that takes props and renders markup."),
      ], [
        edge("html", "root", "Browser parses the document", 1),
        edge("root", "app", "createRoot mounts App", 2),
        edge("app", "list", "App renders children", 3),
        edge("list", "card", "One card per lesson", 4),
      ]),
  },
  {
    id: "test-run",
    label: "Test run",
    description: "Spec to runner, render, query, assertion and report.",
    build: () =>
      buildScene("custom-diagram", "What a test actually runs", [
        node("file", "Test file", "queue", 40, 40, "The spec you wrote.", "Reads as arrange, act, assert."),
        node("runner", "Test runner", "server", 320, 40, "Runs each test in isolation.", "Reports pass or fail with a diff."),
        node("render", "Render the subject", "client", 600, 40, "Exercise the real component.", "Render the smallest thing that proves the behaviour."),
        node("query", "Query by role", "client", 600, 200, "Find it as a user would.", "Accessible queries fail when the output is wrong."),
        node("assert", "Assertion", "server", 320, 200, "One reason to fail.", "A test that can fail twice tells you nothing."),
      ], [
        edge("file", "runner", "Collected by the runner", 1),
        edge("runner", "render", "Mount the subject", 2),
        edge("render", "query", "Find the element", 3),
        edge("query", "assert", "Assert the behaviour", 4),
      ]),
  },
  {
    id: "auth-flow",
    label: "Auth flow",
    description: "Login, token issue, refresh and revocation.",
    build: () =>
      buildScene("network-flow", "How a session is established", [
        node("user", "User", "client", 40, 40, "Enters credentials.", "Submits the login form."),
        node("auth", "Auth service", "server", 320, 40, "Verifies identity.", "Issues access and refresh tokens."),
        node("store", "Token store", "security", 600, 40, "Holds the session.", "Keeps the refresh token in an httpOnly cookie."),
        node("api", "Protected API", "server", 320, 200, "Checks the token.", "Validates the access token on each request."),
        node("db", "User store", "database", 600, 200, "Source of truth.", "Verifies password hash and token version."),
      ], [
        edge("user", "auth", "Credentials", 1),
        edge("auth", "store", "Refresh token", 2),
        edge("store", "api", "Access token", 3),
        edge("api", "db", "Lookup", 4),
      ]),
  },
  {
    id: "data-pipeline",
    label: "Data pipeline",
    description: "Ingest, transform, store and serve.",
    build: () =>
      buildScene("custom-diagram", "From event to answer", [
        node("source", "Event source", "client", 40, 40, "Where data begins.", "Emits events or user actions."),
        node("ingest", "Ingest", "server", 320, 40, "Accepts the event.", "Validates and enqueues the payload."),
        node("queue", "Queue", "queue", 600, 40, "Buffers work.", "Decouples producers from consumers."),
        node("worker", "Worker", "server", 600, 200, "Transforms data.", "Runs the processing logic."),
        node("store", "Data store", "database", 320, 200, "Persists results.", "The answer to later queries."),
      ], [
        edge("source", "ingest", "Event", 1),
        edge("ingest", "queue", "Enqueue", 2),
        edge("queue", "worker", "Dequeue", 3),
        edge("worker", "store", "Persist", 4),
      ]),
  },
  {
    id: "deploy-pipeline",
    label: "Deploy pipeline",
    description: "Build, test, image and release.",
    build: () =>
      buildScene("docker-pipeline", "From commit to production", [
        node("commit", "Commit", "client", 40, 40, "Code change.", "Triggers the pipeline."),
        node("build", "Build", "server", 320, 40, "Compile and bundle.", "Produces the artifact."),
        node("test", "Tests", "server", 600, 40, "Checks behaviour.", "Runs the test suite."),
        node("image", "Container image", "container", 600, 200, "Packages the app.", "Builds the Docker image."),
        node("release", "Release", "server", 320, 200, "Ships it.", "Deploys to the target environment."),
      ], [
        edge("commit", "build", "Trigger", 1),
        edge("build", "test", "Artifact", 2),
        edge("test", "image", "Pass", 3),
        edge("image", "release", "Push image", 4),
      ]),
  },
];

/**
 * Merge several base diagrams into one scene. Node ids are namespaced so
 * diagrams never collide, positions are offset so diagrams sit side by side,
 * and step orders are renumbered continuously.
 */
export const mergeDiagrams = (diagrams, existingScene = null) => {
  const base = existingScene
    ? { ...existingScene, nodes: [...(existingScene.nodes || [])], edges: [...(existingScene.edges || [])] }
    : { visualMode: diagrams[0]?.build().visualMode || "custom-diagram", title: "", nodes: [], edges: [] };

  let nodes = base.nodes;
  let edges = base.edges;
  let maxX = nodes.length ? Math.max(...nodes.map((n) => n.x)) : -120;

  for (const diagram of diagrams) {
    const scene = diagram.build();
    const idMap = new Map();
    const offsetX = maxX + 120;

    const newNodes = scene.nodes.map((n) => {
      const newId = `${diagram.id}__${n.id}`;
      idMap.set(n.id, newId);
      return { ...n, id: newId, x: n.x + offsetX };
    });

    nodes = [...nodes, ...newNodes];
    maxX = Math.max(maxX, ...newNodes.map((n) => n.x));

    const offsetStep = edges.length;
    const newEdges = scene.edges.map((e) => ({
      from: idMap.get(e.from),
      to: idMap.get(e.to),
      label: e.label,
      stepOrder: e.stepOrder + offsetStep,
    })).filter((e) => e.from && e.to);

    edges = [...edges, ...newEdges];
  }

  return {
    visualMode: base.visualMode,
    title: base.title || (diagrams[0]?.build().title ?? "Combined visual"),
    nodes,
    edges,
  };
};

export default BASE_DIAGRAMS;
