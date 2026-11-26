import {
  createAsyncThunk,
  createSelector,
  createSlice,
} from "@reduxjs/toolkit";

import {
  getProfileSettings,
  resetProfileSettings,
  updateProfileSettings,
} from "@/features/profile/api/profileApi";

// Mirrors the backend defaults so the UI can render before the request lands
// and still look correct if it fails.
export const DEFAULT_SETTINGS = {
  profilePublic: false,
  showActivity: true,
  showProgress: true,
  allowCommunityMessages: true,
  theme: "light",
  animationsEnabled: true,
  compactMode: false,
  fontScale: "md",
  sidebarCompact: false,
  defaultHome: "dashboard",
  weeklyGoalMinutes: 180,
  autoplayNextLesson: true,
  notesAutosave: true,
  showLessonNotes: true,
  language: "English",
  timezone: "GMT",
  startWeekOnMonday: true,
  emailNotifications: true,
  pushNotifications: true,
  courseUpdates: true,
  achievementAlerts: true,
  weeklyDigest: true,
  dailyReminder: false,
  reminderTime: "18:00",
  communityReplies: true,
  marketingEmails: false,
};

const initialState = {
  data: DEFAULT_SETTINGS,
  status: "idle", // idle | loading | succeeded | failed
  error: null,
  saving: false,
  saveError: null,
  savedAt: null,
  userId: null,
};

const messageFrom = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

export const fetchPreferences = createAsyncThunk(
  "preferences/fetch",
  async (userId, { rejectWithValue }) => {
    try {
      const response = await getProfileSettings(userId);
      return response?.data ?? {};
    } catch (error) {
      return rejectWithValue(
        messageFrom(error, "Could not load your preferences."),
      );
    }
  },
  {
    // Guarded here as well as at the call site: the store should never fire a
    // request for an unknown user.
    condition: (userId) => Boolean(userId),
  },
);

/**
 * Applies the patch immediately, then persists it. If the request fails the
 * previous values are restored so a switch never stays visually "on" while the
 * server still has it off.
 */
export const savePreference = createAsyncThunk(
  "preferences/save",
  async ({ patch }, { dispatch, getState, rejectWithValue }) => {
    const { data, userId } = getState().preferences;
    const previous = Object.fromEntries(
      Object.keys(patch).map((key) => [key, data[key]]),
    );

    dispatch(preferencesPatched(patch));

    try {
      const response = await updateProfileSettings({ userId, settings: patch });
      return response?.data ?? null;
    } catch (error) {
      dispatch(preferencesPatched(previous));
      return rejectWithValue(
        messageFrom(error, "Could not save that preference."),
      );
    }
  },
  {
    condition: ({ patch }, { getState }) =>
      Boolean(getState().preferences.userId) &&
      Boolean(patch) &&
      Object.keys(patch).length > 0,
  },
);

export const resetPreferences = createAsyncThunk(
  "preferences/reset",
  async (_, { getState, rejectWithValue }) => {
    try {
      const response = await resetProfileSettings(getState().preferences.userId);
      return response?.data ?? {};
    } catch (error) {
      return rejectWithValue(
        messageFrom(error, "Could not reset your preferences."),
      );
    }
  },
  {
    condition: (_, { getState }) => Boolean(getState().preferences.userId),
  },
);

const preferencesSlice = createSlice({
  name: "preferences",
  initialState,
  reducers: {
    preferencesPatched(state, action) {
      Object.assign(state.data, action.payload);
    },
    preferencesCleared() {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPreferences.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchPreferences.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.data = { ...DEFAULT_SETTINGS, ...(action.payload || {}) };
        state.userId = action.meta.arg;
      })
      .addCase(fetchPreferences.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Could not load your preferences.";
      })
      .addCase(savePreference.pending, (state) => {
        state.saving = true;
        state.saveError = null;
      })
      .addCase(savePreference.fulfilled, (state, action) => {
        state.saving = false;
        // The API echoes the stored settings; trust it over the optimistic copy.
        if (action.payload) {
          state.data = { ...state.data, ...action.payload };
        }
        state.savedAt = Date.now();
      })
      .addCase(savePreference.rejected, (state, action) => {
        state.saving = false;
        state.saveError = action.payload ?? "Could not save that preference.";
      })
      .addCase(resetPreferences.pending, (state) => {
        state.saving = true;
        state.saveError = null;
      })
      .addCase(resetPreferences.fulfilled, (state, action) => {
        state.saving = false;
        state.data = { ...DEFAULT_SETTINGS, ...(action.payload || {}) };
        state.savedAt = Date.now();
      })
      .addCase(resetPreferences.rejected, (state, action) => {
        state.saving = false;
        state.saveError = action.payload ?? "Could not reset your preferences.";
      });
  },
});

export const { preferencesPatched, preferencesCleared } =
  preferencesSlice.actions;

// Selectors stay one field deep so a component only subscribes to what it
// renders. `selectPreference` is a stable factory: call it at module scope.
export const selectPreferencesState = (state) => state.preferences;
export const selectPreferencesData = (state) => state.preferences.data;
export const selectPreference = (key) => (state) =>
  state.preferences.data[key];

export const selectPreferencesStatus = (state) => state.preferences.status;
export const selectPreferencesLoading = (state) =>
  state.preferences.status === "idle" || state.preferences.status === "loading";
export const selectPreferencesError = (state) => state.preferences.error;
export const selectPreferencesSaving = (state) => state.preferences.saving;
export const selectSaveError = (state) => state.preferences.saveError;
export const selectPreferencesSavedAt = (state) => state.preferences.savedAt;
export const selectPreferencesUserId = (state) => state.preferences.userId;

const sameAppearance = (left, right) =>
  left.theme === right.theme &&
  left.fontScale === right.fontScale &&
  left.compactMode === right.compactMode &&
  left.animationsEnabled === right.animationsEnabled &&
  left.sidebarCompact === right.sidebarCompact;

/**
 * The five values applied to <html>. A custom result check keeps the object
 * reference stable when an unrelated preference is saved, so the effect that
 * writes DOM attributes does not run again.
 */
export const selectAppearancePreferences = createSelector(
  [selectPreferencesData],
  (data) => ({
    theme: data.theme,
    fontScale: data.fontScale,
    compactMode: data.compactMode,
    animationsEnabled: data.animationsEnabled,
    sidebarCompact: data.sidebarCompact,
  }),
  { memoizeOptions: { resultEqualityCheck: sameAppearance } },
);

// Derived value used by the dashboard. Input is a primitive, so this only
// recomputes when the goal itself changes.
export const selectWeeklyGoal = createSelector(
  [selectPreference("weeklyGoalMinutes")],
  (value) => {
    const minutes = Number(value) || 180;
    return {
      minutes,
      hours: Math.round((minutes / 60) * 10) / 10,
      perDay: Math.round(minutes / 5),
    };
  },
);

export default preferencesSlice.reducer;
