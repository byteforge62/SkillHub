import { useCallback, useEffect } from "react";

/**
 * SkillHub is a light-only product: every screen is drawn on the same warm
 * stock canvas with green ink. There is no dark palette to resolve, so this
 * hook writes the attribute the CSS expects and exposes the same shape the
 * rest of the app already reads (`theme`, `resolvedTheme`, `setTheme`).
 */
export const useTheme = () => {
  useEffect(() => {
    if (typeof window === "undefined") return;

    document.documentElement.setAttribute("data-theme", "light");
    document.documentElement.style.colorScheme = "light";

    try {
      // Clear a value saved by an older build that still offered dark mode.
      localStorage.setItem("theme", "light");
    } catch {
      /* private mode; the DOM attribute still applies */
    }
  }, []);

  // Kept for callers that still pass a theme through; the product stays light.
  const setTheme = useCallback(() => {}, []);

  return { theme: "light", resolvedTheme: "light", setTheme };
};

export default useTheme;
