import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
  getCurrentUserRequest,
  loginRequest,
  logoutRequest,
} from "@/features/auth/api/authApi";
import {
  clearAccessToken,
  setAccessToken,
} from "@/features/auth/utils/tokenManager";

// `idle` also means "signed out but not yet asked". Keeping it separate from
// `failed` lets the guard distinguish "still checking" from "rejected".
const initialState = {
  user: null,
  status: "idle", // idle | loading | succeeded | failed
  error: null,
  pending: false, // a login/logout request is in flight
};

const messageFrom = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

export const fetchCurrentUser = createAsyncThunk(
  "auth/fetchCurrentUser",
  async (_, { rejectWithValue }) => {
    try {
      return await getCurrentUserRequest();
    } catch (error) {
      return rejectWithValue(
        messageFrom(error, "Could not load your account."),
      );
    }
  },
  {
    // Several components call useCurrentUser on mount. Without this guard each
    // one would hit /user/me.
    condition: (_, { getState }) => getState().auth.status === "idle",
  },
);

export const loginUser = createAsyncThunk(
  "auth/login",
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await loginRequest(credentials);
      setAccessToken(response.data.accessToken);

      // The login payload identifies the account as `id`; /user/me uses `_id`.
      // Normalising here means every consumer sees one shape.
      return {
        user: {
          ...response.data.user,
          _id: response.data.user._id || response.data.user.id,
        },
        message: response.message,
      };
    } catch (error) {
      return rejectWithValue(
        messageFrom(error, "Unable to login. Please try again."),
      );
    }
  },
);

export const logoutUser = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      const response = await logoutRequest();
      return response.message || "Logged out successfully.";
    } catch (error) {
      // The local session is cleared either way; an expired cookie must not
      // trap the user in a signed-in shell.
      return rejectWithValue(
        messageFrom(error, "Logout failed. Please try again."),
      );
    } finally {
      clearAccessToken();
    }
  },
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    sessionCleared() {
      clearAccessToken();
      return initialState;
    },
    // Profile edits and avatar uploads return a partial user; merge it so the
    // header and guards see the change without refetching /user/me.
    userUpdated(state, action) {
      if (!state.user || !action.payload) return;
      state.user = { ...state.user, ...action.payload };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCurrentUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.user = action.payload;
      })
      .addCase(fetchCurrentUser.rejected, (state, action) => {
        state.status = "failed";
        state.user = null;
        state.error = action.payload;
      })
      .addCase(loginUser.pending, (state) => {
        state.pending = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.pending = false;
        state.status = "succeeded";
        state.user = action.payload.user;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.pending = false;
        state.error = action.payload;
      })
      .addCase(logoutUser.pending, (state) => {
        state.pending = true;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.pending = false;
        state.status = "idle";
        state.user = null;
      })
      .addCase(logoutUser.rejected, (state) => {
        state.pending = false;
        state.status = "idle";
        state.user = null;
      });
  },
});

export const { sessionCleared, userUpdated } = authSlice.actions;

export const selectCurrentUser = (state) => state.auth.user;
export const selectAuthStatus = (state) => state.auth.status;
export const selectAuthError = (state) => state.auth.error;
export const selectAuthPending = (state) => state.auth.pending;
export const selectIsAdmin = (state) => state.auth.user?.role === "admin";

export default authSlice.reducer;
