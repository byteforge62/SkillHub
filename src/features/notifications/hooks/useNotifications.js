import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  getMyNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../api/notificationApi";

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
