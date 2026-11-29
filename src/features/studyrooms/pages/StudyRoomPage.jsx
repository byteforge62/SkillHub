import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowLeft, RefreshCw, Users, Wifi, WifiOff } from "lucide-react";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import useCurrentUser from "@/features/auth/hooks/useCurrentUser";

import { getStudyRoom, joinStudyRoom } from "../api/studyRoomApi";
import useStudyRoomRealtime from "../hooks/useStudyRoomRealtime";

const messageOf = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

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
  const [participants, setParticipants] = useState([]);
  const [cursors, setCursors] = useState({});

  const initializedRef = useRef(false);
  const sendTimerRef = useRef(null);
  const cursorSentAtRef = useRef(0);

  const room = roomQuery.data?.data;
  const status = roomQuery.error?.response?.status;
  const isMember = Boolean(room?.isMember);

  useEffect(() => {
    if (room && !initializedRef.current) {
      setNote(room.note || "");
      initializedRef.current = true;
    }
  }, [room]);

  useEffect(
    () => () => {
      if (sendTimerRef.current) clearTimeout(sendTimerRef.current);
    },
    [],
  );

  const handleNoteEvent = (payload) => {
    setSyncState("saved");
    setRealtimeError("");

    if (String(payload.actorId) !== String(user?._id)) {
      setNote(payload.note ?? "");
      setRemoteNotice("A study partner updated the note");
    }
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

  const { connected, sendNote, sendCursor } = useStudyRoomRealtime({
    roomId,
    enabled: Boolean(isMember),
    onNote: handleNoteEvent,
    onPresence: handlePresence,
    onCursor: handleCursor,
    onError: (message) => setRealtimeError(message || "Live sync failed"),
    onReconnect: () => roomQuery.refetch(),
  });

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

  const handleChange = (event) => {
    const value = event.target.value;
    setNote(value);
    setSyncState("saving");
    setRemoteNotice("");

    if (sendTimerRef.current) clearTimeout(sendTimerRef.current);

    // Coalesce keystrokes: one socket write per pause, not per character.
    sendTimerRef.current = setTimeout(() => {
      sendNote(value);
    }, 400);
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

      {roomQuery.isError && status !== 403 && (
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

      {room && (
        <>
          <PageHeader
            title={room.title}
            description={room.topic || "A shared note for this study session."}
            action={
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium ${
                  connected
                    ? "bg-sage/70 text-primary-strong"
                    : "bg-warning-soft/60 text-warning"
                }`}
              >
                {connected ? (
                  <Wifi size={12} aria-hidden="true" />
                ) : (
                  <WifiOff size={12} aria-hidden="true" />
                )}
                {connected ? "Live" : "Reconnecting…"}
              </span>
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
            <span>
              {syncState === "saving"
                ? "Saving…"
                : `${note.length} characters · saved`}
            </span>
          </div>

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
                  placeholder="Start typing. Everyone in the room sees your cursor in their own colour."
                  maxLength={20000}
                  spellCheck="true"
                  className="h-[420px] w-full resize-none rounded-[10px] border border-line bg-background-subtle px-3 py-2.5 font-mono text-[13px] leading-6 text-text-primary outline-none transition-colors placeholder:text-text-muted focus:border-primary focus:bg-surface focus-visible:ring-2 focus-visible:ring-primary/30"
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
                  {participants.map((participant) => {
                    const isYou = String(participant.userId) === String(user?._id);

                    return (
                      <li
                        key={`${participant.userId}-${participant.name}`}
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
