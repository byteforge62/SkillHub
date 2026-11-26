import { useTheme } from "./useTheme";

// Applies the stored theme on every route, including auth screens, and listens
// for OS appearance changes. There is no context: components call useTheme.
export const ThemeProvider = ({ children }) => {
  useTheme();
  return children;
};

export default ThemeProvider;
