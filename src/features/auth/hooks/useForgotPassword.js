import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import apiClient from "@/lib/axios";

const useForgotPassword = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async (payload) =>
      (await apiClient.post("/forgot-password", payload)).data,

    onSuccess: ({ message, data }) => {
      toast.success(message);
      navigate("/verify-reset-otp", {
        state: {
          email: data.email,
        },
      });
    },

    onError: (error) => {
      toast.error(error.response?.data?.message ?? "Unable to send reset OTP.");
    },
  });
};

export default useForgotPassword;
