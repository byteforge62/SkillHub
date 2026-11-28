import apiClient from "@/lib/axios";

export const getResources = async (params = {}) => {
  const response = await apiClient.get("/resources", { params });
  return response.data;
};

export const checkResourceDuplicates = async (payload) => {
  const response = await apiClient.post("/resources/duplicates", payload);
  return response.data;
};

export const createResource = async (payload) => {
  const response = await apiClient.post("/resources", payload);
  return response.data;
};
