import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ChevronDown,
  GripVertical,
  Layers,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";

import * as studioApi from "../api/studioApi";
import LessonAuthoringEditor from "./LessonAuthoringEditor";

const fieldClass =
  "h-10 w-full rounded-[10px] border border-line bg-surface px-3 text-[13px] text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15";

const reorder = (items, from, to) => {
  const next = [...items];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
};

/* ---------------------------------------------------------------
   Lessons inside a section
   --------------------------------------------------------------- */

const SectionLessons = ({ section, onChanged }) => {
  const queryClient = useQueryClient();
  // Order is derived, not mirrored: an override only exists while a reorder is
  // in flight, so the list can never drift from the server copy.
  const [orderOverride, setOrderOverride] = useState(null);
  const [view, setView] = useState({ mode: "list", lessonId: null });
  const [dragIndex, setDragIndex] = useState(null);
  const [dropIndex, setDropIndex] = useState(null);

  const lessonsQuery = useQuery({
    queryKey: ["studio-lessons", section._id],
    queryFn: () => studioApi.getSectionLessons(section._id),
  });

  const serverLessons = useMemo(
    () => lessonsQuery.data?.data ?? [],
    [lessonsQuery.data],
  );

  const lessons = useMemo(() => {
    if (!orderOverride) return serverLessons;

    const reordered = orderOverride
      .map((id) => serverLessons.find((lesson) => lesson._id === id))
      .filter(Boolean);

    // Adding or deleting a lesson changes the list length; fall back to the
    // server order, which already carries the saved positions.
    return reordered.length === serverLessons.length ? reordered : serverLessons;
  }, [orderOverride, serverLessons]);

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["studio-lessons", section._id] });
    onChanged?.();
  };

  const reorderMutation = useMutation({
    mutationFn: (ids) => studioApi.reorderLessons(section._id, ids),
    onSuccess: (response) => {
      queryClient.setQueryData(["studio-lessons", section._id], response);
      toast.success("Lesson order saved");
    },
    onError: (error) => {
      setOrderOverride(null);
      toast.error(
        error?.response?.data?.message ||
          "The new lesson order could not be saved. The previous order was restored.",
      );
    },
  });

  const commitOrder = (nextLessons) => {
    const ids = nextLessons.map((lesson) => lesson._id);
    setOrderOverride(ids);
    reorderMutation.mutate(ids);
  };

  const moveLesson = (from, to) => {
    if (to < 0 || to >= lessons.length || from === to) return;
    commitOrder(reorder(lessons, from, to));
  };

  const createMutation = useMutation({
    mutationFn: (payload) =>
      studioApi.createLesson(section._id, {
        ...payload,
        order: lessons.length + 1,
      }),
    onSuccess: () => {
      toast.success("Lesson added");
      setView({ mode: "list", lessonId: null });
      refresh();
    },
    onError: (error) =>
      toast.error(error?.response?.data?.message || "The lesson could not be saved."),
  });

  const updateMutation = useMutation({
    mutationFn: ({ lessonId, payload }) => studioApi.updateLesson(lessonId, payload),
    onSuccess: () => {
      toast.success("Lesson updated");
      setView({ mode: "list", lessonId: null });
      refresh();
    },
    onError: (error) =>
      toast.error(error?.response?.data?.message || "The lesson could not be updated."),
  });

  const publishMutation = useMutation({
    mutationFn: studioApi.publishLesson,
    onSuccess: () => {
      toast.success("Lesson published");
      refresh();
    },
    onError: (error) =>
      toast.error(error?.response?.data?.message || "The lesson could not be published."),
  });

  const deleteMutation = useMutation({
    mutationFn: studioApi.deleteLesson,
    onSuccess: () => {
      toast.success("Lesson removed");
      refresh();
    },
    onError: (error) =>
      toast.error(error?.response?.data?.message || "The lesson could not be removed."),
  });

  return (
    <div className="border-t border-border-subtle px-3 pb-3 pt-2 sm:px-4">
      {lessonsQuery.isLoading && (
        <p className="px-1 py-2 text-[12.5px] text-text-muted" role="status">
          Loading lessons…
        </p>
      )}

      {lessonsQuery.isError && (
        <div className="flex items-center justify-between gap-3 px-1 py-2">
          <p className="text-[12.5px] text-error">Lessons could not be loaded.</p>
          <Button size="sm" variant="ghost" onClick={() => lessonsQuery.refetch()}>
            Retry
          </Button>
        </div>
      )}

      {!lessonsQuery.isLoading && !lessonsQuery.isError && (
        <>
          {lessons.length === 0 ? (
            <p className="px-1 py-2 text-[12.5px] text-text-muted">
              No lessons in this section yet.
            </p>
          ) : (
            <ul className="space-y-2">
              {lessons.map((lesson, index) => (
                <li key={lesson._id}>
                  <div
                    onDragOver={(event) => {
                      if (dragIndex === null) return;
                      event.preventDefault();
                      setDropIndex(index);
                    }}
                    onDrop={(event) => {
                      event.preventDefault();
                      if (dragIndex !== null) moveLesson(dragIndex, index);
                      setDragIndex(null);
                      setDropIndex(null);
                    }}
                    className={cn(
                      "flex flex-wrap items-center gap-2 rounded-[10px] border border-transparent px-2 py-2 transition-colors",
                      dropIndex === index && dragIndex !== null
                        ? "border-primary/40 bg-mint/40"
                        : "hover:bg-sage/60",
                    )}
                  >
                    <button
                      type="button"
                      draggable
                      aria-label={`Reorder ${lesson.title}. Use arrow up and arrow down to move it.`}
                      onDragStart={(event) => {
                        setDragIndex(index);
                        event.dataTransfer.effectAllowed = "move";
                        event.dataTransfer.setData("text/plain", lesson._id);
                      }}
                      onDragEnd={() => {
                        setDragIndex(null);
                        setDropIndex(null);
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "ArrowUp") {
                          event.preventDefault();
                          moveLesson(index, index - 1);
                        }
                        if (event.key === "ArrowDown") {
                          event.preventDefault();
                          moveLesson(index, index + 1);
                        }
                      }}
                      className="flex h-6 w-6 shrink-0 cursor-grab items-center justify-center rounded-[6px] text-text-muted hover:bg-surface hover:text-primary-strong active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                      title="Drag to reorder, or press ↑ / ↓"
                    >
                      <GripVertical size={13} aria-hidden="true" />
                    </button>

                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sage text-[10.5px] font-semibold tabular-nums text-primary-strong">
                      {index + 1}
                    </span>

                    <span className="min-w-0 flex-1 truncate text-[13px] text-text-primary">
                      {lesson.title}
                    </span>

                    <span className="text-[11.5px] tabular-nums text-text-muted">
                      {lesson.duration ?? 0} min
                    </span>

                    <Badge
                      variant={lesson.status === "published" ? "success" : "warning"}
                      size="sm"
                    >
                      {lesson.status === "published" ? "Published" : "Draft"}
                    </Badge>

                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          setView({
                            mode:
                              view.lessonId === lesson._id && view.mode === "edit"
                                ? "list"
                                : "edit",
                            lessonId: lesson._id,
                          })
                        }
                        className="rounded-full px-2 py-1 text-[12px] font-medium text-text-secondary hover:bg-sage hover:text-primary-strong"
                      >
                        {view.lessonId === lesson._id && view.mode === "edit"
                          ? "Close"
                          : "Edit"}
                      </button>

                      {lesson.status !== "published" && (
                        <button
                          type="button"
                          disabled={publishMutation.isPending}
                          onClick={() => publishMutation.mutate(lesson._id)}
                          className="rounded-full px-2 py-1 text-[12px] font-medium text-primary-strong hover:bg-sage"
                        >
                          Publish
                        </button>
                      )}

                      <button
                        type="button"
                        aria-label={`Delete ${lesson.title}`}
                        disabled={deleteMutation.isPending}
                        onClick={() => {
                          if (window.confirm(`Remove “${lesson.title}” from this section?`)) {
                            deleteMutation.mutate(lesson._id);
                          }
                        }}
                        className="rounded-full p-1.5 text-text-muted hover:bg-error-soft hover:text-error"
                      >
                        <Trash2 size={12} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {view.mode === "edit" && view.lessonId === lesson._id && (
                    <LessonAuthoringEditor
                      key={lesson._id}
                      lesson={lesson}
                      submitLabel="Save lesson"
                      isSaving={updateMutation.isPending}
                      onCancel={() => setView({ mode: "list", lessonId: null })}
                      onSubmit={(payload) =>
                        updateMutation.mutate({ lessonId: lesson._id, payload })
                      }
                    />
                  )}
                </li>
              ))}
            </ul>
          )}

          {lessons.length > 1 && (
            <p className="mt-2 px-1 text-[11.5px] leading-5 text-text-muted">
              Drag a lesson handle to reorder, or focus it and press ↑ / ↓.
            </p>
          )}

          {view.mode === "add" ? (
            <LessonAuthoringEditor
              key={`add-${section._id}`}
              submitLabel="Add lesson"
              isSaving={createMutation.isPending}
              onCancel={() => setView({ mode: "list", lessonId: null })}
              onSubmit={(payload) => createMutation.mutate(payload)}
            />
          ) : (
            <Button
              type="button"
              variant="link"
              size="sm"
              className="mt-2 px-1 text-[12.5px]"
              iconLeft={Plus}
              onClick={() => setView({ mode: "add", lessonId: null })}
            >
              Add lesson
            </Button>
          )}
        </>
      )}
    </div>
  );
};

