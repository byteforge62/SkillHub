import { configureStore } from "@reduxjs/toolkit";

import authReducer from "./slices/authSlice";
import preferencesReducer from "./slices/preferencesSlice";
import themeReducer from "./slices/themeSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    preferences: preferencesReducer,
    theme: themeReducer,
  },
  // Redux DevTools in development only. The serializable check stays on: every
  // slice must hold plain data, which catches accidental Date/Error objects in
  // reducers early.
  devTools: import.meta.env.DEV,
});

/**
 * This project is JavaScript, so the usual TypeScript exports don't apply.
 * `RootState` and `AppDispatch` are documented here for editors that read
 * JSDoc, and the pre-typed hooks in ./hooks.js are the runtime equivalent.
 *
 * @typedef {ReturnType<typeof store.getState>} RootState
 * @typedef {typeof store.dispatch} AppDispatch
 */

export default store;
