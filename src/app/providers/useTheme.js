import { useCallback, useEffect, useState } from "react";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectTheme, themeChanged } from "@/store/slices/themeSlice";

const systemPrefersDark = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-color-scheme: dark)").matches;

/**
 * Theme lives in Redux so the header toggle and the settings screen share one
 * value. This hook is the single place that touches the DOM attribute and
 * localStorage; components only read `theme` / `resolvedTheme` or call it.
 */
export const useTheme = () => {
  const dispatch = useAppDispatch();
  const theme = useAppSelector(selectTheme);
  const [systemDark, setSystemDark] = useState(systemPrefersDark);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (event) => setSystemDark(event.matches);

    // Listen even when an explicit theme is active: switching back to "system"
    // must resolve against the current OS setting, not a stale one.
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  const resolvedTheme =
    theme === "system" ? (systemDark ? "dark" : "light") : theme;

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", resolvedTheme);
  }, [resolvedTheme]);

  useEffect(() => {
    try {
      localStorage.setItem("theme", theme);
    } catch {
      /* private mode; the in-memory value still applies */
    }
  }, [theme]);

  const setTheme = useCallback(
    (nextTheme) => dispatch(themeChanged(nextTheme)),
    [dispatch],
  );

  return { theme, resolvedTheme, setTheme };
};

export default useTheme;
