import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { io } from "socket.io-client";

import ENV from "@/app/config/env";
import { getAccessToken } from "@/features/auth/utils/tokenManager";

import { NOTIFICATIONS_KEY } from "./useNotifications";

/**
 * One socket for the signed-in user's notification room.
 *
 * The server joins every authenticated socket to its own user room, so no
 * subscription message is needed. Mounting this once in the workspace layout
 * keeps a live bell across pages without a socket per consumer.
 */
const socketOrigin = () => {
  const configured = ENV.SOCKET_URL || ENV.API_URL || "";

  return String(configured)
    .replace(/\/api\/?$/i, "")
    .replace(/\/+$/, "");
};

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
