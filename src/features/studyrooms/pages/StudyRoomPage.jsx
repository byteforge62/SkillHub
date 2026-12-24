import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowLeft, RefreshCw, Users, Wifi, WifiOff } from "lucide-react";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import useCurrentUser from "@/features/auth/hooks/useCurrentUser";

import {
  closingLabel,
  getStudyRoom,
  joinStudyRoom,
  useStudyRoomRealtime,
} from "../studyRoomClient";

const messageOf = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

const CONNECTION = {
  live: {
    label: "Live",
    className: "bg-sage/70 text-primary-strong",
    Icon: Wifi,
  },
  connecting: {
    label: "Connecting…",
    className: "bg-warning-soft/60 text-warning",
    Icon: WifiOff,
  },
  reconnecting: {
    label: "Reconnecting…",
    className: "bg-warning-soft/60 text-warning",
    Icon: WifiOff,
  },
  ended: {
    label: "Ended",
    className: "border border-line bg-background text-text-muted",
    Icon: WifiOff,
  },
  offline: {
    label: "Live sync off",
    className: "border border-line bg-background text-text-muted",
    Icon: WifiOff,
  },
};

const ConnectionBadge = ({ status }) => {
  const { label, className, Icon } = CONNECTION[status] || CONNECTION.offline;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium ${className}`}
    >
      <Icon size={12} aria-hidden="true" />
      {label}
    </span>
  );
};

const caretPosition = (element) => {
  const before = element.value.slice(0, element.selectionStart ?? 0);
  const lines = before.split("\n");

  return {
    line: lines.length - 1,
    column: lines[lines.length - 1].length,
  };
};

export const StudyRoomPage = () => {
  const { roomId } = useParams();
  const { data: user } = useCurrentUser();

  const roomQuery = useQuery({
    queryKey: ["study-room", roomId],
    queryFn: () => getStudyRoom(roomId),
    retry: false,
  });

  const joinMutation = useMutation({ mutationFn: joinStudyRoom });

  const [note, setNote] = useState("");
  const [syncState, setSyncState] = useState("saved");
  const [realtimeError, setRealtimeError] = useState("");
  const [remoteNotice, setRemoteNotice] = useState("");
  const [conflict, setConflict] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [cursors, setCursors] = useState({});
  const [endedReason, setEndedReason] = useState("");
  const [now, setNow] = useState(() => Date.now());

  const initializedRef = useRef(false);
  const sendTimerRef = useRef(null);
  const cursorSentAtRef = useRef(0);

  // Optimistic-concurrency bookkeeping. `noteVersionRef` is the version the
  // editor's text is based on, `lastSyncedNoteRef` is the last server-confirmed
  // text, and the in-flight/queued pair keeps saves serial so version numbers
  // never overtake each other.
  const noteRef = useRef("");
  const noteVersionRef = useRef(0);
  const lastSyncedNoteRef = useRef("");
  const inFlightRef = useRef(false);
  const queuedRef = useRef(false);
  const conflictRef = useRef(null);

  // Identifies this tab, not this account. The server echoes it back so a
  // second tab signed in as the same user treats the edit as remote.
  const clientIdRef = useRef(crypto.randomUUID());

  const room = roomQuery.data?.data;
  const status = roomQuery.error?.response?.status;
  const isMember = Boolean(room?.isMember);
  const refetchRoom = roomQuery.refetch;
  // The socket event is the fastest signal, but a refetch that gets 410 means
  // the same thing: the room is over, even while old data is still cached.
  const roomHasEnded = Boolean(endedReason) || status === 410;
  const closesInLabel = closingLabel(room?.expiresAt, now);

  useEffect(() => {
    if (!room) return;

    const serverNote = room.note || "";
    const serverVersion = room.noteVersion ?? 0;

    if (!initializedRef.current) {
      noteRef.current = serverNote;
      lastSyncedNoteRef.current = serverNote;
      noteVersionRef.current = serverVersion;
      setNote(serverNote);
      initializedRef.current = true;
      return;
    }

    if (serverVersion <= noteVersionRef.current) return;

    // A refetch (for example after a reconnect) can discover edits this tab
    // never received. Never replace unsaved text silently.
    if (noteRef.current !== lastSyncedNoteRef.current) {
      if (sendTimerRef.current) {
        clearTimeout(sendTimerRef.current);
        sendTimerRef.current = null;
      }

      const next = {
        note: serverNote,
        noteVersion: serverVersion,
        updatedBy: String(room.noteUpdatedBy || ""),
      };
      conflictRef.current = next;
      setConflict(next);
      setSyncState("conflict");
      return;
    }

    noteRef.current = serverNote;
    lastSyncedNoteRef.current = serverNote;
    noteVersionRef.current = serverVersion;
    setNote(serverNote);
  }, [room]);

  useEffect(
    () => () => {
      if (sendTimerRef.current) clearTimeout(sendTimerRef.current);
    },
    [],
  );

  const clearSendTimer = () => {
    if (sendTimerRef.current) {
      clearTimeout(sendTimerRef.current);
      sendTimerRef.current = null;
    }
  };

  const handleNoteEvent = (payload) => {
    setRealtimeError("");

    const version = Number(payload.noteVersion ?? 0);
    const isOwnEdit = payload.clientId
      ? payload.clientId === clientIdRef.current
      : String(payload.actorId) === String(user?._id);

    if (isOwnEdit) {
      // Our save was accepted; this echo is the authoritative version.
      noteVersionRef.current = version;
      lastSyncedNoteRef.current = payload.note ?? "";
      inFlightRef.current = false;
      setSyncState("saved");

      // An accepted write resolves any conflict it was based on.
      if (conflictRef.current && conflictRef.current.noteVersion <= version) {
        conflictRef.current = null;
        setConflict(null);
      }

      if (queuedRef.current) {
        queuedRef.current = false;
        flushNote();
      }
      return;
    }

    // Duplicate or late broadcasts must not replace a newer note.
    if (version <= noteVersionRef.current) return;

    // A partner's edit landed while this tab has unsaved text. Keep the text
    // and let the user choose instead of replacing it under them.
    if (noteRef.current !== lastSyncedNoteRef.current) {
      clearSendTimer();

      const next = {
        note: payload.note ?? "",
        noteVersion: version,
        updatedBy: payload.actorId,
      };
      conflictRef.current = next;
      setConflict(next);
      setSyncState("conflict");
      return;
    }

    noteRef.current = payload.note ?? "";
    lastSyncedNoteRef.current = noteRef.current;
    noteVersionRef.current = version;
    conflictRef.current = null;
    setConflict(null);
    setNote(noteRef.current);
    setSyncState("saved");
    setRemoteNotice("A study partner updated the note");
  };

  const handleNoteConflict = (payload) => {
    // The server refused a stale write; it sent us the current note instead.
    inFlightRef.current = false;
    queuedRef.current = false;
    setRealtimeError("");

    const version = Number(payload.noteVersion ?? 0);

    // A late conflict for a version already loaded is stale news: showing it
    // again after reload would demand a second resolution for nothing.
    if (version <= noteVersionRef.current) return;

    clearSendTimer();

    const next = {
      note: payload.note ?? "",
      noteVersion: version,
      updatedBy: payload.updatedBy,
    };
    conflictRef.current = next;
    setConflict(next);
    setSyncState("conflict");
  };

  const handleNoteRejected = (payload) => {
    // Rate-limited write: nothing was saved, so let the editor retry instead of
    // keeping a save stuck in flight. The text stays exactly as typed.
    inFlightRef.current = false;
    queuedRef.current = false;
    clearSendTimer();
    setRealtimeError(
      payload.message || "Your edit was not saved. Edit again to retry.",
    );

    if (!conflictRef.current) setSyncState("rejected");
  };

  const handleReloadLatest = () => {
    const latest = conflictRef.current;
    if (!latest) return;

    // Nothing typed before the conflict should reach the server after the user
    // chose to discard it.
    clearSendTimer();

    noteRef.current = latest.note;
    lastSyncedNoteRef.current = latest.note;
    noteVersionRef.current = latest.noteVersion;
    conflictRef.current = null;
    setConflict(null);
    setNote(latest.note);
    setSyncState("saved");
    setRemoteNotice("Loaded the latest version of the note");
  };

  const handleKeepMine = () => {
    const latest = conflictRef.current;
    if (!latest) return;

    clearSendTimer();

    // Start from the version we conflicted with so the intentional overwrite
    // is accepted; the text in the editor is what gets saved.
    noteVersionRef.current = latest.noteVersion;
    lastSyncedNoteRef.current = latest.note;
    conflictRef.current = null;
    setConflict(null);
    setRemoteNotice("");
    flushNote();
  };

  const handlePresence = (payload) => {
    setParticipants(payload.participants || []);
  };

  const handleCursor = (payload) => {
    if (!payload?.userId) return;

    setCursors((current) => ({
      ...current,
      [payload.userId]: {
        userId: payload.userId,
        name: payload.name,
        color: payload.color,
        position: payload.position,
      },
    }));

    setParticipants((current) =>
      current.map((participant) =>
        String(participant.userId) === String(payload.userId)
          ? { ...participant, position: payload.position }
          : participant,
      ),
    );
  };

  const {
    connected,
    status: connectionStatus,
    sendNote,
    sendCursor,
  } = useStudyRoomRealtime({
    roomId,
    enabled: Boolean(isMember),
    onNote: handleNoteEvent,
    onNoteConflict: handleNoteConflict,
    onNoteRejected: handleNoteRejected,
    onPresence: handlePresence,
    onCursor: handleCursor,
    onError: (message) => setRealtimeError(message || "Live sync failed"),
    onReconnect: () => roomQuery.refetch(),
    onEnded: (payload) => {
      setEndedReason(payload.reason || "ended");
      setRealtimeError("");
    },
  });

  // Recompute the closing time once a minute; the label is not a live clock.
  useEffect(() => {
    if (!room?.expiresAt) return undefined;

    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, [room?.expiresAt]);

  // When the limit is reached, ask the server once. A 410 answer closes the
  // editor even if the socket notice never arrived (for example, offline).
  useEffect(() => {
    if (!room?.expiresAt || roomHasEnded) return undefined;

    const remaining = new Date(room.expiresAt).getTime() - Date.now();
    if (remaining <= 0) {
      refetchRoom();
      return undefined;
    }

    const timer = setTimeout(() => refetchRoom(), remaining + 1500);
    return () => clearTimeout(timer);
  }, [room?.expiresAt, roomHasEnded, refetchRoom]);

  useEffect(() => {
    if (connected) return;

    // A dropped socket cannot deliver the echo that clears the in-flight flag,
    // so reset it; the reconnect refetch resolves any missed edit.
    inFlightRef.current = false;
    queuedRef.current = false;
  }, [connected]);

  const totalLines = useMemo(
    () => Math.max(1, String(note || "").split("\n").length),
    [note],
  );

  const remoteCursors = useMemo(
    () =>
      Object.values(cursors).filter(
        (cursor) => String(cursor.userId) !== String(user?._id),
      ),
    [cursors, user],
  );

  const flushNote = () => {
    if (conflictRef.current) return;

    // One write in flight at a time; otherwise two sends could carry the same
    // base version and the second would look like a stale edit.
    if (inFlightRef.current) {
      queuedRef.current = true;
      return;
    }

    inFlightRef.current = true;
    setSyncState("saving");
    sendNote(
      noteRef.current,
      noteVersionRef.current,
      clientIdRef.current,
    );
  };

  const handleChange = (event) => {
    const value = event.target.value;
    noteRef.current = value;
    setNote(value);
    setRemoteNotice("");

    if (conflictRef.current) {
      setSyncState("conflict");
      return;
    }

    setSyncState("saving");

    if (sendTimerRef.current) clearTimeout(sendTimerRef.current);

    // Coalesce keystrokes: one socket write per pause, not per character.
    sendTimerRef.current = setTimeout(flushNote, 400);
  };

  const handleCaret = (event) => {
    const now = Date.now();
    if (now - cursorSentAtRef.current < 200) return;
    cursorSentAtRef.current = now;
    sendCursor(caretPosition(event.target));
  };

  const handleJoin = async () => {
    try {
      await joinMutation.mutateAsync(roomId);
      initializedRef.current = false;
      await roomQuery.refetch();
    } catch {
      // The mutation error is rendered from joinMutation.error below.
    }
  };

  const course = room?.courseId;
  const courseId = typeof course === "object" ? course?._id : course;
  const courseTitle = typeof course === "object" ? course?.title : null;
  const safeCourseLink = courseId ? `/courses/${courseId}` : null;

  return (
    <div>
      <Link
        to="/rooms"
        className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-text-muted transition-colors hover:text-primary-strong"
      >
        <ArrowLeft size={13} aria-hidden="true" />
        All study rooms
      </Link>

      {roomQuery.isLoading && (
        <div className="mt-5 space-y-3" role="status">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-5 w-96" />
          <Skeleton className="h-[420px] rounded-[12px]" />
          <span className="sr-only">Loading the study room…</span>
        </div>
      )}

      {roomQuery.isError && status === 410 && (
        <Card className="mt-5">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em]">
            This study room has ended
          </h2>
          <p className="mt-1.5 text-[13px] leading-6 text-text-secondary">
            Rooms close two hours after they are created, and shortly after the
            last learner leaves. The shared note is kept with the room.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button as={Link} to="/rooms" size="sm">
              Open a new room
            </Button>
          </div>
        </Card>
      )}

      {roomQuery.isError && status !== 403 && status !== 410 && (
        <Card className="mt-5">
          <p className="text-[13px] leading-6 text-error" role="alert">
            {messageOf(
              roomQuery.error,
              status === 404
                ? "This study room does not exist."
                : "The study room could not be loaded.",
            )}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {status !== 404 && (
              <Button
                variant="secondary"
                size="sm"
                iconLeft={RefreshCw}
                onClick={() => roomQuery.refetch()}
              >
                Try again
              </Button>
            )}
            <Button as={Link} to="/rooms" size="sm" variant="ghost">
              Back to rooms
            </Button>
          </div>
        </Card>
      )}

      {roomQuery.isError && status === 403 && (
        <Card className="mt-5">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em]">
            This room is invitation-only
          </h2>
          <p className="mt-1.5 text-[13px] leading-6 text-text-secondary">
            Members can read and edit the shared note. Joining adds you to the
            room, and its note becomes visible.
          </p>

          {joinMutation.isError && (
            <p className="mt-3 text-[13px] leading-5 text-error" role="alert">
              {messageOf(joinMutation.error, "Could not join this room.")}
            </p>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              size="sm"
              loading={joinMutation.isPending}
              onClick={handleJoin}
            >
              Join this room
            </Button>
            <Button as={Link} to="/rooms" size="sm" variant="ghost">
              Browse rooms
            </Button>
          </div>
        </Card>
      )}

      {room && status !== 410 && (
        <>
          <PageHeader
            title={room.title}
            description={room.topic || "A shared note for this study session."}
            action={
              <ConnectionBadge status={roomHasEnded ? "ended" : connectionStatus} />
            }
          />

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12.5px] text-text-muted">
            <span className="inline-flex items-center gap-1.5">
              <Users size={13} aria-hidden="true" />
              {room.memberCount}/{room.capacity} learners
            </span>
            <span>Host: {room.host?.fullname || "A learner"}</span>
            {safeCourseLink && courseTitle && (
              <Link
                to={safeCourseLink}
                className="font-medium text-primary-strong hover:underline"
              >
                {courseTitle}
              </Link>
            )}
            {!roomHasEnded && closesInLabel && <span>{closesInLabel}</span>}
            <span>
              {roomHasEnded
                ? "Room ended · editing is closed"
                : syncState === "saving"
                  ? "Saving…"
                : syncState === "conflict"
                  ? "Not saved · resolve the conflict"
                  : syncState === "rejected"
                    ? "Not saved · edit again to retry"
                    : `${note.length} characters · saved`}
            </span>
          </div>

          {endedReason && (
            <div
              role="status"
              className="mt-4 rounded-[10px] border border-line bg-background px-3.5 py-3"
            >
              <p className="text-[13px] font-semibold text-text-primary">
                {endedReason === "expired"
                  ? "This room reached its two-hour limit"
                  : "This room closed when everyone left"}
              </p>
              <p className="mt-1 text-[12.5px] leading-5 text-text-secondary">
                The note is still saved with the room, but edits are closed.
                Open a new room to keep studying together.
              </p>
              <div className="mt-3">
                <Button as={Link} to="/rooms" size="sm" variant="secondary">
                  Back to rooms
                </Button>
              </div>
            </div>
          )}

          {realtimeError && (
            <p className="mt-3 text-[13px] text-error" role="alert">
              {realtimeError}
            </p>
          )}

          {remoteNotice && (
            <p className="mt-3 text-[12.5px] text-text-muted" role="status">
              {remoteNotice}
            </p>
          )}

          {conflict && (
            <div
              role="alert"
              className="mt-4 rounded-[10px] border border-warning/40 bg-warning-soft/40 px-3.5 py-3"
            >
              <p className="text-[13px] font-semibold text-warning">
                Someone else saved this note
              </p>
              <p className="mt-1 text-[12.5px] leading-5 text-text-secondary">
                Your edits are still in the editor but not saved. Reload their
                version, or keep yours and overwrite the room&apos;s note.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  iconLeft={RefreshCw}
                  onClick={handleReloadLatest}
                >
                  Reload their version
                </Button>
                <Button size="sm" variant="ghost" onClick={handleKeepMine}>
                  Keep mine and overwrite
                </Button>
              </div>
            </div>
          )}

          <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_260px] lg:items-start">
            <Card>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[14px] font-semibold tracking-[-0.02em]">
                  Shared note
                </h2>
                {remoteCursors.length > 0 && (
                  <p className="text-[11.5px] text-text-muted">
                    {remoteCursors.length} cursor
                    {remoteCursors.length === 1 ? "" : "s"} in the note
                  </p>
                )}
              </div>

              <div className="relative mt-3">
                {remoteCursors.length > 0 && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute right-1 top-0 h-[420px] w-2"
                  >
                    {remoteCursors.map((cursor) => (
                      <span
                        key={cursor.userId}
                        title={`${cursor.name}: line ${(cursor.position?.line ?? 0) + 1}`}
                        className="absolute right-0 h-5 w-2 rounded-full transition-[top] duration-150"
                        style={{
                          top: `${Math.min(
                            96,
                            ((cursor.position?.line ?? 0) /totalLines) * 100,
                          )}%`,
                          backgroundColor: cursor.color,
                        }}
                      />
                    ))}
                  </div>
                )}

                <textarea
                  aria-label="Shared study note"
                  value={note}
                  onChange={handleChange}
                  onSelect={handleCaret}
                  onClick={handleCaret}
                  onKeyUp={handleCaret}
                  disabled={roomHasEnded}
                  placeholder="Start typing. Everyone in the room sees your cursor in their own colour."
                  maxLength={20000}
                  spellCheck="true"
                  className="h-[420px] w-full resize-none rounded-[10px] border border-line bg-background-subtle px-3 py-2.5 font-mono text-[13px] leading-6 text-text-primary outline-none transition-colors placeholder:text-text-muted focus:border-primary focus:bg-surface focus-visible:ring-2 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>

              <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-text-muted">
                <span>Saved on the server as you type.</span>
                {room.noteUpdatedAt && (
                  <span>
                    Last edit by{" "}
                    {String(room.noteUpdatedBy) === String(user?._id)
                      ? "you"
                      : "a study partner"}
                  </span>
                )}
              </p>
            </Card>

            <Card>
              <h2 className="text-[14px] font-semibold tracking-[-0.02em]">
                In the room
              </h2>

              {participants.length === 0 ? (
                <p className="mt-3 text-[12.5px] leading-5 text-text-muted">
                  No one is connected yet. Open this room in another tab or
                  invite a study partner.
                </p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {participants.map((participant, index) => {
                    const isYou = String(participant.userId) === String(user?._id);

                    return (
                      // Presence is per socket: two tabs of one account are two
                      // entries with the same user id.
                      <li
                        key={`${participant.userId}-${index}`}
                        className="flex items-start gap-2 rounded-[9px] border border-line px-2.5 py-2"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: participant.color }}
                        />
                        <span className="min-w-0">
                          <span className="block truncate text-[12.5px] font-medium text-text-primary">
                            {participant.name}
                            {isYou ? " (you)" : ""}
                          </span>
                          <span className="mt-0.5 block text-[11.5px] text-text-muted">
                            {participant.position
                              ? `Line ${participant.position.line + 1}, column ${participant.position.column + 1}`
                              : "Reading"}
                          </span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}

              <div className="mt-4 border-t border-border-subtle pt-3">
                <p className="text-[11.5px] leading-5 text-text-muted">
                  Each colour is one person&apos;s cursor. The note itself is
                  stored per room, so leaving and returning keeps the text.
                </p>
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
};

export default StudyRoomPage;
