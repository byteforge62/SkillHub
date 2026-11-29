import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { io } from "socket.io-client";

import ENV from "@/app/config/env";
import { getAccessToken } from "@/features/auth/utils/tokenManager";
import apiClient from "@/lib/axios";

const getMyNotifications = async () => {
  const response = await apiClient.get("/notifications");
  return response.data;
};

const markNotificationRead = async (notificationId) => {
  const response = await apiClient.patch(`/notifications/${notificationId}/read`);
  return response.data;
};

const markAllNotificationsRead = async () => {
  const response = await apiClient.patch("/notifications/read-all");
  return response.data;
};

export const getActivityFeed = async (params = {}) => {
  const response = await apiClient.get("/activities/feed", { params });
  return response.data;
};

export const NOTIFICATIONS_KEY = ["notifications", "me"];

export const useNotifications = () => {
  const query = useQuery({
    queryKey: NOTIFICATIONS_KEY,
    queryFn: getMyNotifications,
    // Notifications are pushed over the socket and invalidated there; a short
    // staleness window only covers a dropped connection.
    staleTime: 30 * 1000,
  });

  const payload = query.data?.data;

  return {
    ...query,
    notifications: payload?.notifications || [],
    unreadCount: payload?.unreadCount || 0,
  };
};

export const useNotificationActions = () => {
  const queryClient = useQueryClient();
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY });

  const readMutation = useMutation({
    mutationFn: markNotificationRead,
    onSuccess: invalidate,
  });

  const readAllMutation = useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: invalidate,
  });

  return {
    markRead: readMutation.mutate,
    markAllRead: readAllMutation.mutate,
    markingAll: readAllMutation.isPending,
  };
};

const socketOrigin = () => {
  const configured = ENV.SOCKET_URL || ENV.API_URL || "";

  return String(configured)
    .replace(/\/api\/?$/i, "")
    .replace(/\/+$/, "");
};

/**
 * One socket for the signed-in user's notification room.
 *
 * The server joins every authenticated socket to its own user room, so no
 * subscription message is needed. Mounting this once in the workspace layout
 * keeps a live bell across pages without a socket per consumer.
 */
const useNotificationRealtime = () => {
  const queryClient = useQueryClient();

  useEffect(() => {
    const origin = socketOrigin();
    const token = getAccessToken();

    if (!origin || !token) return undefined;

    const socket = io(origin, {
      auth: { token },
      transports: ["websocket"],
      reconnectionDelay: 1500,
      reconnectionDelayMax: 10000,
    });

    const handleNotification = () => {
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY });
    };

    socket.on("notification:new", handleNotification);

    return () => {
      socket.off("notification:new", handleNotification);
      socket.disconnect();
    };
  }, [queryClient]);
};

export default useNotificationRealtime;
