import { Navigate, Outlet, useLocation } from "react-router-dom";

import useCurrentUser from "@/features/auth/hooks/useCurrentUser";
import { PreferencesProvider } from "@/app/providers/PreferencesProvider";

// Preferences are mounted inside the guard, not at the app root: they read the
// signed-in user's settings, so mounting them for logged-out pages would fetch
// (and 401) for no reason.
const ProtectedRoute = () => {
  const location = useLocation();

  const {
    data: user,
    isLoading,
  } = useCurrentUser();

  if (isLoading) {
    return null;
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  return (
    <PreferencesProvider>
      <Outlet />
    </PreferencesProvider>
  );
};

export default ProtectedRoute;