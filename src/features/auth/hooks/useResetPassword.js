import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import apiClient from "@/lib/axios";

const useResetPassword = () => {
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

export default useResetPassword;