/* ---------------------------------------------------------------
   One section
   --------------------------------------------------------------- */

const SectionCard = ({
  section,
  index,
  total,
  dragging,
  onDragStart,
  onDragEnd,
  onMove,
  onChanged,
}) => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(true);
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [form, setForm] = useState({
    title: section.title,
    description: section.description || "",
  });

  const updateMutation = useMutation({
    mutationFn: (payload) => studioApi.updateSection(section._id, payload),
    onSuccess: () => {
      toast.success("Section updated");
      setEditing(false);
      queryClient.invalidateQueries({ queryKey: ["studio-sections", section.course] });
      onChanged?.();
    },
    onError: (error) =>
      toast.error(error?.response?.data?.message || "The section could not be saved."),
  });

  const deleteMutation = useMutation({
    mutationFn: () => studioApi.deleteSection(section._id),
    onSuccess: () => {
      toast.success("Section removed");
      onChanged?.();
    },
    onError: (error) =>
      toast.error(error?.response?.data?.message || "The section could not be removed."),
  });

  return (
    <div
      className={cn(
        "rounded-[14px] border bg-surface transition-colors",
        dragging ? "border-primary/50 opacity-70" : "border-line",
      )}
    >
      <div className="flex flex-wrap items-center gap-2 px-3 py-2.5 sm:px-4">
        <button
          type="button"
          draggable
          aria-label={`Reorder ${section.title}. Use arrow up and arrow down to move it.`}
          onDragStart={(event) => {
            event.dataTransfer.effectAllowed = "move";
            event.dataTransfer.setData("text/plain", section._id);
            onDragStart(index);
          }}
          onDragEnd={onDragEnd}
          onKeyDown={(event) => {
            if (event.key === "ArrowUp") {
              event.preventDefault();
              onMove(index, index - 1);
            }
            if (event.key === "ArrowDown") {
              event.preventDefault();
              onMove(index, index + 1);
            }
          }}
          className="flex h-7 w-6 shrink-0 cursor-grab items-center justify-center rounded-[6px] text-text-muted hover:bg-sage hover:text-primary-strong active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          title="Drag to reorder, or press ↑ / ↓"
        >
          <GripVertical size={14} aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => setOpen((previous) => !previous)}
          aria-expanded={open}
          aria-label={open ? "Collapse section" : "Expand section"}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sage text-primary-strong"
        >
          <ChevronDown
            size={14}
            className={cn("transition-transform", open ? "" : "-rotate-90")}
            aria-hidden="true"
          />
        </button>

        <div className="min-w-0 flex-1">
          <p className="truncate text-[13.5px] font-semibold text-text-primary">
            {index + 1}. {section.title}
          </p>
          {section.description && (
            <p className="truncate text-[12px] text-text-muted">{section.description}</p>
          )}
        </div>

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            aria-label={`Move ${section.title} up`}
            disabled={index === 0}
            onClick={() => onMove(index, index - 1)}
            className="rounded-full p-1.5 text-text-muted hover:bg-sage hover:text-primary-strong disabled:opacity-30"
          >
            <ArrowUp size={12} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={`Move ${section.title} down`}
            disabled={index === total - 1}
            onClick={() => onMove(index, index + 1)}
            className="rounded-full p-1.5 text-text-muted hover:bg-sage hover:text-primary-strong disabled:opacity-30"
          >
            <ArrowDown size={12} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setEditing((previous) => !previous)}
            className="rounded-full px-2 py-1 text-[12px] font-medium text-text-secondary hover:bg-sage hover:text-primary-strong"
          >
            {editing ? "Close" : "Rename"}
          </button>

          {confirming ? (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => deleteMutation.mutate()}
                disabled={deleteMutation.isPending}
                className="rounded-full bg-error px-2.5 py-1 text-[11.5px] font-medium text-white"
              >
                Delete
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="rounded-full px-2 py-1 text-[11.5px] text-text-muted"
              >
                Keep
              </button>
            </div>
          ) : (
            <button
              type="button"
              aria-label={`Delete section ${section.title}`}
              onClick={() => setConfirming(true)}
              className="rounded-full p-1.5 text-text-muted hover:bg-error-soft hover:text-error"
            >
              <Trash2 size={12} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {editing && (
        <form
          className="grid gap-2 border-t border-border-subtle px-3 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto] sm:px-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (form.title.trim().length < 2) {
              toast.error("Sections need a title of at least 2 characters.");
              return;
            }
            updateMutation.mutate({
              title: form.title.trim(),
              description: form.description.trim(),
            });
          }}
        >
          <input
            className={fieldClass}
            value={form.title}
            onChange={(event) => setForm((p) => ({ ...p, title: event.target.value }))}
            aria-label="Section title"
            maxLength={150}
          />
          <input
            className={fieldClass}
            value={form.description}
            onChange={(event) => setForm((p) => ({ ...p, description: event.target.value }))}
            aria-label="Section description"
            maxLength={500}
            placeholder="Optional description"
          />
          <Button type="submit" size="sm" loading={updateMutation.isPending}>
            Save
          </Button>
        </form>
      )}

      {open && <SectionLessons section={section} onChanged={onChanged} />}
    </div>
  );
};

