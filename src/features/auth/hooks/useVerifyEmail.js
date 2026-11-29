import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import apiClient from "@/lib/axios";

const useVerifyEmail = () => {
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

export default useVerifyEmail;
