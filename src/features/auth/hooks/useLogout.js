import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logoutUser, selectAuthPending } from "@/store/slices/authSlice";
import { preferencesCleared } from "@/store/slices/preferencesSlice";

const useLogout = () => {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const isPending = useAppSelector(selectAuthPending);

  const finish = useCallback(
    (message, tone) => {
      // Everything cached is account-scoped. Clearing it here stops the next
      // account in this tab from seeing the previous one's courses or drafts.
      queryClient.clear();
      dispatch(preferencesCleared());

      if (tone === "error") {
        toast.error(message || "Logout failed. Please try again.");
      } else {
        toast.success(message || "Logged out successfully.");
      }

      navigate("/login", { replace: true });
    },
    [dispatch, navigate, queryClient],
  );

  const mutate = useCallback(() => {
    dispatch(logoutUser())
      .unwrap()
      .then((message) => finish(message, "success"))
      .catch((message) => finish(message, "error"));
  }, [dispatch, finish]);

  return { mutate, isPending };
};

export default useLogout;
