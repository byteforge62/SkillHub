import { useCallback } from "react";
import { shallowEqual } from "react-redux";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchPreferences,
  resetPreferences,
  savePreference,
  selectPreferencesData,
  selectPreferencesError,
  selectPreferencesLoading,
  selectPreferencesSavedAt,
  selectPreferencesSaving,
  selectPreferencesStatus,
  selectPreferencesUserId,
  selectSaveError,
} from "@/store/slices/preferencesSlice";

import { useTheme } from "./useTheme";

/**
 * Backwards-compatible view of the preferences slice for screens that need
 * several settings at once (the settings form itself).
 *
 * `settings` is compared shallowly, so a save that only touches `savedAt` or
 * `saving` does not re-render this consumer. New code that needs a single
 * value should use `useAppSelector(selectPreference("key"))`.
 */
export const usePreferences = () => {
  const dispatch = useAppDispatch();
  const settings = useAppSelector(selectPreferencesData, shallowEqual);
  const status = useAppSelector(selectPreferencesStatus);
  const isLoading = useAppSelector(selectPreferencesLoading);
  const error = useAppSelector(selectPreferencesError);
  const isSaving = useAppSelector(selectPreferencesSaving);
  const saveError = useAppSelector(selectSaveError);
  const savedAt = useAppSelector(selectPreferencesSavedAt);
  const userId = useAppSelector(selectPreferencesUserId);
  const { setTheme } = useTheme();

  // Both actions swallow the rejection: the slice already stores `saveError`
  // and the switch has been rolled back, so an unhandled rejection here would
  // only add console noise.
  const updateSetting = useCallback(
    (key, value) => {
      dispatch(savePreference({ patch: { [key]: value } }))
        .unwrap()
        .catch(() => {});
    },
    [dispatch],
  );

  const updateTheme = useCallback(
    (nextTheme) => {
      // Apply immediately; the server copy converges in the background.
      setTheme(nextTheme);
      dispatch(savePreference({ patch: { theme: nextTheme } }))
        .unwrap()
        .catch(() => {});
    },
    [dispatch, setTheme],
  );

  const resetSettings = useCallback(() => {
    dispatch(resetPreferences())
      .unwrap()
      .catch(() => {});
  }, [dispatch]);

  const refetch = useCallback(() => {
    if (userId) dispatch(fetchPreferences(userId));
  }, [dispatch, userId]);

  return {
    settings,
    isLoading,
    isError: status === "failed",
    error,
    updateSetting,
    updateTheme,
    resetSettings,
    isSaving,
    saveError,
    savedAt,
    refetch,
  };
};

export default usePreferences;
