import apiClient from "@/lib/axios";

export const getMyNotifications = async () => {
  const response = await apiClient.get("/notifications");
  return response.data;
};

export const markNotificationRead = async (notificationId) => {
  const response = await apiClient.patch(`/notifications/${notificationId}/read`);
  return response.data;
};

export const markAllNotificationsRead = async () => {
  const response = await apiClient.patch("/notifications/read-all");
  return response.data;
};

export const getActivityFeed = async (params = {}) => {
  const response = await apiClient.get("/activities/feed", { params });
  return response.data;
};
