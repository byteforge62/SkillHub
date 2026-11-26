import apiClient from "@/lib/axios";

export const getPlatformStats = async () => {
  const response = await apiClient.get("/platform/stats");
  return response.data.data;
};

export const getTools = async (params = {}) => {
  const response = await apiClient.get("/tools", { params });
  return response.data.data;
};

export const getLearnerSummary = async () => {
  const response = await apiClient.get("/platform/learner");
  return response.data.data;
};

export const toggleSprintTask = async (index) => {
  const response = await apiClient.patch("/platform/learner/sprint-tasks", {
    index,
  });
  return response.data.data;
};

export const subscribeNewsletter = async (email) => {
  const response = await apiClient.post("/platform/newsletter", {
    email,
    source: "footer",
  });
  return response.data;
};
