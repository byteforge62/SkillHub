import { useEffect, useMemo, useRef, useState } from "react";
import {
  Link,
  useNavigate,
  useOutletContext,
  useParams,
} from "react-router-dom";
import {
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BookOpen,
  Check,
  FolderTree,
  ImagePlus,
  Layers,
  Link2,
  Menu,
  PanelRight,
  Plus,
  Rocket,
  Trash2,
  Wrench,
  X,
} from "lucide-react";
import { toast } from "sonner";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import CourseThumbnail from "@/components/ui/CourseThumbnail";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";

import * as studioApi from "../api/studioApi";
import LessonAuthoringEditor from "../components/LessonAuthoringEditor";
import {
  INSPECTOR_DEFAULT_WIDTH,
  getInspectorWidth,
} from "../utils/panelResize";
import StudioCanvasBoard, {
  LESSON_GAP,
  LESSON_HEIGHT,
  NODE_WIDTH,
  TOPIC_HEIGHT,
} from "../components/StudioCanvasBoard";

const DEMO_TAG = "skillhub-demo";

const fieldClass =
  "h-11 w-full rounded-xl border border-line bg-background px-3.5 text-[13px] text-text-primary shadow-[inset_0_1px_2px_rgba(16,35,27,0.04)] transition-colors placeholder:text-text-muted hover:border-border-strong focus:border-primary focus:bg-surface focus:outline-none focus:ring-4 focus:ring-primary/10";

const compactFieldClass =
  "h-10 w-full rounded-xl border border-line bg-background px-3 text-[13px] text-text-primary shadow-[inset_0_1px_2px_rgba(16,35,27,0.04)] transition-colors placeholder:text-text-muted hover:border-border-strong focus:border-primary focus:bg-surface focus:outline-none focus:ring-4 focus:ring-primary/10";

const Field = ({ label, hint, error, children, className }) => (
  <label className={cn("block", className)}>
    <span className="flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[0.06em] text-text-muted">
      {label}
    </span>
    <div className="mt-1.5">{children}</div>
    {error ? (
      <span className="mt-1.5 block text-[11.5px] font-medium text-error">{error}</span>
    ) : (
      hint && (
        <span className="mt-1.5 block text-[11.5px] leading-5 text-text-muted">{hint}</span>
      )
    )}
  </label>
);

const emptyForm = {
  title: "",
  description: "",
  overview: "",
  category: "",
  level: "Beginner",
  language: "English",
  duration: "60",
  price: "0",
  cohortLabel: "",
  tags: "",
  externalResources: [],
};

const toFormState = (course) => ({
  title: course?.title || "",
  description: course?.description || "",
  overview: course?.overview || "",
  category: course?.category?._id || course?.category || "",
  level: course?.level || "Beginner",
  language: course?.language || "English",
  duration: String(course?.duration ?? 60),
  price: String(course?.price ?? 0),
  cohortLabel: course?.cohortLabel || "",
  tags: (course?.tags || []).filter((tag) => tag !== DEMO_TAG).join(", "),
  externalResources: (course?.externalResources || []).map((resource) => ({
    title: resource?.title || "",
    url: resource?.url || "",
  })),
});

/* ---------------------------------------------------------------
   Course details form
   --------------------------------------------------------------- */

