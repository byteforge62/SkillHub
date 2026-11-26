import { Navigate, Outlet } from "react-router-dom";

import useCurrentUser from "@/features/auth/hooks/useCurrentUser";

// This guard is navigation only — it hides admin screens from the wrong role.
// Every admin API route re-checks the role server-side, so bypassing this in the
// client still gets a 403.
const AdminRoute = () => {
  const {
    data: user,
    isLoading,
  } = useCurrentUser();

  if (isLoading) {
    return null;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== "admin") {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};

export default AdminRoute;