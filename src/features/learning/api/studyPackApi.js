import apiClient from "@/lib/axios";

export const generateStudyPack = async (payload) => {
  const response = await apiClient.post("/study-pack", payload);
  return response.data;
};
