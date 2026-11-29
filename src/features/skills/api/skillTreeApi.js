import apiClient from "@/lib/axios";

export const getSkillTree = async () => {
  const response = await apiClient.get("/skills/tree");
  return response.data;
};
