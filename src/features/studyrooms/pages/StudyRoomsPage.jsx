import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { ArrowRight, NotebookPen, RefreshCw, Users } from "lucide-react";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Input, { Textarea } from "@/components/ui/Input";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";

import {
  closingLabel,
  createStudyRoom,
  getStudyRooms,
  joinStudyRoom,
} from "../studyRoomClient";

const messageOf = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

const hostName = (room) => room?.host?.fullname || "A learner";

const timeAgo = (value) => {
  if (!value) return null;

  try {
    return formatDistanceToNow(new Date(value), { addSuffix: true });
  } catch {
    return null;
  }
};

export const StudyRoomsPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState("");
  const [error, setError] = useState("");
  const [now, setNow] = useState(() => Date.now());

  // Rooms close on a timer, so refresh the list on its own. Expired rooms drop
  // off without a manual reload.
  const roomsQuery = useQuery({
    queryKey: ["study-rooms"],
    queryFn: getStudyRooms,
    refetchInterval: 30000,
  });

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  const createMutation = useMutation({ mutationFn: createStudyRoom });
  const joinMutation = useMutation({ mutationFn: joinStudyRoom });

  const rooms = roomsQuery.data?.data || [];

  const handleCreate = async (event) => {
    event.preventDefault();
    setError("");

    if (title.trim().length < 3) {
      setError("Give the room a title of at least three characters.");
      return;
    }

    try {
      const response = await createMutation.mutateAsync({
        title: title.trim(),
        topic: topic.trim(),
      });
      const roomId = response?.data?._id;

      queryClient.invalidateQueries({ queryKey: ["study-rooms"] });
      if (roomId) navigate(`/rooms/${roomId}`);
    } catch (createError) {
      setError(messageOf(createError, "The study room could not be created."));
    }
  };

  const handleJoin = async (room) => {
    setError("");

    try {
      await joinMutation.mutateAsync(room._id);
      queryClient.invalidateQueries({ queryKey: ["study-rooms"] });
      navigate(`/rooms/${room._id}`);
    } catch (joinError) {
      setError(messageOf(joinError, "The study room could not be joined."));
    }
  };

  return (
    <div>
      <PageHeader
        title="Live study rooms"
        description="Up to five learners share one note in real time. Every cursor is coloured, and the note is saved as you type."
      />

      <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div>
          {roomsQuery.isLoading && (
            <div className="space-y-2" role="status">
              {[0, 1, 2].map((item) => (
                <Skeleton key={item} className="h-24 rounded-[12px]" />
              ))}
              <span className="sr-only">Loading study rooms…</span>
            </div>
          )}

          {roomsQuery.isError && (
            <Card>
              <p className="text-[13px] leading-6 text-error" role="alert">
                {messageOf(roomsQuery.error, "Study rooms could not be loaded.")}
              </p>
              <Button
                variant="secondary"
                size="sm"
                className="mt-3"
                iconLeft={RefreshCw}
                onClick={() => roomsQuery.refetch()}
              >
                Try again
              </Button>
            </Card>
          )}

          {!roomsQuery.isLoading && !roomsQuery.isError && rooms.length === 0 && (
            <EmptyState
              icon={NotebookPen}
              title="No study rooms yet"
              description="Open the first room and invite up to four study partners. Everything typed into the shared note is saved."
            />
          )}

          {rooms.length > 0 && (
            <ul className="space-y-3">
              {rooms.map((room) => (
                <li key={room._id}>
                  <Card>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="truncate text-[15px] font-semibold tracking-[-0.01em] text-text-primary">
                            {room.title}
                          </h2>
                          {room.isMember ? (
                            <Badge variant="success" size="sm">
                              Joined
                            </Badge>
                          ) : (
                            <Badge variant="outline" size="sm">
                              Open
                            </Badge>
                          )}
                        </div>

                        {room.topic && (
                          <p className="mt-1 text-[13px] leading-5 text-text-muted">
                            {room.topic}
                          </p>
                        )}

                        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-text-muted">
                          <span className="inline-flex items-center gap-1.5">
                            <Users size={12} aria-hidden="true" />
                            {room.memberCount}/{room.capacity} learners
                          </span>
                          <span>Started by {hostName(room)}</span>
                          {closingLabel(room.expiresAt, now) && (
                            <span>{closingLabel(room.expiresAt, now)}</span>
                          )}
                          {timeAgo(room.lastActiveAt) && (
                            <span>Active {timeAgo(room.lastActiveAt)}</span>
                          )}
                        </p>

                        {room.preview && (
                          <p className="mt-2 line-clamp-2 rounded-[8px] bg-background px-2.5 py-1.5 text-[12.5px] leading-5 text-text-secondary">
                            {room.preview}
                          </p>
                        )}
                      </div>

                      {room.isMember ? (
                        <Button
                          variant="secondary"
                          size="sm"
                          iconLeft={ArrowRight}
                          onClick={() => navigate(`/rooms/${room._id}`)}
                        >
                          Open room
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          loading={
                            joinMutation.isPending &&
                            joinMutation.variables === room._id
                          }
                          onClick={() => handleJoin(room)}
                        >
                          Join room
                        </Button>
                      )}
                    </div>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </div>

        <Card>
          <h2 className="flex items-center gap-2 text-[14px] font-semibold tracking-[-0.02em]">
            <NotebookPen size={15} aria-hidden="true" className="text-primary-strong" />
            Start a room
          </h2>

          <form onSubmit={handleCreate} className="mt-4 space-y-3">
            <Input
              label="Room title"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                setError("");
              }}
              placeholder="React hooks revision"
              maxLength={80}
              required
            />

            <Textarea
              label="What are you studying?"
              value={topic}
              onChange={(event) => {
                setTopic(event.target.value);
                setError("");
              }}
              placeholder="Going through useEffect and custom hooks together."
              rows={3}
              maxLength={200}
            />

            {error && (
              <p className="text-[13px] leading-5 text-error" role="alert">
                {error}
              </p>
            )}

            <Button type="submit" loading={createMutation.isPending} className="w-full">
              Create and open
            </Button>

            <p className="text-[12px] leading-5 text-text-muted">
              Rooms hold five learners. Anyone signed in can request to join, and
              the note is only readable by members. Each room has a time limit,
              and it closes shortly after the last learner leaves.
            </p>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default StudyRoomsPage;
