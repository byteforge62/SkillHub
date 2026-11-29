import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import apiClient from "@/lib/axios";

const useVerifyResetOtp = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async (payload) =>
      (await apiClient.post("/verify-reset-otp", payload)).data,

    onSuccess: ({ message, data }) => {
      toast.success(message);

      navigate("/reset-password", {
        state: {
          email: data.email,
        },
      });
    },

    onError: (error) => {
      toast.error(error.response?.data?.message ?? "Invalid verification code.");
    },
  });
};

export default useVerifyResetOtp;
