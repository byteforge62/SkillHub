/**
 * Ready-made diagrams for the studio library.
 *
 * Each preset is a complete scene (nodes, coordinates, ordered connections)
 * so an author can start from a working diagram, rename the parts to fit their
 * lesson and publish. The same scene drives both the 2D map and the 3D view.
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

export const VISUAL_PRESETS = [
  {
    id: "request-lifecycle",
    label: "Request lifecycle",
    description: "Browser to edge, API, cache and database, then back.",
    build: () => ({
      visualMode: "network-flow",
      title: "How a request reaches the database",
      nodes: [
        node("browser", "Browser", "client", 40, 40, "Where the user acts.", "Starts the request and owns the loading state.", "fetch('/api/lessons')"),
        node("edge", "CDN / edge", "server", 320, 40, "The first hop.", "Serves cached assets and forwards API calls."),
        node("api", "API server", "server", 40, 200, "Validates and answers.", "Runs the service layer and decides what is cacheable."),
        node("cache", "Cache", "queue", 320, 200, "Repeated reads are cheap.", "A hit answers in milliseconds; a miss falls through."),
        node("db", "Database", "database", 600, 200, "The source of truth.", "Returns rows plus a version so the cache can be invalidated."),
      ],
      edges: [
        edge("browser", "edge", "HTTPS request", 1),
        edge("edge", "api", "Forwarded to the region", 2),
        edge("api", "cache", "Look for a cached response", 3),
        edge("cache", "db", "Miss: read the source", 4),
        edge("db", "api", "Rows plus a version", 5),
      ],
    }),
  },
  {
    id: "render-pipeline",
    label: "Render pipeline",
    description: "Event, update, render, diff, commit and paint.",
    build: () => ({
      visualMode: "v8-runtime",
      title: "From a click to a painted frame",
      nodes: [
        node("handler", "Event handler", "client", 40, 40, "The user did something.", "Your handler runs on the call stack."),
        node("state", "setState", "client", 320, 40, "Schedules an update.", "React batches the update instead of rendering immediately."),
        node("render", "Render phase", "server", 600, 40, "Builds an element tree.", "Component functions run and must stay pure.", "<Card>{title}</Card>"),
        node("diff", "Reconciliation", "server", 600, 200, "Diffs the trees.", "Keys decide which nodes survive and keep their state."),
        node("commit", "Commit and paint", "client", 320, 200, "Writes the DOM.", "Only changed attributes reach the real DOM."),
      ],
      edges: [
        edge("handler", "state", "Schedule an update", 1),
        edge("state", "render", "Re-render", 2),
        edge("render", "diff", "New element tree", 3),
        edge("diff", "commit", "Minimal DOM patch", 4),
      ],
    }),
  },
  {
    id: "component-tree",
    label: "Component tree",
    description: "Mount point to page, list and leaf components.",
    build: () => ({
      visualMode: "dom-tree",
      title: "How the page is assembled",
      nodes: [
        node("html", "index.html", "client", 40, 40, "The parsed document.", "Contains one empty mount point."),
        node("root", "#root", "client", 320, 40, "Mount point.", "createRoot owns this element's children."),
        node("app", "<App />", "server", 600, 40, "The root component.", "Holds routing and providers."),
        node("list", "<LessonList />", "server", 600, 200, "Renders a collection.", "Maps data into children with stable keys."),
        node("card", "<LessonCard />", "server", 320, 200, "One row of the list.", "A leaf that takes props and renders markup."),
      ],
      edges: [
        edge("html", "root", "Browser parses the document", 1),
        edge("root", "app", "createRoot mounts App", 2),
        edge("app", "list", "App renders children", 3),
        edge("list", "card", "One card per lesson", 4),
      ],
    }),
  },
  {
    id: "test-run",
    label: "Test run",
    description: "Spec to runner, render, query, assertion and report.",
    build: () => ({
      visualMode: "custom-diagram",
      title: "What a test actually runs",
      nodes: [
        node("file", "Test file", "queue", 40, 40, "The spec you wrote.", "Reads as arrange, act, assert."),
        node("runner", "Test runner", "server", 320, 40, "Runs each test in isolation.", "Reports pass or fail with a diff."),
        node("render", "Render the subject", "client", 600, 40, "Exercise the real component.", "Render the smallest thing that proves the behaviour."),
        node("query", "Query by role", "client", 600, 200, "Find it as a user would.", "Accessible queries fail when the output is wrong."),
        node("assert", "Assertion", "server", 320, 200, "One reason to fail.", "A test that can fail twice tells you nothing."),
      ],
      edges: [
        edge("file", "runner", "Collected by the runner", 1),
        edge("runner", "render", "Mount the subject", 2),
        edge("render", "query", "Find the element", 3),
        edge("query", "assert", "Assert the behaviour", 4),
      ],
    }),
  },
];

export default VISUAL_PRESETS;
