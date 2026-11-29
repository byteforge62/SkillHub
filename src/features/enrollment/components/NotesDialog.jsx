import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import Skeleton from "@/components/ui/Skeleton";
import { Textarea } from "@/components/ui/Input";

import {
  getLessonNote,
  saveLessonNote,
} from "@/features/enrollment/api/enrollmentApi";
import { useAppSelector } from "@/store/hooks";
import { selectPreference } from "@/store/slices/preferencesSlice";

const MAX_LENGTH = 5000;

/**
 * Private note attached to one lesson of one enrollment. Reads on open and
 * saves through the enrollment note endpoints — no local-only state.
 */
export const NotesDialog = ({
  open,
  onClose,
  enrollmentId,
  lesson,
  courseTitle,
}) => {
  const lessonId = lesson?._id;
  const queryClient = useQueryClient();
  // Single-field subscription: writing a note must not re-render for an
  // unrelated preference change elsewhere in the app.
  const autosaveEnabled =
    useAppSelector(selectPreference("notesAutosave")) !== false;
  const [draft, setDraft] = useState({ lessonId: null, text: null });
  const lastSavedRef = useRef("");

  const noteQuery = useQuery({
    queryKey: ["lesson-note", enrollmentId, lessonId],
    queryFn: () => getLessonNote(enrollmentId, lessonId),
    enabled: Boolean(open && enrollmentId && lessonId),
  });

  const savedContent = noteQuery.data?.data?.content ?? "";

  // Drafts are scoped to one lesson, so changing lessons shows the saved note
  // rather than keeping text from the previous one.
  const scopedDraft = draft.lessonId === lessonId ? draft.text : null;
  const content = scopedDraft ?? savedContent;
  const isDirty = scopedDraft !== null && scopedDraft !== savedContent;

  // Remember the last server copy so autosave compares against what is stored.
  // A ref write in an effect never triggers a render.
  useEffect(() => {
    if (!noteQuery.isSuccess) return;
    lastSavedRef.current = savedContent;
  }, [noteQuery.isSuccess, savedContent]);

  const saveMutation = useMutation({
    mutationFn: () => saveLessonNote(enrollmentId, lessonId, content),
    onError: () => {
      // Allow the next autosave tick to retry a failed write.
      lastSavedRef.current = "";
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["lesson-note", enrollmentId, lessonId],
      });
    },
  });

  // Autosave follows the account preference; the explicit Save button always
  // remains available so the user is never trapped by a disabled setting.
  useEffect(() => {
    if (!open || !autosaveEnabled || !lessonId || noteQuery.isLoading) return;
    if (!isDirty) return;
    if (content === lastSavedRef.current) return;

    const timer = setTimeout(() => {
      lastSavedRef.current = content;
      saveMutation.mutate();
    }, 1400);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content, open, autosaveEnabled, lessonId, noteQuery.isLoading]);

  const close = () => {
    saveMutation.reset();
    onClose?.();
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title="Lesson notes"
      description={
        lesson?.title
          ? `${courseTitle ? `${courseTitle} · ` : ""}${lesson.title}`
          : "Notes stay private to your account."
      }
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={close}>
            Cancel
          </Button>
          <Button
            size="sm"
            loading={saveMutation.isPending}
            disabled={!lessonId || noteQuery.isLoading}
            onClick={() => saveMutation.mutate()}
          >
            Save note
          </Button>
        </>
      }
    >
      {noteQuery.isLoading ? (
        <Skeleton className="h-40 rounded-[16px]" />
      ) : (
        <div>
          <Textarea
            label="Your note"
            value={content}
            onChange={(event) =>
              setDraft({ lessonId, text: event.target.value })
            }
            rows={8}
            maxLength={MAX_LENGTH}
            placeholder="What clicked, what you want to revisit, the question you still have…"
            aria-label="Lesson note"
          />

          <div className="mt-2 flex items-center justify-between gap-3 text-[11.5px] text-text-muted">
            <span>
              {saveMutation.isError
                ? saveMutation.error?.response?.data?.message ||
                  "The note could not be saved."
                : saveMutation.isPending
                  ? "Saving…"
                  : autosaveEnabled
                    ? "Saved automatically to this lesson."
                    : "Saved to this lesson only."}
            </span>
            <span className="tabular-nums">
              {content.length}/{MAX_LENGTH}
            </span>
          </div>

          {saveMutation.isSuccess && (
            <p className="mt-2 text-[12px] text-success" role="status">
              Note saved.
            </p>
          )}
        </div>
      )}
    </Modal>
  );
};

export default NotesDialog;
