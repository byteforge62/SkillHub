import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

import ENV from "@/app/config/env";
import { getAccessToken } from "@/features/auth/utils/tokenManager";

/**
 * Live updates for one community room.
 *
 * The server emits detailed events after it has written to MongoDB, so the
 * feed can be patched in place instead of refetched. A reconnect (missed
 * events) asks the caller to resync once; handlers are read from a ref so a
 * re-render never drops an in-flight event.
 */

const EVENTS = [
  "community:post:created",
  "community:post:updated",
  "community:post:deleted",
  "community:post:liked",
  "community:comment:created",
  "community:comment:deleted",
  "community:reply:created",
  "community:member:changed",
];

const socketOrigin = () => {
  const configured = ENV.SOCKET_URL || ENV.API_URL || "";

  return String(configured)
    .replace(/\/api\/?$/i, "")
    .replace(/\/+$/, "");
};

export const useCommunityRealtime = ({
  communityId,
  handlers,
  onReconnect,
} = {}) => {
  const [connected, setConnected] = useState(false);
  const handlersRef = useRef(handlers);
  const reconnectRef = useRef(onReconnect);

  // Keep the latest callbacks reachable from the socket listeners without
  // re-subscribing on every render.
  useEffect(() => {
    handlersRef.current = handlers;
    reconnectRef.current = onReconnect;
  });

  useEffect(() => {
    const origin = socketOrigin();
    const token = getAccessToken();

    if (!communityId || !origin || !token) return undefined;

    const socket = io(origin, {
      auth: { token },
      transports: ["websocket"],
      reconnectionDelay: 1000,
      reconnectionDelayMax: 8000,
    });

    let hasConnected = false;

    const listeners = EVENTS.map((event) => {
      const listener = (payload) => handlersRef.current?.[event]?.(payload ?? {});
      socket.on(event, listener);
      return [event, listener];
    });

    const handleConnect = () => {
      // The room name is validated server-side; the client only asks.
      socket.emit("join_community", { communityId });
      setConnected(true);

      if (hasConnected) reconnectRef.current?.();
      hasConnected = true;
    };

    const handleDisconnect = () => setConnected(false);

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleDisconnect);

    return () => {
      socket.emit("leave_community", { communityId });
      listeners.forEach(([event, listener]) => socket.off(event, listener));
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleDisconnect);
      socket.disconnect();
      setConnected(false);
    };
  }, [communityId]);

  return connected;
};

export default useCommunityRealtime;
