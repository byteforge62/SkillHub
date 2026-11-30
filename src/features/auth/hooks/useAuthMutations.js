import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import apiClient from "@/lib/axios";

// The five auth mutations share one shape: POST a payload, toast the server
// message, then navigate (optionally carrying the email forward). Keeping them
// together makes that shared shape obvious; only the endpoint and destination
// differ.
export const useRegister = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async (payload) => (await apiClient.post("/user", payload)).data,
    onSuccess: ({ message, data }) => {
      toast.success(message);
      navigate("/verify-email", { state: { email: data.email } });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message ?? "Unable to register.");
    },
  });
};

export const useVerifyEmail = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async (payload) =>
      (await apiClient.post("/verify-email", payload)).data,
    onSuccess: ({ message }) => {
      toast.success(message);
      navigate("/login");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message ?? "Verification failed");
    },
  });
};

// Resending is intentionally local-only today: the caller passes the message to
// show. Kept exactly as it behaved before the merge.
export const useResendVerification = () =>
  useMutation({
    mutationFn: ({ message }) => {
      toast.success(message);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message ?? "Unable to resend OTP.");
    },
  });

export const useForgotPassword = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async (payload) =>
      (await apiClient.post("/forgot-password", payload)).data,
    onSuccess: ({ message, data }) => {
      toast.success(message);
      navigate("/verify-reset-otp", { state: { email: data.email } });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message ?? "Unable to send reset OTP.");
    },
  });
};

export const useVerifyResetOtp = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async (payload) =>
      (await apiClient.post("/verify-reset-otp", payload)).data,
    onSuccess: ({ message, data }) => {
      toast.success(message);
      navigate("/reset-password", { state: { email: data.email } });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message ?? "Invalid verification code.");
    },
  });
};

export const useResetPassword = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async (payload) =>
      (await apiClient.post("/reset-password", payload)).data,
    onSuccess: ({ message }) => {
      toast.success(message);
      navigate("/login");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message ?? "unable to reset password.");
    },
  });
};
