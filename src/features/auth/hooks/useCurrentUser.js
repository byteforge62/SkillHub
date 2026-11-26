import { useEffect } from "react";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchCurrentUser,
  selectAuthError,
  selectAuthStatus,
  selectCurrentUser,
} from "@/store/slices/authSlice";

/**
 * Session access for the whole app. The shape matches the previous
 * React Query hook so guards, header and settings did not need to change.
 *
 * The thunk guards against duplicate requests, so every mounted consumer can
 * call this safely.
 */
const useCurrentUser = () => {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const status = useAppSelector(selectAuthStatus);
  const error = useAppSelector(selectAuthError);

  useEffect(() => {
    dispatch(fetchCurrentUser());
  }, [dispatch]);

  return {
    data: user,
    isLoading: status === "idle" || status === "loading",
    isError: status === "failed",
    error,
    refetch: () => dispatch(fetchCurrentUser()),
  };
};

export default useCurrentUser;
