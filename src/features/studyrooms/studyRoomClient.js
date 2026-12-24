import { useCallback, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

import ENV from "@/app/config/env";
import apiClient, { getAccessToken } from "@/lib/axios";

/** "Closes in 1h 24m" from the room's time limit. */
export const closingLabel = (expiresAt, now = Date.now()) => {
  if (!expiresAt) return null;

  const remaining = new Date(expiresAt).getTime() - now;
  if (remaining <= 0) return "Closing now";

  const minutes = Math.ceil(remaining / 60000);
  if (minutes < 60) return `Closes in ${minutes}m`;

  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest > 0 ? `Closes in ${hours}h ${rest}m` : `Closes in ${hours}h`;
};

export const getStudyRooms = async () => {
  const response = await apiClient.get("/study-rooms");
  return response.data;
};

export const getStudyRoom = async (roomId) => {
  const response = await apiClient.get(`/study-rooms/${roomId}`);
  return response.data;
};

export const createStudyRoom = async (payload) => {
  const response = await apiClient.post("/study-rooms", payload);
  return response.data;
};

export const joinStudyRoom = async (roomId) => {
  const response = await apiClient.post(`/study-rooms/${roomId}/join`);
  return response.data;
};

/**
 * Live transport for one study room. The server persists the note before
 * broadcasting, so a reconnect only needs to refetch the room. Callbacks live
 * in a ref so a re-render cannot drop an event already in flight.
 */
export const useStudyRoomRealtime = ({
  roomId,
  enabled = true,
  onNote,
  onNoteConflict,
  onNoteRejected,
  onPresence,
  onCursor,
  onReconnect,
  onEnded,
  onError,
} = {}) => {
  // idle → not in a room, connecting → first attempt, live → connected,
  // reconnecting → a live session dropped, offline → no socket (no token, no
  // origin, or the first attempt failed and is being retried in the background).
  const [socketStatus, setSocketStatus] = useState("connecting");
  const socketRef = useRef(null);
  const callbacksRef = useRef({});

  // Without an origin or a token no socket is ever created, which is not the
  // same thing as a connection that dropped, so it is reported separately.
  const hasSocketConfig = Boolean(ENV.SOCKET_URL && getAccessToken());
  const status = !roomId || !enabled
    ? "idle"
    : hasSocketConfig
      ? socketStatus
      : "offline";

  useEffect(() => {
    callbacksRef.current = {
      onNote,
      onNoteConflict,
      onNoteRejected,
      onPresence,
      onCursor,
      onReconnect,
      onEnded,
      onError,
    };
  });

  useEffect(() => {
    if (!roomId || !enabled) return undefined;

    const origin = ENV.SOCKET_URL;
    const token = getAccessToken();

    if (!origin || !token) return undefined;

    const socket = io(origin, {
      auth: { token },
      // Socket.IO's default transports start on HTTP polling and upgrade to a
      // websocket. Forcing websocket-only turns a blocked upgrade (proxies,
      // hotel and office networks) into an endless reconnect loop.
      reconnectionDelay: 1000,
      reconnectionDelayMax: 8000,
    });

    socketRef.current = socket;
    let hasConnected = false;

    const handleConnect = () => {
      socket.emit("study_room:join", { roomId });
      setSocketStatus("live");

      if (hasConnected) callbacksRef.current.onReconnect?.();
      hasConnected = true;
    };

    // A session that was live and dropped is reconnecting; a first attempt that
    // has not succeeded yet is reported as offline rather than "Reconnecting…"
    // for minutes on end.
    const handleDisconnect = () =>
      setSocketStatus(hasConnected ? "reconnecting" : "offline");

    const noteListener = (payload) => callbacksRef.current.onNote?.(payload ?? {});
    const noteConflictListener = (payload) =>
      callbacksRef.current.onNoteConflict?.(payload ?? {});
    const noteRejectedListener = (payload) =>
      callbacksRef.current.onNoteRejected?.(payload ?? {});
    const presenceListener = (payload) =>
      callbacksRef.current.onPresence?.(payload ?? {});
    const cursorListener = (payload) =>
      callbacksRef.current.onCursor?.(payload ?? {});
    const errorListener = (payload) =>
      callbacksRef.current.onError?.(
        typeof payload === "string" ? payload : payload?.message,
      );
    const endedListener = (payload) =>
      callbacksRef.current.onEnded?.(payload ?? {});

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleDisconnect);
    socket.on("study_room:note", noteListener);
    socket.on("study_room:note:conflict", noteConflictListener);
    socket.on("study_room:note:rejected", noteRejectedListener);
    socket.on("study_room:presence", presenceListener);
    socket.on("study_room:cursor", cursorListener);
    socket.on("study_room:ended", endedListener);
    socket.on("error", errorListener);

    return () => {
      socket.emit("study_room:leave", { roomId });
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleDisconnect);
      socket.off("study_room:note", noteListener);
      socket.off("study_room:note:conflict", noteConflictListener);
      socket.off("study_room:note:rejected", noteRejectedListener);
      socket.off("study_room:presence", presenceListener);
      socket.off("study_room:cursor", cursorListener);
      socket.off("study_room:ended", endedListener);
      socket.off("error", errorListener);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [roomId, enabled]);

  const sendNote = useCallback(
    (note, noteVersion, clientId) => {
      socketRef.current?.emit("study_room:note", {
        roomId,
        note,
        noteVersion,
        clientId,
      });
    },
    [roomId],
  );

  const sendCursor = useCallback(
    (position) => {
      socketRef.current?.emit("study_room:cursor", { roomId, position });
    },
    [roomId],
  );

  return { connected: status === "live", status, sendNote, sendCursor };
};
