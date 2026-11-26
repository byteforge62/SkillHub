import { usePreferences } from "@/app/providers/usePreferences";

/**
 * Thin adapter over the preferences slice for the settings form, which needs
 * the whole object at once. Screens that read one value should use
 * `useAppSelector(selectPreference("key"))` directly instead of this hook.
 */
export const useProfileSettings = () => {
  const {
    settings,
    isLoading,
    isError,
    error,
    updateSetting,
    updateTheme,
    resetSettings,
    isSaving,
    saveError,
    savedAt,
    refetch,
  } = usePreferences();

  return {
    settings,
    isLoading,
    isError,
    error,
    updateSetting,
    updateTheme,
    resetSettings,
    isUpdating: isSaving,
    updateError: saveError,
    savedAt,
    refetch,
  };
};

export default useProfileSettings;
