import { useEffect } from "react";
import { toast } from "sonner";

import router from "@/app/router/routes";
import { queryClient } from "@/lib/query";
import { useAppDispatch } from "@/store/hooks";
import { sessionCleared } from "@/store/slices/authSlice";
import { preferencesCleared } from "@/store/slices/preferencesSlice";

/**
 * The axios client cannot dispatch Redux actions or navigate, so a failed
 * refresh only announces the expiry. This listener is the one place that ends
 * the session: it clears the cached account, the query cache and the stored
 * preferences, then sends the user to the login screen.
 */
const SessionExpiryListener = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const handleExpiry = () => {
      dispatch(sessionCleared());
      dispatch(preferencesCleared());
      queryClient.clear();

      if (router.state.location.pathname !== "/login") {
        toast.error("Your session expired. Please sign in again.");
        router.navigate("/login", { replace: true });
      }
    };

    window.addEventListener("skillhub:session-expired", handleExpiry);
    return () =>
      window.removeEventListener("skillhub:session-expired", handleExpiry);
  }, [dispatch]);

  return null;
};

export default SessionExpiryListener;
