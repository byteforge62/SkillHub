import axios from "axios";

// Relative, not aliased, so the Node test runner can import this module.
import ENV from "../../app/config/env.js";

// The access token is short-lived and kept in memory for synchronous reads by
// the interceptors, with localStorage only as a reload fallback. The refresh
// token is deliberately absent here: it lives in an httpOnly cookie so page
// scripts (and any XSS) cannot read it.
const ACCESS_TOKEN_KEY = "skillhub-access-token";

let accessToken =
  typeof localStorage === "undefined"
    ? null
    : localStorage.getItem(ACCESS_TOKEN_KEY);

export const setAccessToken = (token) => {
  accessToken = token;
  localStorage.setItem(ACCESS_TOKEN_KEY, token);
};

export const getAccessToken = () => accessToken;

export const clearAccessToken = () => {
  accessToken = null;
  localStorage.removeItem(ACCESS_TOKEN_KEY);
};

export const initializeAccessToken = () => {
  accessToken = localStorage.getItem(ACCESS_TOKEN_KEY);
};

// The listener in app/providers/SessionExpiryListener ends the session: this
// module has no access to the store, the router or the query cache.
const SESSION_EXPIRED_EVENT = "skillhub:session-expired";

const announceSessionExpired = () => {
  clearAccessToken();

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
  }
};

// Single-flight refresh: if five requests 401 at once we must not fire five
// refreshes (each would rotate the session and four would be rejected). The
// first one refreshes and the rest wait in the queue.
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve(token);
    }
  });

  failedQueue = [];
};

export const setupResponseInterceptor = (client) => {
  client.interceptors.response.use(
    (response) => response,

    async (error) => {
      const originalRequest = error.config;

      // `_retry` stops a request from looping forever, and the refresh route is
      // excluded so a failed refresh doesn't try to refresh itself.
      if (
        error.response?.status !== 401 ||
        originalRequest?.url?.includes("/refresh-token")
      ) {
        return Promise.reject(error);
      }

      // A guest has no session to refresh. Without this, every public request
      // would spend a refresh round-trip and announce an expiry.
      if (!getAccessToken()) {
        return Promise.reject(error);
      }

      // A retried request that is still unauthorised means the refreshed token
      // was rejected too; the session is over.
      if (originalRequest?._retry) {
        announceSessionExpired();
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((newAccessToken) => {
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

          return client(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const response = await client.post("/refresh-token");

        const newAccessToken = response.data.data.accessToken;

        setAccessToken(newAccessToken);

        processQueue(null, newAccessToken);

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        return client(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError);
        announceSessionExpired();

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    },
  );
};

const client = axios.create({
  baseURL: ENV.API_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

client.interceptors.request.use(
  (config) => {
    const token = getAccessToken();

    if (token) {
      config.headers.Authorization = "Bearer " + token;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

setupResponseInterceptor(client);

export default client;
