import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import apiClient from "@/lib/axios";

const useRegister = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async (payload) => (await apiClient.post("/user", payload)).data,

    onSuccess: ({ message, data }) => {
      toast.success(message);

      navigate("/verify-email", {
        state: {
          email: data.email,
        },
      });
    },

    onError: (error) => {
      toast.error(error.response?.data?.message ?? "Unable to register.");
    },
  });
};

export default useRegister;
