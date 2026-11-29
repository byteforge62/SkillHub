import { useCallback, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

import ENV from "@/app/config/env";
import { getAccessToken } from "@/features/auth/utils/tokenManager";

/**
 * Live transport for one study room.
 *
 * The server persists the note before broadcasting it, so a reconnect can
 * simply refetch the room. Handlers live in a ref: a re-render must not drop an
 * event that is already in flight.
 */

const socketOrigin = () => {
  const configured = ENV.SOCKET_URL || ENV.API_URL || "";

  return String(configured)
    .replace(/\/api\/?$/i, "")
    .replace(/\/+$/, "");
};

export const useStudyRoomRealtime = ({
  roomId,
  enabled = true,
  onNote,
  onNoteConflict,
  onNoteRejected,
  onPresence,
  onCursor,
  onReconnect,
  onError,
} = {}) => {
  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);
  const callbacksRef = useRef({});

  useEffect(() => {
    callbacksRef.current = {
      onNote,
      onNoteConflict,
      onNoteRejected,
      onPresence,
      onCursor,
      onReconnect,
      onError,
    };
  });

  useEffect(() => {
    if (!roomId || !enabled) return undefined;

    const origin = socketOrigin();
    const token = getAccessToken();

    if (!origin || !token) return undefined;

    const socket = io(origin, {
      auth: { token },
      transports: ["websocket"],
      reconnectionDelay: 1000,
      reconnectionDelayMax: 8000,
    });

    socketRef.current = socket;
    let hasConnected = false;

    const handleConnect = () => {
      socket.emit("study_room:join", { roomId });
      setConnected(true);

      if (hasConnected) callbacksRef.current.onReconnect?.();
      hasConnected = true;
    };

    const handleDisconnect = () => setConnected(false);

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

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleDisconnect);
    socket.on("study_room:note", noteListener);
    socket.on("study_room:note:conflict", noteConflictListener);
    socket.on("study_room:note:rejected", noteRejectedListener);
    socket.on("study_room:presence", presenceListener);
    socket.on("study_room:cursor", cursorListener);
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
      socket.off("error", errorListener);
      socket.disconnect();
      socketRef.current = null;
      setConnected(false);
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

  return { connected, sendNote, sendCursor };
};

export default useStudyRoomRealtime;