const BasicsForm = ({ initial, categories, onSubmit, submitLabel, isSaving }) => {
  const [form, setForm] = useState(() => toFormState(initial));
  const [errors, setErrors] = useState({});

  const setField = (key) => (event) =>
    setForm((previous) => ({ ...previous, [key]: event.target.value }));

  const addExternalResource = () =>
    setForm((previous) => ({
      ...previous,
      externalResources: [...(previous.externalResources || []), { title: "", url: "" }],
    }));

  const removeExternalResource = (index) =>
    setForm((previous) => ({
      ...previous,
      externalResources: (previous.externalResources || []).filter(
        (_, itemIndex) => itemIndex !== index,
      ),
    }));

  const updateExternalResource = (index, key, value) =>
    setForm((previous) => ({
      ...previous,
      externalResources: (previous.externalResources || []).map((resource, itemIndex) =>
        itemIndex === index ? { ...resource, [key]: value } : resource,
      ),
    }));

  const submit = (event) => {
    event.preventDefault();

    const nextErrors = {};
    if (form.title.trim().length < 3) {
      nextErrors.title = "Give the course a title of at least 3 characters.";
    }
    if (form.description.trim().length < 20) {
      nextErrors.description = "Write at least 20 characters so learners know what it is.";
    }
    if (!form.category) {
      nextErrors.category = "Pick the category this course belongs to.";
    }
    if (!Number.isFinite(Number(form.duration)) || Number(form.duration) < 1) {
      nextErrors.duration = "Duration must be at least 1 minute.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSubmit({
      title: form.title.trim(),
      description: form.description.trim(),
      overview: form.overview.trim() || null,
      category: form.category,
      level: form.level,
      language: form.language.trim() || "English",
      duration: Math.round(Number(form.duration)),
      price: Number(form.price) > 0 ? Number(form.price) : 0,
      cohortLabel: form.cohortLabel.trim() || null,
      tags: form.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean)
        .slice(0, 10),
      externalResources: (form.externalResources || [])
        .map((resource) => ({
          title: String(resource.title || "").trim(),
          url: String(resource.url || "").trim(),
        }))
        .filter((resource) => resource.title && resource.url)
        .slice(0, 20),
    });
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="flex items-center gap-2.5 rounded-2xl border border-primary/15 bg-gradient-to-r from-sage/80 via-sage/40 to-mint/40 px-3.5 py-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-surface text-primary-strong shadow-[var(--shadow-xs)]">
          <Layers size={14} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-[13px] font-semibold tracking-[-0.01em] text-text-primary">
            Course details
          </p>
          <p className="text-[11.5px] text-text-muted">
            Everything stays a draft until you publish it.
          </p>
        </div>
      </div>

      <div className="grid gap-4 rounded-2xl border border-line bg-background/50 p-4 sm:grid-cols-2">
        <Field label="Course title" error={errors.title} className="sm:col-span-2">
          <input
            className={fieldClass}
            value={form.title}
            onChange={setField("title")}
            placeholder="e.g. Debugging Node Services in Production"
            maxLength={150}
          />
        </Field>

        <Field
          label="Short description"
          hint="Shown on catalog cards. One clear sentence about the outcome."
          error={errors.description}
          className="sm:col-span-2"
        >
          <textarea
            className={cn(fieldClass, "h-24 resize-y py-2.5")}
            value={form.description}
            onChange={setField("description")}
            placeholder="What will someone be able to do after finishing?"
            maxLength={2000}
          />
        </Field>

        <Field label="Category" error={errors.category}>
          <select className={fieldClass} value={form.category} onChange={setField("category")}>
            <option value="">Choose a category</option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Level">
          <select className={fieldClass} value={form.level} onChange={setField("level")}>
            {["Beginner", "Intermediate", "Advanced"].map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Duration (minutes)" error={errors.duration}>
          <input
            type="number"
            min={1}
            max={20000}
            className={fieldClass}
            value={form.duration}
            onChange={setField("duration")}
          />
        </Field>

        <Field label="Price (USD)" hint="Leave at 0 for a free track.">
          <input
            type="number"
            min={0}
            className={fieldClass}
            value={form.price}
            onChange={setField("price")}
          />
        </Field>

        <Field label="Language">
          <input
            className={fieldClass}
            value={form.language}
            onChange={setField("language")}
            maxLength={50}
          />
        </Field>

        <Field label="Cohort label" hint="Optional pill, e.g. “Live cohort”.">
          <input
            className={fieldClass}
            value={form.cohortLabel}
            onChange={setField("cohortLabel")}
            maxLength={40}
            placeholder="Self-paced"
          />
        </Field>

        <Field
          label="Tags"
          hint="Comma separated, up to 10. These become the “what you'll cover” list."
          className="sm:col-span-2"
        >
          <input
            className={fieldClass}
            value={form.tags}
            onChange={setField("tags")}
            placeholder="node, observability, debugging"
          />
        </Field>

        <Field
          label="Overview"
          hint="Optional longer framing shown on the course page."
          className="sm:col-span-2"
        >
          <textarea
            className={cn(fieldClass, "h-28 resize-y py-2.5")}
            value={form.overview}
            onChange={setField("overview")}
            maxLength={3000}
          />
        </Field>

        <div className="sm:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[13px] font-medium text-text-secondary">
              External resources
            </span>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              iconLeft={Plus}
              onClick={addExternalResource}
            >
              Add link
            </Button>
          </div>
          <p className="mt-1 text-[12px] text-text-muted">
            Links learners can open directly — docs, videos, repositories. Up to 20.
          </p>

          {(form.externalResources || []).length > 0 && (
            <div className="mt-3 space-y-2">
              {(form.externalResources || []).map((resource, index) => (
                <div
                  key={index}
                  className="grid gap-2 rounded-xl border border-line bg-background/60 p-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_auto]"
                >
                  <input
                    className={fieldClass}
                    value={resource.title}
                    onChange={(event) =>
                      updateExternalResource(index, "title", event.target.value)
                    }
                    placeholder="Resource title"
                    maxLength={200}
                  />
                  <input
                    className={fieldClass}
                    value={resource.url}
                    onChange={(event) =>
                      updateExternalResource(index, "url", event.target.value)
                    }
                    placeholder="https://…"
                  />
                  <button
                    type="button"
                    aria-label="Remove resource"
                    onClick={() => removeExternalResource(index)}
                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-surface text-text-muted transition-colors hover:border-error/30 hover:bg-error-soft hover:text-error"
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="sticky bottom-0 z-10 -mx-4 -mb-4 flex items-center justify-between gap-3 border-t border-line bg-surface/95 px-4 py-3 backdrop-blur">
        <p className="text-[11.5px] text-text-muted">
          Saved as a draft until you publish it.
        </p>
        <Button type="submit" size="sm" loading={isSaving}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
};

/* ---------------------------------------------------------------
   New course
   --------------------------------------------------------------- */

export const NewCoursePage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: studioApi.getCategories,
    staleTime: 10 * 60 * 1000,
  });

  const createMutation = useMutation({
    mutationFn: studioApi.createCourse,
    onSuccess: (response) => {
      toast.success("Draft created — add your curriculum next");
      queryClient.invalidateQueries({ queryKey: ["studio-courses"] });
      if (response?.data?._id) {
        navigate(`/studio/${response.data._id}`);
      } else {
        navigate("/studio");
      }
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "The course could not be created.");
    },
  });

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        backTo="/studio"
        backLabel="Creator studio"
        eyebrow="New course"
        title="Turn what you know into a track"
        description="Start with the details. You can add sections, lessons and a cover image right after saving the draft."
      />

      <Card className="mt-7">
        {categoriesQuery.isLoading ? (
          <div className="space-y-3" role="status">
            <Skeleton className="h-11 rounded-[12px]" />
            <Skeleton className="h-24 rounded-[12px]" />
            <Skeleton className="h-11 rounded-[12px]" />
          </div>
        ) : categoriesQuery.data?.data?.length ? (
          <BasicsForm
            initial={emptyForm}
            categories={categoriesQuery.data.data}
            onSubmit={(payload) => createMutation.mutate(payload)}
            submitLabel="Create draft"
            isSaving={createMutation.isPending}
          />
        ) : (
          <EmptyState
            icon={Layers}
            title="No categories available"
            description="An administrator needs to create at least one category before a course can be drafted."
          />
        )}
      </Card>
    </div>
  );
};

/* ---------------------------------------------------------------
   Publishing
   --------------------------------------------------------------- */

