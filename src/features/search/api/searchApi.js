import apiClient from "@/lib/axios";

export const searchContent = async ({ q, type = "all", limit = 10 }) => {
  const response = await apiClient.get("/search", {
    params: { q, type, limit },
  });

  return response.data;
};