/* ---------------------------------------------------------------
   Course curriculum
   --------------------------------------------------------------- */

const CurriculumBuilder = ({ courseId }) => {
  const queryClient = useQueryClient();
  const [sectionOrder, setSectionOrder] = useState(null);
  const [adding, setAdding] = useState(false);
  const [dragIndex, setDragIndex] = useState(null);
  const [dropIndex, setDropIndex] = useState(null);
  const [form, setForm] = useState({ title: "", description: "" });

  const sectionsQuery = useQuery({
    queryKey: ["studio-sections", courseId],
    queryFn: () => studioApi.getCourseSections(courseId),
  });

  const serverSections = useMemo(
    () => sectionsQuery.data?.data ?? [],
    [sectionsQuery.data],
  );

  const sections = useMemo(() => {
    if (!sectionOrder) return serverSections;

    const reordered = sectionOrder
      .map((id) => serverSections.find((section) => section._id === id))
      .filter(Boolean);

    return reordered.length === serverSections.length ? reordered : serverSections;
  }, [sectionOrder, serverSections]);

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["studio-sections", courseId] });
    queryClient.invalidateQueries({ queryKey: ["studio-course", courseId] });
    queryClient.invalidateQueries({ queryKey: ["studio-courses"] });
  };

  const reorderMutation = useMutation({
    mutationFn: (ids) => studioApi.reorderSections(courseId, ids),
    onSuccess: (response) => {
      queryClient.setQueryData(["studio-sections", courseId], response);
      toast.success("Section order saved");
    },
    onError: (error) => {
      setSectionOrder(null);
      toast.error(
        error?.response?.data?.message ||
          "The new section order could not be saved. The previous order was restored.",
      );
    },
  });

  const moveSection = (from, to) => {
    if (to < 0 || to >= sections.length || from === to) return;

    const next = reorder(sections, from, to);
    const ids = next.map((section) => section._id);
    setSectionOrder(ids);
    reorderMutation.mutate(ids);
  };

  const createMutation = useMutation({
    mutationFn: (payload) => studioApi.createSection(courseId, payload),
    onSuccess: () => {
      toast.success("Section added");
      setForm({ title: "", description: "" });
      setAdding(false);
      refresh();
    },
    onError: (error) =>
      toast.error(error?.response?.data?.message || "The section could not be added."),
  });

  if (sectionsQuery.isLoading) {
    return (
      <div className="space-y-2" role="status">
        <Skeleton className="h-16 rounded-[14px]" />
        <Skeleton className="h-16 rounded-[14px]" />
      </div>
    );
  }

  if (sectionsQuery.isError) {
    return (
      <EmptyState
        tone="error"
        icon={AlertCircle}
        title="Curriculum couldn't be loaded"
        description="Sections could not be fetched for this course."
        action={
          <Button variant="secondary" size="sm" onClick={() => sectionsQuery.refetch()}>
            Try again
          </Button>
        }
      />
    );
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-[15px] font-semibold tracking-[-0.02em]">Curriculum</h2>
          <p className="mt-0.5 text-[12.5px] text-text-muted">
            Sections group lessons. Order is saved to the server as soon as you move
            something.
          </p>
        </div>

        {reorderMutation.isPending && (
          <span className="inline-flex items-center gap-1.5 text-[12px] text-text-muted">
            <Loader2 size={12} className="animate-spin" aria-hidden="true" />
            Saving order…
          </span>
        )}
      </div>

      <div className="space-y-2">
        {sections.length === 0 && !adding && (
          <EmptyState
            icon={Layers}
            title="No sections yet"
            description="A section groups lessons — think of it as a module or chapter."
            action={
              <Button size="sm" iconLeft={Plus} onClick={() => setAdding(true)}>
                Add the first section
              </Button>
            }
          />
        )}

        {sections.map((section, index) => (
          <div
            key={section._id}
            onDragOver={(event) => {
              if (dragIndex === null) return;
              event.preventDefault();
              setDropIndex(index);
            }}
            onDrop={(event) => {
              event.preventDefault();
              if (dragIndex !== null) moveSection(dragIndex, index);
              setDragIndex(null);
              setDropIndex(null);
            }}
            className={cn(
              "rounded-[14px] transition-shadow",
              dropIndex === index && dragIndex !== null && dragIndex !== index
                ? "ring-2 ring-primary/40"
                : "",
            )}
          >
            <SectionCard
              section={section}
              index={index}
              total={sections.length}
              dragging={dragIndex === index}
              onDragStart={setDragIndex}
              onDragEnd={() => {
                setDragIndex(null);
                setDropIndex(null);
              }}
              onMove={moveSection}
              onChanged={refresh}
            />
          </div>
        ))}

        {adding ? (
          <form
            className="rounded-[14px] border border-dashed border-primary/30 bg-sage/40 p-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (form.title.trim().length < 2) {
                toast.error("Sections need a title of at least 2 characters.");
                return;
              }
              createMutation.mutate({
                title: form.title.trim(),
                description: form.description.trim(),
                order: sections.length + 1,
              });
            }}
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-[12.5px] font-medium text-text-secondary">
                  Section title
                </span>
                <input
                  className={cn(fieldClass, "mt-1.5")}
                  value={form.title}
                  onChange={(event) =>
                    setForm((previous) => ({ ...previous, title: event.target.value }))
                  }
                  maxLength={150}
                  placeholder="e.g. Debugging in production"
                />
              </label>

              <label className="block">
                <span className="text-[12.5px] font-medium text-text-secondary">
                  Description <span className="font-normal text-text-muted">(optional)</span>
                </span>
                <input
                  className={cn(fieldClass, "mt-1.5")}
                  value={form.description}
                  onChange={(event) =>
                    setForm((previous) => ({ ...previous, description: event.target.value }))
                  }
                  maxLength={500}
                />
              </label>
            </div>

            <div className="mt-3 flex items-center justify-end gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setAdding(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" loading={createMutation.isPending}>
                Add section
              </Button>
            </div>
          </form>
        ) : (
          sections.length > 0 && (
            <Button variant="outline" size="sm" iconLeft={Plus} onClick={() => setAdding(true)}>
              Add section
            </Button>
          )
        )}
      </div>
    </div>
  );
};

export default CurriculumBuilder;
