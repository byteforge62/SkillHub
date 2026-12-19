import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import ENV from "@/app/config/env";
import apiClient, { getAccessToken } from "@/lib/axios";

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

const NOTIFICATIONS_KEY = ["notifications", "me"];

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
    const origin = ENV.SOCKET_URL;
    const token = getAccessToken();

    if (!origin || !token) return undefined;

    let socket;
    let handleNotification;
    let cancelled = false;

    import("socket.io-client").then(({ io }) => {
      if (cancelled) return;
      socket = io(origin, {
        auth: { token },
        transports: ["websocket"],
        reconnectionDelay: 1500,
        reconnectionDelayMax: 10000,
      });

      // Another device logged this session out. End it locally right away
      // instead of waiting for the next API call to fail.
      const handleSessionRevoked = () => {
        window.dispatchEvent(new Event("skillhub:session-expired"));
      };

      handleNotification = (notification) => {
        queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY });

        // A blocked sign-in from another device needs an immediate, visible
        // warning, not just a new row in the bell.
        if (notification?.type === "login_attempt") {
          toast.warning(
            notification.message ||
              "Someone tried to sign in to your account from another device.",
          );
        }
      };

      socket.on("notification:new", handleNotification);
      socket.on("session_revoked", handleSessionRevoked);
    });

    return () => {
      cancelled = true;
      if (socket) {
        if (handleNotification) socket.off("notification:new", handleNotification);
        socket.off("session_revoked");
        socket.disconnect();
      }
    };
  }, [queryClient]);
};

export default useNotificationRealtime;
