import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { initializeAccessToken } from "@/features/auth/utils/tokenManager";
import { getDefaultHome } from "@/features/profile/api/profileApi";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  loginUser,
  selectAuthError,
  selectAuthPending,
} from "@/store/slices/authSlice";

const ALLOWED_HOMES = ["learning", "courses", "studio"];

const useLogin = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const isPending = useAppSelector(selectAuthPending);
  const error = useAppSelector(selectAuthError);

  // Preserve a token from a previous tab/session before the request goes out.
  initializeAccessToken();

  const mutate = useCallback(
    (values) => {
      dispatch(loginUser(values))
        .unwrap()
        .then(async ({ user, message }) => {
          toast.success(message);

          if (user.role === "admin") {
            navigate("/admin");
            return;
          }

          // Respect the account's landing page without blocking the redirect
          // on a slow settings request.
          const defaultHome = await getDefaultHome(user._id);
          navigate(
            ALLOWED_HOMES.includes(defaultHome) ? `/${defaultHome}` : "/dashboard",
          );
        })
        .catch((message) => {
          toast.error(message || "Unable to login. Please try again.");
        });
    },
    [dispatch, navigate],
  );

  return { mutate, isPending, error };
};

export default useLogin;
