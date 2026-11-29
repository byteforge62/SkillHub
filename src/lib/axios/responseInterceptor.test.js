import assert from "node:assert/strict";
import test from "node:test";

// tokenManager reads localStorage when it is first imported, so the browser
// globals must exist before the module graph is loaded.
const createLocalStorage = () => {
  const store = new Map();

  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key),
  };
};

const expiredEvents = [];

globalThis.localStorage = createLocalStorage();
globalThis.window = {
  dispatchEvent: (event) => expiredEvents.push(event.type),
};

const { setupResponseInterceptor } = await import("./responseInterceptor.js");
const { clearAccessToken, getAccessToken, setAccessToken } = await import(
  "../../features/auth/utils/tokenManager.js"
);

const unauthorized = (config) => ({ config, response: { status: 401 } });

const createClient = ({ refreshError } = {}) => {
  let onRejected;

  const client = (config) =>
    new Promise((resolve) => resolve({ config, data: { ok: true } }));

  client.interceptors = {
    response: {
      use: (_onFulfilled, onRejectedHandler) => {
        onRejected = onRejectedHandler;
      },
    },
  };

  client.posts = [];
  client.post = async (url) => {
    client.posts.push(url);

    if (refreshError) throw refreshError;

    return { data: { data: { accessToken: "fresh-access-token" } } };
  };

  // Invokes the interceptor's rejection handler the way axios would.
  client.handle401 = (config) => onRejected(unauthorized(config));

  return client;
};

test("refreshes an expired access token and retries with the new one", async () => {
  setAccessToken("expired-access-token");
  const client = createClient();
  setupResponseInterceptor(client);

  const originalRequest = { url: "/user/me", headers: {} };
  const response = await client.handle401(originalRequest);

  assert.deepEqual(client.posts, ["/refresh-token"]);
  assert.equal(originalRequest.headers.Authorization, "Bearer fresh-access-token");
  assert.equal(getAccessToken(), "fresh-access-token");
  assert.equal(
    localStorage.getItem("skillhub-access-token"),
    "fresh-access-token",
  );
  assert.equal(response.config, originalRequest);
});

test("clears the session and announces expiry when the refresh fails", async () => {
  setAccessToken("expired-access-token");
  expiredEvents.length = 0;

  const refreshError = { response: { status: 401 } };
  const client = createClient({ refreshError });
  setupResponseInterceptor(client);

  await assert.rejects(
    client.handle401({ url: "/user/me", headers: {} }),
    (error) => error === refreshError,
  );

  assert.equal(getAccessToken(), null);
  assert.equal(localStorage.getItem("skillhub-access-token"), null);
  assert.deepEqual(expiredEvents, ["skillhub:session-expired"]);
});

test("does not attempt a refresh for a guest request", async () => {
  // The module keeps the token in memory, so clear it through the public API.
  clearAccessToken();
  expiredEvents.length = 0;

  const client = createClient();
  setupResponseInterceptor(client);

  await assert.rejects(client.handle401({ url: "/courses", headers: {} }));

  assert.deepEqual(client.posts, []);
  assert.deepEqual(expiredEvents, []);
});
