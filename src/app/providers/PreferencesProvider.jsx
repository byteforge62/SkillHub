import { useEffect } from "react";
import { shallowEqual } from "react-redux";

import useCurrentUser from "@/features/auth/hooks/useCurrentUser";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchPreferences,
  preferencesCleared,
  selectAppearancePreferences,
} from "@/store/slices/preferencesSlice";

import { useTheme } from "./useTheme";

const applyDomPreferences = (settings) => {
  if (typeof document === "undefined") return;

  const root = document.documentElement;
  root.setAttribute("data-font", settings.fontScale || "md");
  root.setAttribute("data-compact", String(Boolean(settings.compactMode)));
  root.setAttribute("data-animations", String(settings.animationsEnabled !== false));
  root.setAttribute("data-sidebar", settings.sidebarCompact ? "compact" : "full");

  try {
    localStorage.setItem("compactMode", String(Boolean(settings.compactMode)));
    localStorage.setItem("animationsEnabled", String(settings.animationsEnabled !== false));
    localStorage.setItem("fontScale", settings.fontScale || "md");
    localStorage.setItem("sidebarCompact", String(Boolean(settings.sidebarCompact)));
  } catch {
    /* storage can be unavailable in private mode; preferences still apply */
  }
};

/**
 * Bridges the signed-in account to the preferences slice: loads once per user,
 * clears on sign-out, and mirrors the appearance subset onto <html>.
 *
 * There is no context here. Components read the store directly (or through
 * usePreferences), which is what keeps one setting change from re-rendering
 * every screen that reads any preference.
 */
export const PreferencesProvider = ({ children }) => {
  const dispatch = useAppDispatch();
  const { data: user } = useCurrentUser();
  // Login responses identify the account as `id`; /user/me uses `_id`.
  const userId = user?._id || user?.id;
  const { theme, setTheme } = useTheme();
  const appearance = useAppSelector(selectAppearancePreferences, shallowEqual);

  useEffect(() => {
    if (userId) {
      dispatch(fetchPreferences(userId));
    } else {
      // Signing out must not leave the previous account's preferences (or the
      // cached "saved" state) visible to the next user in the same tab.
      dispatch(preferencesCleared());
    }
  }, [dispatch, userId]);

  useEffect(() => {
    if (!userId) return;

    applyDomPreferences(appearance);

    if (appearance.theme && appearance.theme !== theme) {
      setTheme(appearance.theme);
    }
  }, [userId, appearance, theme, setTheme]);

  return children;
};

export default PreferencesProvider;
