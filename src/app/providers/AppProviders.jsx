import { Provider } from "react-redux";

import store from "@/store";

import QueryProvider from "./QueryProvider";
import ThemeProvider from "./ThemeProvider";
import ToastProvider from "./ToastProvider";

const AppProviders = ({children}) => {
  // Appearance flags are mirrored onto <html> before the tree paints. Reading
  // them here (not in an effect) avoids a one-frame flash of the default theme
  // for someone who chose compact/dark mode.
  if (typeof window !== "undefined") {
    const animationsEnabled = localStorage.getItem("animationsEnabled");
    if (animationsEnabled !== null) {
      document.documentElement.setAttribute("data-animations", animationsEnabled);
    }
    const compactMode = localStorage.getItem("compactMode");
    if (compactMode !== null) {
      document.documentElement.setAttribute("data-compact", compactMode);
    }
  }

    // Redux is outermost: feature providers below may dispatch during their
    // first render/effect, and every component in the tree can subscribe.
    return (
        <Provider store={store}>
            <QueryProvider>
                <ThemeProvider>
                    {children}
                    <ToastProvider/>
                </ThemeProvider>
            </QueryProvider>
        </Provider>
    )
}

export default AppProviders;