const PublishingTab = ({ course }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const publishMutation = useMutation({
    mutationFn: () => studioApi.publishCourse(course._id),
    onSuccess: () => {
      toast.success("Course published to the catalog");
      queryClient.invalidateQueries({ queryKey: ["studio-course", course._id] });
      queryClient.invalidateQueries({ queryKey: ["studio-courses"] });
      queryClient.invalidateQueries({ queryKey: ["courses"] });
    },
    onError: (error) =>
      toast.error(error?.response?.data?.message || "The course could not be published."),
  });

  const archiveMutation = useMutation({
    mutationFn: () => studioApi.archiveCourse(course._id),
    onSuccess: () => {
      toast.success("Course archived");
      queryClient.invalidateQueries({ queryKey: ["studio-course", course._id] });
      queryClient.invalidateQueries({ queryKey: ["studio-courses"] });
    },
    onError: (error) =>
      toast.error(error?.response?.data?.message || "The course could not be archived."),
  });

  const deleteMutation = useMutation({
    mutationFn: () => studioApi.deleteCourse(course._id),
    onSuccess: () => {
      toast.success("Course deleted");
      queryClient.invalidateQueries({ queryKey: ["studio-courses"] });
      navigate("/studio");
    },
    onError: (error) =>
      toast.error(error?.response?.data?.message || "The course could not be deleted."),
  });

  const checks = useMemo(
    () => [
      {
        label: "Title and description",
        done: course.title?.length >= 3 && course.description?.length >= 20,
      },
      { label: "Category and level", done: Boolean(course.category) },
      { label: "Cover image", done: Boolean(course.thumbnail || course.imageUrl) },
      { label: "At least one section", done: (course.sectionCount ?? 0) > 0 },
      { label: "At least one published lesson", done: (course.lessonCount ?? 0) > 0 },
    ],
    [course],
  );

  const ready = checks.every((check) => check.done);

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
      <Card>
        <h2 className="text-[15px] font-semibold tracking-[-0.02em]">Ready to publish?</h2>
        <p className="mt-1 text-[13px] leading-6 text-text-muted">
          Publishing puts the course in the catalog immediately. Learners can enrol and your
          lessons become visible to them.
        </p>

        <ul className="mt-4 space-y-2.5">
          {checks.map((check) => (
            <li key={check.label} className="flex items-center gap-2.5 text-[13px]">
              <span
                className={cn(
                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
                  check.done ? "bg-success-soft text-success" : "bg-sage text-text-muted",
                )}
              >
                {check.done ? (
                  <Check size={12} aria-hidden="true" />
                ) : (
                  <AlertCircle size={12} aria-hidden="true" />
                )}
              </span>
              <span className={check.done ? "text-text-primary" : "text-text-secondary"}>
                {check.label}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border-subtle pt-4">
          {course.status === "published" ? (
            <Badge variant="success" size="md" dot>
              Published
            </Badge>
          ) : (
            <Button
              size="sm"
              iconLeft={Rocket}
              disabled={!ready || course.status === "archived"}
              loading={publishMutation.isPending}
              onClick={() => publishMutation.mutate()}
            >
              Publish course
            </Button>
          )}

          {course.status !== "archived" && (
            <Button
              size="sm"
              variant="secondary"
              loading={archiveMutation.isPending}
              onClick={() => archiveMutation.mutate()}
            >
              Archive
            </Button>
          )}

          <Button
            as={Link}
            to={`/courses/${course._id}`}
            size="sm"
            variant="ghost"
            iconRight={ArrowLeft}
            className={course.status !== "published" ? "pointer-events-none opacity-40" : ""}
          >
            View in catalog
          </Button>
        </div>

        {!ready && course.status !== "published" && (
          <p className="mt-3 text-[12px] text-text-muted">
            Finish the checklist above to enable publishing.
          </p>
        )}
      </Card>

      <Card variant="sage">
        <h2 className="text-[14px] font-semibold text-primary-strong">Danger zone</h2>
        <p className="mt-1.5 text-[13px] leading-6 text-text-secondary">
          Deleting removes the course, its sections, lessons and enrollments. This cannot be
          undone.
        </p>

        {confirmDelete ? (
          <div className="mt-4 flex items-center gap-2">
            <Button
              size="sm"
              variant="danger"
              loading={deleteMutation.isPending}
              onClick={() => deleteMutation.mutate()}
            >
              Delete permanently
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(false)}>
              Keep
            </Button>
          </div>
        ) : (
          <Button
            size="sm"
            variant="outline"
            className="mt-4"
            iconLeft={Trash2}
            onClick={() => setConfirmDelete(true)}
          >
            Delete course
          </Button>
        )}
      </Card>
    </div>
  );
};

/* ---------------------------------------------------------------
   Canvas workspace helpers
   --------------------------------------------------------------- */

const CANVAS_TOOLS = [
  { value: "lesson", label: "Lesson", icon: BookOpen },
  { value: "topic", label: "Topic", icon: FolderTree },
  { value: "tools", label: "Tools", icon: Wrench },
  { value: "node", label: "Node connection", icon: Link2 },
];

const TOOL_HINTS = {
  lesson: {
    eyebrow: "Lesson tool",
    title: "Lessons",
    icon: BookOpen,
  },
  topic: {
    eyebrow: "Topic tool",
    title: "Topics",
    icon: FolderTree,
  },
  tools: {
    eyebrow: "Studio tools",
    title: "Course tools",
    icon: Wrench,
  },
  node: {
    eyebrow: "Node connection",
    title: "Canvas connections",
    icon: Link2,
  },
};

const readStorage = (key, fallback) => {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const InspectorShell = ({ icon: Icon, eyebrow, title, onClose, children }) => (
  <div className="flex h-full min-h-0 flex-col">
    <div className="flex items-center gap-2.5 border-b border-line bg-surface/95 px-4 py-3.5 backdrop-blur">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sage to-mint text-primary-strong shadow-[var(--shadow-xs)]">
        <Icon size={15} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        {eyebrow && (
          <p className="text-[10.5px] font-medium uppercase tracking-[0.08em] text-text-muted">
            {eyebrow}
          </p>
        )}
        <p className="truncate text-[13.5px] font-semibold tracking-[-0.02em] text-text-primary">
          {title}
        </p>
      </div>
      {onClose && (
        <button
          type="button"
          aria-label="Close panel"
          onClick={onClose}
          className="flex h-7 w-7 items-center justify-center rounded-full text-text-muted transition-colors hover:bg-sage hover:text-text-primary"
        >
          <X size={14} aria-hidden="true" />
        </button>
      )}
    </div>
    <div className="min-h-0 flex-1 overflow-y-auto p-4">{children}</div>
  </div>
);

const ListRow = ({ icon: Icon, title, meta, trailing, active, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={cn(
      "flex w-full items-center gap-2.5 rounded-[10px] border px-3 py-2.5 text-left transition-colors",
      active
        ? "border-primary/40 bg-mint/50"
        : "border-line bg-surface hover:border-border-strong hover:bg-sage/50",
    )}
  >
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-sage text-primary-strong">
      <Icon size={13} aria-hidden="true" />
    </span>
    <span className="min-w-0 flex-1">
      <span className="block truncate text-[12.5px] font-medium text-text-primary">
        {title}
      </span>
      <span className="mt-0.5 block truncate text-[11px] text-text-muted">{meta}</span>
    </span>
    {trailing}
  </button>
);

const TopicForm = ({ initial, onSubmit, onCancel, isSaving, submitLabel }) => {
  const [title, setTitle] = useState(initial?.title || "");
  const [description, setDescription] = useState(initial?.description || "");

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (title.trim().length < 2) {
          toast.error("Topics need a title of at least 2 characters.");
          return;
        }
        onSubmit({ title: title.trim(), description: description.trim() });
      }}
    >
      <div className="space-y-4 rounded-2xl border border-line bg-background/50 p-4">
        <Field label="Topic title" hint="Keep it short and clear. Learners see this on the course page.">
          <input
            className={fieldClass}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={150}
            placeholder="e.g. Debugging in production"
          />
        </Field>

        <Field label="Description (optional)">
          <textarea
            className={cn(fieldClass, "h-24 resize-y py-2.5")}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            maxLength={500}
            placeholder="What does this topic cover?"
          />
        </Field>
        <p className="text-right text-[11px] tabular-nums text-text-muted">
          {description.length}/500
        </p>
      </div>

      <div className="flex items-center justify-end gap-2">
        <Button type="button" size="sm" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="sm" loading={isSaving}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
};

/* ---------------------------------------------------------------
   Course canvas workspace
   --------------------------------------------------------------- */

const CourseWorkspace = ({ course, categories, courseId }) => {
  const outletContext = useOutletContext();
  const onMenuClick = outletContext?.onMenuClick;
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);

  const [activeTool, setActiveTool] = useState("lesson");
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [inspectorWidth, setInspectorWidth] = useState(INSPECTOR_DEFAULT_WIDTH);
  const editorBodyRef = useRef(null);
  const [selection, setSelection] = useState(null);
  const [creatingLesson, setCreatingLesson] = useState(false);
  const [creatingTopic, setCreatingTopic] = useState(false);
  const [newLessonSectionId, setNewLessonSectionId] = useState("");
  const [connectionSource, setConnectionSource] = useState(null);
  const [toolsTab, setToolsTab] = useState("details");

  const positionKey = `skillhub-studio-canvas:${courseId}`;
  const linkKey = `skillhub-studio-links:${courseId}`;
  const [savedPositions, setSavedPositions] = useState(() =>
    readStorage(positionKey, {}),
  );
  const [customLinks, setCustomLinks] = useState(() => {
    const stored = readStorage(linkKey, []);
    return Array.isArray(stored) ? stored : [];
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(positionKey, JSON.stringify(savedPositions));
    } catch {
      // The canvas still works without saved positions.
    }
  }, [positionKey, savedPositions]);

  useEffect(() => {
    try {
      window.localStorage.setItem(linkKey, JSON.stringify(customLinks));
    } catch {
      // Extra connections are a visual aid; losing them is harmless.
    }
  }, [linkKey, customLinks]);

  const sectionsQuery = useQuery({
    queryKey: ["studio-sections", courseId],
    queryFn: () => studioApi.getCourseSections(courseId),
  });

  const sections = useMemo(
    () => sectionsQuery.data?.data ?? [],
    [sectionsQuery.data],
  );

  const lessonQueries = useQueries({
    queries: sections.map((section) => ({
      queryKey: ["studio-lessons", section._id],
      queryFn: () => studioApi.getSectionLessons(section._id),
    })),
  });

  const lessonsBySection = useMemo(() => {
    const map = {};
    sections.forEach((section, index) => {
      map[section._id] = lessonQueries[index]?.data?.data ?? [];
    });
    return map;
  }, [sections, lessonQueries]);

  const lessonsLoading = lessonQueries.some((query) => query.isLoading);
  const lessonsError = lessonQueries.some((query) => query.isError);

  const refreshCourse = () => {
    queryClient.invalidateQueries({ queryKey: ["studio-course", courseId] });
    queryClient.invalidateQueries({ queryKey: ["studio-courses"] });
    queryClient.invalidateQueries({ queryKey: ["courses"] });
  };

  const refreshCurriculum = () => {
    queryClient.invalidateQueries({ queryKey: ["studio-sections", courseId] });
    refreshCourse();
  };

  /* ---------------- mutations ---------------- */

  const updateMutation = useMutation({
    mutationFn: (payload) => studioApi.updateCourse(courseId, payload),
    onSuccess: () => {
      toast.success("Course details saved");
      refreshCourse();
    },
    onError: (error) =>
      toast.error(error?.response?.data?.message || "The course could not be saved."),
  });

  const uploadMutation = useMutation({
    mutationFn: (file) => studioApi.uploadCourseThumbnail(courseId, file),
    onSuccess: () => {
      toast.success("Cover image updated");
      refreshCourse();
    },
    onError: (error) =>
      toast.error(
        error?.response?.data?.message || "The cover image could not be uploaded.",
      ),
  });

  const createSectionMutation = useMutation({
    mutationFn: (payload) => studioApi.createSection(courseId, payload),
    onSuccess: (response) => {
      toast.success("Topic added");
      setCreatingTopic(false);
      refreshCurriculum();
      const id = response?.data?._id;
      if (id) {
        setActiveTool("topic");
        setSelection({ kind: "topic", id });
        setInspectorOpen(true);
      }
    },
    onError: (error) =>
      toast.error(error?.response?.data?.message || "The topic could not be added."),
  });

  const updateSectionMutation = useMutation({
    mutationFn: ({ sectionId, payload }) =>
      studioApi.updateSection(sectionId, payload),
    onSuccess: () => {
      toast.success("Topic updated");
      refreshCurriculum();
    },
    onError: (error) =>
      toast.error(error?.response?.data?.message || "The topic could not be saved."),
  });

  const deleteSectionMutation = useMutation({
    mutationFn: (sectionId) => studioApi.deleteSection(sectionId),
    onSuccess: (_response, sectionId) => {
      toast.success("Topic removed");
      if (selection?.kind === "topic" && selection.id === sectionId) {
        setSelection(null);
      }
      refreshCurriculum();
    },
    onError: (error) =>
      toast.error(error?.response?.data?.message || "The topic could not be removed."),
  });

  const reorderSectionsMutation = useMutation({
    mutationFn: (ids) => studioApi.reorderSections(courseId, ids),
    onSuccess: () => {
      toast.success("Topic order saved");
      refreshCurriculum();
    },
    onError: (error) => {
      toast.error(
        error?.response?.data?.message || "The new topic order could not be saved.",
      );
    },
  });

  const reorderLessonsMutation = useMutation({
    mutationFn: ({ sectionId, ids }) =>
      studioApi.reorderLessons(sectionId, ids),
    onSuccess: (_response, variables) => {
      toast.success("Lesson order saved");
      queryClient.invalidateQueries({ queryKey: ["studio-lessons", variables.sectionId] });
    },
    onError: (error) =>
      toast.error(
        error?.response?.data?.message || "The new lesson order could not be saved.",
      ),
  });

  const createLessonMutation = useMutation({
    mutationFn: ({ sectionId, payload }) =>
      studioApi.createLesson(sectionId, payload),
    onSuccess: (response, variables) => {
      toast.success("Lesson added");
      queryClient.invalidateQueries({ queryKey: ["studio-lessons", variables.sectionId] });
      refreshCurriculum();
      setCreatingLesson(false);
      const id = response?.data?._id;
      if (id) {
        setSelection({ kind: "lesson", id });
        setInspectorOpen(true);
      }
    },
    onError: (error) =>
      toast.error(error?.response?.data?.message || "The lesson could not be saved."),
  });

  const updateLessonMutation = useMutation({
    mutationFn: ({ lessonId, payload }) => studioApi.updateLesson(lessonId, payload),
    onSuccess: (_response, variables) => {
      toast.success("Lesson updated");
      queryClient.invalidateQueries({ queryKey: ["studio-lessons", variables.sectionId] });
      refreshCurriculum();
    },
    onError: (error) =>
      toast.error(error?.response?.data?.message || "The lesson could not be updated."),
  });

  const publishLessonMutation = useMutation({
    mutationFn: studioApi.publishLesson,
    onSuccess: () => {
      toast.success("Lesson published");
      queryClient.invalidateQueries({ queryKey: ["studio-lessons"] });
      refreshCurriculum();
    },
    onError: (error) =>
      toast.error(error?.response?.data?.message || "The lesson could not be published."),
  });

  const deleteLessonMutation = useMutation({
    mutationFn: (lessonId) => studioApi.deleteLesson(lessonId),
    onSuccess: (_response, lessonId) => {
      toast.success("Lesson removed");
      if (selection?.kind === "lesson" && selection.id === lessonId) {
        setSelection(null);
      }
      queryClient.invalidateQueries({ queryKey: ["studio-lessons"] });
      refreshCurriculum();
    },
    onError: (error) =>
      toast.error(error?.response?.data?.message || "The lesson could not be removed."),
  });

  /* ---------------- canvas data ---------------- */

  const nodes = useMemo(() => {
    const list = [];
    sections.forEach((section) => {
      const sectionLessons = lessonsBySection[section._id] || [];
      list.push({
        id: `topic:${section._id}`,
        kind: "topic",
        sectionId: section._id,
        title: section.title,
        meta: `${sectionLessons.length} ${sectionLessons.length === 1 ? "lesson" : "lessons"}`,
      });
      sectionLessons.forEach((lesson) => {
        list.push({
          id: `lesson:${lesson._id}`,
          kind: "lesson",
          sectionId: section._id,
          lessonId: lesson._id,
          title: lesson.title,
          meta: `${lesson.duration ?? 0} min`,
          status: lesson.status,
        });
      });
    });
    return list;
  }, [sections, lessonsBySection]);

  const defaultPositions = useMemo(() => {
    const map = {};
    sections.forEach((section, sectionIndex) => {
      const x = 64 + sectionIndex * (NODE_WIDTH + 92);
      map[`topic:${section._id}`] = { x, y: 72 };
      (lessonsBySection[section._id] || []).forEach((lesson, lessonIndex) => {
        map[`lesson:${lesson._id}`] = {
          x,
          y: 72 + TOPIC_HEIGHT + 46 + lessonIndex * (LESSON_HEIGHT + LESSON_GAP),
        };
      });
    });
    return map;
  }, [sections, lessonsBySection]);

  const positions = useMemo(() => {
    const map = {};
    nodes.forEach((node) => {
      map[node.id] =
        savedPositions[node.id] || defaultPositions[node.id] || { x: 64, y: 72 };
    });
    return map;
  }, [nodes, savedPositions, defaultPositions]);

  const structureEdges = useMemo(() => {
    const list = [];
    sections.forEach((section) => {
      (lessonsBySection[section._id] || []).forEach((lesson) => {
        list.push({
          id: `edge:${section._id}:${lesson._id}`,
          from: `topic:${section._id}`,
          to: `lesson:${lesson._id}`,
          kind: "structure",
        });
      });
    });
    return list;
  }, [sections, lessonsBySection]);

  const edges = useMemo(
    () => [
      ...structureEdges,
      ...customLinks
        .filter((link) => link?.from && link?.to)
        .map((link) => ({
          id: `custom:${link.from}:${link.to}`,
          from: link.from,
          to: link.to,
          kind: "custom",
        })),
    ],
    [structureEdges, customLinks],
  );

  const nodeById = useMemo(() => {
    const map = new Map();
    nodes.forEach((node) => map.set(node.id, node));
    return map;
  }, [nodes]);

  const selectedSection =
    selection?.kind === "topic"
      ? sections.find((section) => section._id === selection.id) || null
      : null;

  let selectedLessonInfo = null;
  if (selection?.kind === "lesson") {
    for (const section of sections) {
      const lessons = lessonsBySection[section._id] || [];
      const index = lessons.findIndex((lesson) => lesson._id === selection.id);
      if (index >= 0) {
        selectedLessonInfo = { lesson: lessons[index], section, lessons, index };
        break;
      }
    }
  }

  const allLessons = useMemo(
    () =>
      sections.flatMap((section) =>
        (lessonsBySection[section._id] || []).map((lesson) => ({
          lesson,
          section,
        })),
      ),
    [sections, lessonsBySection],
  );

  const safeNewLessonSectionId = sections.some(
    (section) => section._id === newLessonSectionId,
  )
    ? newLessonSectionId
    : sections[0]?._id || "";

  /* ---------------- actions ---------------- */

  const selectTool = (value) => {
    setActiveTool(value);
    setInspectorOpen(true);
    setCreatingLesson(false);
    setCreatingTopic(false);
    setConnectionSource(null);
    if (value === "lesson" && selection?.kind !== "lesson") setSelection(null);
    if (value === "topic" && selection?.kind !== "topic") setSelection(null);
  };

  const startAddLesson = () => {
    if (sections.length === 0) {
      toast.error("Add a topic first, then add lessons inside it.");
      selectTool("topic");
      setCreatingTopic(true);
      return;
    }
    setActiveTool("lesson");
    setInspectorOpen(true);
    setCreatingLesson(true);
    setCreatingTopic(false);
    setSelection(null);
    setNewLessonSectionId(
      selection?.kind === "topic" ? selection.id : sections[0]?._id || "",
    );
  };

  const startAddTopic = () => {
    setActiveTool("topic");
    setInspectorOpen(true);
    setCreatingTopic(true);
    setCreatingLesson(false);
    setSelection(null);
  };

  const handleNodeClick = (node) => {
    if (activeTool === "node") {
      if (!connectionSource) {
        setConnectionSource(node.id);
        return;
      }
      if (connectionSource === node.id) {
        setConnectionSource(null);
        return;
      }

      const pair = [connectionSource, node.id].sort();
      const exists = customLinks.some(
        (link) => link.from === pair[0] && link.to === pair[1],
      );

      setCustomLinks((previous) =>
        exists
          ? previous.filter(
              (link) => !(link.from === pair[0] && link.to === pair[1]),
            )
          : [...previous, { from: pair[0], to: pair[1] }],
      );
      setConnectionSource(null);
      toast.success(exists ? "Connection removed" : "Nodes connected");
      return;
    }

    setCreatingLesson(false);
    setCreatingTopic(false);

    setInspectorOpen(true);

    if (node.kind === "lesson") {
      setActiveTool("lesson");
      setSelection({ kind: "lesson", id: node.lessonId });
    } else {
      setActiveTool("topic");
      setSelection({ kind: "topic", id: node.sectionId });
    }
  };

  const moveNode = (nodeId, nextPosition) => {
    setSavedPositions((previous) => ({ ...previous, [nodeId]: nextPosition }));
  };

  const moveSection = (section, direction) => {
    const index = sections.findIndex((item) => item._id === section._id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= sections.length) return;

    const ids = sections.map((item) => item._id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    reorderSectionsMutation.mutate(ids);
  };

  const moveLesson = (section, lesson, direction) => {
    const lessons = lessonsBySection[section._id] || [];
    const index = lessons.findIndex((item) => item._id === lesson._id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= lessons.length) return;

    const ids = lessons.map((item) => item._id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    reorderLessonsMutation.mutate({ sectionId: section._id, ids });
  };

  const handleFile = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!/^image\/(jpeg|png|webp|avif)$/i.test(file.type)) {
      toast.error("Use a JPEG, PNG, WebP or AVIF image.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      toast.error("Cover images must be 8 MB or smaller.");
      return;
    }

    uploadMutation.mutate(file);
  };

  /* ---------------- canvas overlay ---------------- */

  let canvasOverlay = null;

  if (sectionsQuery.isLoading) {
    canvasOverlay = (
      <div
        role="status"
        className="rounded-full border border-line bg-surface px-4 py-2 text-[12.5px] text-text-muted shadow-[var(--shadow-sm)]"
      >
        Loading your canvas…
      </div>
    );
  } else if (sectionsQuery.isError) {
    canvasOverlay = (
      <div className="pointer-events-auto max-w-sm rounded-[12px] border border-line bg-surface p-5 text-center shadow-[var(--shadow-card)]">
        <p className="text-[13px] font-medium text-text-primary">
          The canvas could not be loaded.
        </p>
        <Button
          size="sm"
          variant="secondary"
          className="mt-3"
          onClick={() => sectionsQuery.refetch()}
        >
          Try again
        </Button>
      </div>
    );
  } else if (lessonsLoading) {
    canvasOverlay = (
      <div
        role="status"
        className="rounded-full border border-line bg-surface px-4 py-2 text-[12.5px] text-text-muted shadow-[var(--shadow-sm)]"
      >
        Loading lessons…
      </div>
    );
  } else if (lessonsError) {
    canvasOverlay = (
      <div className="pointer-events-auto max-w-sm rounded-[12px] border border-line bg-surface p-5 text-center shadow-[var(--shadow-card)]">
        <p className="text-[13px] font-medium text-text-primary">
          Some lessons could not be loaded.
        </p>
        <Button
          size="sm"
          variant="secondary"
          className="mt-3"
          onClick={() =>
            lessonQueries.forEach((query) => {
              if (query.isError) query.refetch();
            })
          }
        >
          Try again
        </Button>
      </div>
    );
  } else if (nodes.length === 0) {
    canvasOverlay = (
      <div className="max-w-sm rounded-[14px] border border-dashed border-border-strong bg-surface/80 px-6 py-8 text-center">
        <p className="font-display text-[16px] font-semibold tracking-[-0.02em] text-text-primary">
          Your canvas is blank
        </p>
        <p className="mt-1 text-[12.5px] leading-5 text-text-muted">
          Add a topic from the top bar, then add lessons inside it.
        </p>
      </div>
    );
  }

  /* ---------------- inspector ---------------- */

  const toolMeta = TOOL_HINTS[activeTool];

  const inspectorHeaderClose = () => setInspectorOpen(false);

  const startInspectorResize = (event) => {
    event.preventDefault();
    const body = editorBodyRef.current;
    if (!body) return;
    const rect = body.getBoundingClientRect();

    const handleMove = (moveEvent) => {
      setInspectorWidth(
        getInspectorWidth({
          bodyWidth: rect.width,
          bodyRight: rect.right,
          clientX: moveEvent.clientX,
        }),
      );
    };
    const handleUp = () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  };

  let inspectorContent = null;

  if (activeTool === "lesson") {
    if (creatingLesson) {
      inspectorContent = (
        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-background/50 p-4">
            <Field label="Topic" hint="Pick the topic where this lesson will live.">
              <select
                className={compactFieldClass}
                value={safeNewLessonSectionId}
                onChange={(event) => setNewLessonSectionId(event.target.value)}
              >
                {sections.map((section) => (
                  <option key={section._id} value={section._id}>
                    {section.title}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <LessonAuthoringEditor
            key={`new-lesson-${safeNewLessonSectionId}`}
            submitLabel="Add lesson"
            isSaving={createLessonMutation.isPending}
            onCancel={() => setCreatingLesson(false)}
            onSubmit={(payload) => {
              const sectionId = safeNewLessonSectionId;
              if (!sectionId) {
                toast.error("Add a topic first, then add lessons inside it.");
                return;
              }
              createLessonMutation.mutate({
                sectionId,
                payload: {
                  ...payload,
                  order: (lessonsBySection[sectionId] || []).length + 1,
                },
              });
            }}
          />
        </div>
      );
    } else if (selectedLessonInfo) {
      const { lesson, section, lessons, index } = selectedLessonInfo;
      const isSavingOrder = reorderLessonsMutation.isPending;

      inspectorContent = (
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Badge
              variant={lesson.status === "published" ? "success" : "warning"}
              size="sm"
            >
              {lesson.status === "published" ? "Published" : "Draft"}
            </Badge>
            <span className="truncate text-[11.5px] text-text-muted">
              {section.title} · {lesson.duration ?? 0} min
            </span>

            <div className="ml-auto flex items-center gap-1">
              <button
                type="button"
                aria-label="Move lesson up"
                disabled={index === 0 || isSavingOrder}
                onClick={() => moveLesson(section, lesson, -1)}
                className="rounded-full p-1.5 text-text-muted hover:bg-sage hover:text-primary-strong disabled:opacity-30"
              >
                <ArrowUp size={12} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Move lesson down"
                disabled={index === lessons.length - 1 || isSavingOrder}
                onClick={() => moveLesson(section, lesson, 1)}
                className="rounded-full p-1.5 text-text-muted hover:bg-sage hover:text-primary-strong disabled:opacity-30"
              >
                <ArrowDown size={12} aria-hidden="true" />
              </button>
              {lesson.status !== "published" && (
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  iconLeft={Rocket}
                  loading={
                    publishLessonMutation.isPending &&
                    publishLessonMutation.variables === lesson._id
                  }
                  onClick={() => publishLessonMutation.mutate(lesson._id)}
                >
                  Publish
                </Button>
              )}
              <button
                type="button"
                aria-label={`Delete ${lesson.title}`}
                disabled={deleteLessonMutation.isPending}
                onClick={() => {
                  if (window.confirm(`Remove “${lesson.title}” from this topic?`)) {
                    deleteLessonMutation.mutate(lesson._id);
                  }
                }}
                className="rounded-full p-1.5 text-text-muted hover:bg-error-soft hover:text-error"
              >
                <Trash2 size={13} aria-hidden="true" />
              </button>
            </div>
          </div>

          <LessonAuthoringEditor
            key={lesson._id}
            lesson={lesson}
            submitLabel="Save lesson"
            isSaving={updateLessonMutation.isPending}
            onCancel={() => setSelection(null)}
            onSubmit={(payload) =>
              updateLessonMutation.mutate({
                lessonId: lesson._id,
                sectionId: section._id,
                payload,
              })
            }
          />
        </div>
      );
    } else {
      inspectorContent = (
        <div>
          <p className="mb-3 text-[12.5px] leading-5 text-text-muted">
            Select a lesson node on the canvas to edit it, or add a new lesson.
          </p>

          {allLessons.length === 0 ? (
            <div className="rounded-[12px] border border-dashed border-border-strong bg-background p-5 text-center">
              <p className="text-[12.5px] text-text-muted">
                No lessons yet. Add a lesson to start building this course.
              </p>
            </div>
          ) : (
            <ul className="space-y-2">
              {allLessons.map(({ lesson, section }) => (
                <li key={lesson._id}>
                  <ListRow
                    icon={BookOpen}
                    title={lesson.title}
                    meta={`${section.title} · ${lesson.duration ?? 0} min`}
                    active={selection?.kind === "lesson" && selection.id === lesson._id}
                    trailing={
                      <Badge
                        variant={lesson.status === "published" ? "success" : "warning"}
                        size="sm"
                      >
                        {lesson.status === "published" ? "Published" : "Draft"}
                      </Badge>
                    }
                    onClick={() => {
                      setCreatingLesson(false);
                      setSelection({ kind: "lesson", id: lesson._id });
                      setInspectorOpen(true);
                    }}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      );
    }
  } else if (activeTool === "topic") {
    if (creatingTopic) {
      inspectorContent = (
        <TopicForm
          onSubmit={(payload) =>
            createSectionMutation.mutate({
              ...payload,
              order: sections.length + 1,
            })
          }
          onCancel={() => setCreatingTopic(false)}
          isSaving={createSectionMutation.isPending}
          submitLabel="Add topic"
        />
      );
    } else if (selectedSection) {
      const index = sections.findIndex((item) => item._id === selectedSection._id);
      const sectionLessonCount = (lessonsBySection[selectedSection._id] || []).length;

      inspectorContent = (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11.5px] text-text-muted">
              {sectionLessonCount} {sectionLessonCount === 1 ? "lesson" : "lessons"} in this topic
            </span>
            <div className="ml-auto flex items-center gap-1">
              <button
                type="button"
                aria-label="Move topic up"
                disabled={index === 0 || reorderSectionsMutation.isPending}
                onClick={() => moveSection(selectedSection, -1)}
                className="rounded-full p-1.5 text-text-muted hover:bg-sage hover:text-primary-strong disabled:opacity-30"
              >
                <ArrowUp size={12} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Move topic down"
                disabled={
                  index === sections.length - 1 || reorderSectionsMutation.isPending
                }
                onClick={() => moveSection(selectedSection, 1)}
                className="rounded-full p-1.5 text-text-muted hover:bg-sage hover:text-primary-strong disabled:opacity-30"
              >
                <ArrowDown size={12} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={`Delete topic ${selectedSection.title}`}
                disabled={deleteSectionMutation.isPending}
                onClick={() => {
                  if (
                    window.confirm(
                      `Remove “${selectedSection.title}” and its lessons from this course?`,
                    )
                  ) {
                    deleteSectionMutation.mutate(selectedSection._id);
                  }
                }}
                className="rounded-full p-1.5 text-text-muted hover:bg-error-soft hover:text-error"
              >
                <Trash2 size={13} aria-hidden="true" />
              </button>
            </div>
          </div>

          <TopicForm
            key={selectedSection._id}
            initial={selectedSection}
            onSubmit={(payload) =>
              updateSectionMutation.mutate({
                sectionId: selectedSection._id,
                payload,
              })
            }
            onCancel={() => setSelection(null)}
            isSaving={updateSectionMutation.isPending}
            submitLabel="Save topic"
          />

          {sectionLessonCount > 0 && (
            <div className="border-t border-border-subtle pt-4">
              <p className="mb-2 text-[12px] font-medium text-text-secondary">
                Lessons in this topic
              </p>
              <ul className="space-y-2">
                {(lessonsBySection[selectedSection._id] || []).map((lesson) => (
                  <li key={lesson._id}>
                    <ListRow
                      icon={BookOpen}
                      title={lesson.title}
                      meta={`${lesson.duration ?? 0} min · ${
                        lesson.status === "published" ? "Published" : "Draft"
                      }`}
                      onClick={() => {
                        setActiveTool("lesson");
                        setSelection({ kind: "lesson", id: lesson._id });
                        setInspectorOpen(true);
                      }}
                    />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      );
    } else {
      inspectorContent = (
        <div>
          <p className="mb-3 text-[12.5px] leading-5 text-text-muted">
            Select a topic node on the canvas to edit it, reorder it, or add a new topic.
          </p>

          {sections.length === 0 ? (
            <div className="rounded-[12px] border border-dashed border-border-strong bg-background p-5 text-center">
              <p className="text-[12.5px] text-text-muted">
                No topics yet. Add a topic to group your lessons.
              </p>
            </div>
          ) : (
            <ul className="space-y-2">
              {sections.map((section, index) => (
                <li key={section._id}>
                  <ListRow
                    icon={FolderTree}
                    title={`${index + 1}. ${section.title}`}
                    meta={`${(lessonsBySection[section._id] || []).length} lessons`}
                    active={selection?.kind === "topic" && selection.id === section._id}
                    onClick={() => {
                      setCreatingTopic(false);
                      setSelection({ kind: "topic", id: section._id });
                    }}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      );
    }
  } else if (activeTool === "tools") {
    const toolTabs = [
      { value: "details", label: "Details" },
      { value: "cover", label: "Cover" },
      { value: "publish", label: "Publish" },
    ];

    inspectorContent = (
      <div>
        <div className="mb-4 flex items-center gap-1 rounded-full border border-line bg-surface p-1">
          {toolTabs.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={toolsTab === item.value}
              onClick={() => setToolsTab(item.value)}
              className={cn(
                "h-8 flex-1 rounded-full px-3 text-[12.5px] font-medium transition-colors",
                toolsTab === item.value
                  ? "bg-primary text-white"
                  : "text-text-secondary hover:bg-sage hover:text-primary-strong",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        {toolsTab === "details" &&
          (categories?.length ? (
            <BasicsForm
              key={course._id}
              initial={course}
              categories={categories}
              onSubmit={(payload) => updateMutation.mutate(payload)}
              submitLabel="Save details"
              isSaving={updateMutation.isPending}
            />
          ) : (
            <p className="text-[13px] text-text-muted">Loading categories…</p>
          ))}

        {toolsTab === "cover" && (
          <div>
            <h2 className="text-[14px] font-semibold tracking-[-0.02em]">Cover image</h2>
            <p className="mt-1 text-[12.5px] leading-6 text-text-muted">
              This is what learners see in the catalog and at the top of the lesson
              workspace.
            </p>

            <CourseThumbnail
              imageUrl={course.thumbnail || course.imageUrl}
              title={course.title}
              categoryName={
                typeof course.category === "object" ? course.category?.name : undefined
              }
              className="mt-3 aspect-[16/10] w-full"
            />

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handleFile}
              className="sr-only"
            />

            <Button
              size="sm"
              variant="secondary"
              className="mt-3 w-full"
              iconLeft={ImagePlus}
              loading={uploadMutation.isPending}
              onClick={() => fileInputRef.current?.click()}
            >
              {course.imageUrl ? "Replace image" : "Upload image"}
            </Button>

            <p className="mt-2 text-[11.5px] leading-5 text-text-muted">
              JPEG, PNG, WebP or AVIF up to 8 MB.
            </p>

            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-border-subtle pt-4 text-center">
              {[
                { label: "Sections", value: course.sectionCount ?? sections.length },
                {
                  label: "Lessons",
                  value: course.totalLessonCount ?? course.lessonCount ?? allLessons.length,
                },
                { label: "Learners", value: course.enrollmentCount ?? 0 },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="text-[16px] font-semibold tabular-nums text-text-primary">
                    {stat.value}
                  </p>
                  <p className="text-[12.5px] text-text-muted">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {toolsTab === "publish" && <PublishingTab course={course} />}
      </div>
    );
  } else if (activeTool === "node") {
    inspectorContent = (
      <div className="space-y-4">
        <div className="rounded-[10px] bg-sage/60 px-3 py-2.5 text-[12.5px] leading-5 text-text-secondary">
          Drag any node to arrange the canvas. Click one node, then another node, to
          add an extra dashed connection. Click the same pair again to remove it.
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          {[
            { label: "Topics", value: sections.length },
            { label: "Lessons", value: allLessons.length },
            { label: "Extra links", value: customLinks.length },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-[10px] border border-line bg-surface px-2 py-2.5"
            >
              <p className="text-[16px] font-semibold tabular-nums text-text-primary">
                {stat.value}
              </p>
              <p className="text-[11px] text-text-muted">{stat.label}</p>
            </div>
          ))}
        </div>

        {customLinks.length > 0 && (
          <div>
            <p className="mb-2 text-[12px] font-medium text-text-secondary">
              Extra connections
            </p>
            <ul className="space-y-1.5">
              {customLinks.map((link) => (
                <li
                  key={`${link.from}:${link.to}`}
                  className="flex items-center justify-between gap-2 rounded-[9px] border border-line bg-surface px-3 py-2 text-[12px]"
                >
                  <span className="min-w-0 truncate text-text-primary">
                    {nodeById.get(link.from)?.title || link.from}{" "}
                    <span className="text-text-muted">→</span>{" "}
                    {nodeById.get(link.to)?.title || link.to}
                  </span>
                  <button
                    type="button"
                    aria-label="Remove connection"
                    onClick={() =>
                      setCustomLinks((previous) =>
                        previous.filter(
                          (item) =>
                            !(item.from === link.from && item.to === link.to),
                        ),
                      )
                    }
                    className="rounded-full p-1 text-text-muted hover:bg-error-soft hover:text-error"
                  >
                    <X size={12} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap gap-2 border-t border-border-subtle pt-4">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => setSavedPositions({})}
          >
            Reset node layout
          </Button>
          {customLinks.length > 0 && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                setCustomLinks([]);
                setConnectionSource(null);
              }}
            >
              Clear extra connections
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100dvh-1rem)] min-h-[560px] flex-col overflow-hidden rounded-[14px] border border-line bg-surface shadow-[var(--shadow-card)] lg:h-[calc(100dvh-1.75rem)]">
      {/* Top toolbar — like a design tool window */}
      <div className="flex flex-wrap items-center gap-2 border-b border-line bg-surface px-3 py-2">
        <Link
          to="/studio"
          aria-label="Back to creator studio"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-text-secondary transition-colors hover:bg-sage hover:text-primary-strong"
        >
          <ArrowLeft size={16} aria-hidden="true" />
        </Link>

        {onMenuClick && (
          <button
            type="button"
            aria-label="Open navigation"
            onClick={onMenuClick}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-text-secondary transition-colors hover:bg-sage hover:text-primary-strong lg:hidden"
          >
            <Menu size={16} aria-hidden="true" />
          </button>
        )}

        <div className="min-w-0 max-w-[200px]">
          <p className="truncate text-[12.5px] font-semibold tracking-[-0.01em] text-text-primary">
            {course.title}
          </p>
          <p className="text-[10.5px] text-text-muted">
            Course studio · {course.status}
          </p>
        </div>

        <div
          role="toolbar"
          aria-label="Studio tools"
          className="order-last flex w-full items-center gap-1 overflow-x-auto rounded-[10px] bg-background-subtle p-1 sm:order-none sm:mx-auto sm:w-auto"
        >
          {CANVAS_TOOLS.map((tool) => {
            const Icon = tool.icon;
            const active = activeTool === tool.value;

            return (
              <button
                key={tool.value}
                type="button"
                aria-pressed={active}
                onClick={() => selectTool(tool.value)}
                className={cn(
                  "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[8px] px-3 text-[12px] font-medium transition-colors",
                  active
                    ? "bg-surface text-primary-strong shadow-[var(--shadow-xs)]"
                    : "text-text-secondary hover:bg-sage hover:text-primary-strong",
                )}
              >
                <Icon size={14} aria-hidden="true" />
                {tool.label}
              </button>
            );
          })}
        </div>

        <div className="ml-auto flex items-center gap-2">
          {!inspectorOpen && (
            <button
              type="button"
              onClick={() => setInspectorOpen(true)}
              aria-label="Open details panel"
              title="Open details panel"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-text-secondary transition-colors hover:bg-sage hover:text-primary-strong"
            >
              <PanelRight size={15} aria-hidden="true" />
            </button>
          )}
          {activeTool === "lesson" && (
            <Button size="sm" iconLeft={Plus} onClick={startAddLesson}>
              Add lesson
            </Button>
          )}
          {activeTool === "topic" && (
            <Button size="sm" iconLeft={Plus} onClick={startAddTopic}>
              Add topic
            </Button>
          )}
          <Badge
            variant={
              course.status === "published"
                ? "success"
                : course.status === "archived"
                  ? "neutral"
                  : "warning"
            }
            size="sm"
            dot
            className="hidden sm:inline-flex"
          >
            {course.status}
          </Badge>
        </div>
      </div>

      <div ref={editorBodyRef} className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <StudioCanvasBoard
          nodes={nodes}
          edges={edges}
          positions={positions}
          activeTool={activeTool}
          selection={selection}
          connectionSource={connectionSource}
          onMoveNode={moveNode}
          onNodeClick={handleNodeClick}
          onBackgroundClick={() => setConnectionSource(null)}
          overlay={canvasOverlay}
        />

        {inspectorOpen && (
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize details panel"
          title="Drag to resize panel. Double-click to reset."
          onPointerDown={startInspectorResize}
          onDoubleClick={() => setInspectorWidth(INSPECTOR_DEFAULT_WIDTH)}
          className="group hidden w-2 shrink-0 cursor-col-resize items-center justify-center bg-transparent transition-colors hover:bg-sage/50 lg:flex"
        >
          <span className="h-12 w-1 rounded-full bg-line transition-colors group-hover:bg-primary/60" />
        </div>
        )}
        {inspectorOpen && (
        <aside
          style={{ "--inspector-width": `${inspectorWidth}px` }}
          className="flex h-[46vh] w-full shrink-0 flex-col overflow-hidden border-t border-line bg-surface lg:h-auto lg:w-[var(--inspector-width)] lg:border-l-0 lg:border-t-0"
        >
          <InspectorShell
            icon={toolMeta.icon}
            eyebrow={toolMeta.eyebrow}
            title={
              activeTool === "lesson" && selectedLessonInfo
                ? selectedLessonInfo.lesson.title
                : activeTool === "lesson" && creatingLesson
                  ? "New lesson"
                  : activeTool === "topic" && selectedSection
                    ? selectedSection.title
                    : activeTool === "topic" && creatingTopic
                      ? "New topic"
                      : toolMeta.title
            }
            onClose={inspectorHeaderClose}
          >
            {inspectorContent}
          </InspectorShell>
        </aside>
        )}
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------
   Editor shell
   --------------------------------------------------------------- */

export const CourseEditorPage = () => {
  const { courseId } = useParams();

  const courseQuery = useQuery({
    queryKey: ["studio-course", courseId],
    queryFn: () => studioApi.getManagedCourse(courseId),
    enabled: Boolean(courseId),
  });

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: studioApi.getCategories,
    staleTime: 10 * 60 * 1000,
  });

  const course = courseQuery.data?.data;

  useEffect(() => {
    if (courseQuery.isError) {
      toast.error("This course could not be opened.");
    }
  }, [courseQuery.isError]);

  if (courseQuery.isLoading) {
    return (
      <div
        className="flex h-[calc(100dvh-1.5rem)] min-h-[560px] flex-col gap-4 rounded-[14px] border border-line bg-surface p-5"
        role="status"
      >
        <Skeleton className="h-9 w-2/3" />
        <Skeleton className="h-10 w-full rounded-[10px]" />
        <Skeleton className="h-full min-h-[320px] w-full rounded-[12px]" />
        <span className="sr-only">Loading the course editor…</span>
      </div>
    );
  }

  if (courseQuery.isError || !course) {
    return (
      <EmptyState
        tone="error"
        icon={AlertCircle}
        title="This course couldn't be opened"
        description="It may have been removed, or it belongs to another author."
        action={
          <Button as={Link} to="/studio" variant="secondary">
            Back to studio
          </Button>
        }
      />
    );
  }

  return (
    <CourseWorkspace
      key={course._id}
      course={course}
      categories={categoriesQuery.data?.data || []}
      courseId={courseId}
    />
  );
};

export default CourseEditorPage;
