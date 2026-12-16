import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  ImagePlus,
  Layers,
  Plus,
  Rocket,
  Trash2,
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
import CurriculumBuilder from "../components/CurriculumBuilder";

const DEMO_TAG = "skillhub-demo";

const fieldClass =
  "h-11 w-full rounded-[10px] border border-line bg-surface px-3.5 text-[13.5px] text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15";

const Field = ({ label, hint, error, children, className }) => (
  <label className={cn("block", className)}>
    <span className="text-[13px] font-medium text-text-secondary">{label}</span>
    <div className="mt-1.5">{children}</div>
    {error ? (
      <span className="mt-1 block text-[12px] text-error">{error}</span>
    ) : (
      hint && <span className="mt-1 block text-[12px] text-text-muted">{hint}</span>
    )}
  </label>
);

const TABS = [
  { value: "basics", label: "Details" },
  { value: "curriculum", label: "Curriculum" },
  { value: "publishing", label: "Publishing" },
];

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
    <form onSubmit={submit} className="space-y-5">
      <div className="flex items-center gap-2 rounded-[10px] bg-sage/60 px-3 py-2">
        <Layers size={14} className="text-primary-strong" aria-hidden="true" />
        <span className="text-[12.5px] font-semibold text-text-primary">
          Course details
        </span>
        <span className="ml-auto text-[11.5px] text-text-muted">
          Everything stays a draft until you publish it.
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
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

        <Field label="Overview" hint="Optional longer framing shown on the course page." className="sm:col-span-2">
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
                  className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_auto]"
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
                    className="flex h-11 w-11 items-center justify-center rounded-[10px] border border-line bg-surface text-text-muted hover:bg-error-soft hover:text-error"
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-border-subtle pt-4">
        <p className="text-[12px] text-text-muted">
          Everything stays a draft until you publish it.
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
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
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
                {check.done ? <Check size={12} aria-hidden="true" /> : <AlertCircle size={12} aria-hidden="true" />}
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
            iconRight={ArrowUpRight}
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
   Editor shell
   --------------------------------------------------------------- */

export const CourseEditorPage = () => {
  const { courseId } = useParams();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState("basics");
  const fileInputRef = useRef(null);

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

  const updateMutation = useMutation({
    mutationFn: (payload) => studioApi.updateCourse(courseId, payload),
    onSuccess: () => {
      toast.success("Course details saved");
      queryClient.invalidateQueries({ queryKey: ["studio-course", courseId] });
      queryClient.invalidateQueries({ queryKey: ["studio-courses"] });
      queryClient.invalidateQueries({ queryKey: ["courses"] });
    },
    onError: (error) =>
      toast.error(error?.response?.data?.message || "The course could not be saved."),
  });

  const uploadMutation = useMutation({
    mutationFn: (file) => studioApi.uploadCourseThumbnail(courseId, file),
    onSuccess: () => {
      toast.success("Cover image updated");
      queryClient.invalidateQueries({ queryKey: ["studio-course", courseId] });
      queryClient.invalidateQueries({ queryKey: ["studio-courses"] });
      queryClient.invalidateQueries({ queryKey: ["courses"] });
    },
    onError: (error) =>
      toast.error(error?.response?.data?.message || "The cover image could not be uploaded."),
  });

  useEffect(() => {
    if (courseQuery.isError) {
      toast.error("This course could not be opened.");
    }
  }, [courseQuery.isError]);

  if (courseQuery.isLoading) {
    return (
      <div className="space-y-4" role="status">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-9 w-2/3" />
        <Skeleton className="h-12 w-full rounded-full" />
        <Skeleton className="h-72 w-full rounded-[16px]" />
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

  return (
    <div>
      <PageHeader
        backTo="/studio"
        backLabel="Creator studio"
        eyebrow={course.status === "published" ? "Published course" : "Draft course"}
        title={course.title}
        description="Update the details, build the curriculum, then publish when it is ready."
        action={
          <Badge
            variant={
              course.status === "published"
                ? "success"
                : course.status === "archived"
                  ? "neutral"
                  : "warning"
            }
            size="md"
            dot
          >
            {course.status}
          </Badge>
        }
      />

      <div className="mt-6 flex flex-wrap items-center gap-1 rounded-full border border-line bg-surface p-1">
        {TABS.map((item) => (
          <button
            key={item.value}
            type="button"
            aria-pressed={tab === item.value}
            onClick={() => setTab(item.value)}
            className={cn(
              "h-9 rounded-full px-4 text-[13px] font-medium transition-colors",
              tab === item.value
                ? "bg-primary text-white"
                : "text-text-secondary hover:bg-sage hover:text-primary-strong",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {tab === "basics" && (
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
            <Card>
              {categoriesQuery.data?.data?.length ? (
                <BasicsForm
                  key={course._id}
                  initial={course}
                  categories={categoriesQuery.data.data}
                  onSubmit={(payload) => updateMutation.mutate(payload)}
                  submitLabel="Save details"
                  isSaving={updateMutation.isPending}
                />
              ) : (
                <p className="text-[13px] text-text-muted">Loading categories…</p>
              )}
            </Card>

            <Card className="lg:sticky lg:top-[92px]">
              <h2 className="text-[14px] font-semibold tracking-[-0.02em]">Cover image</h2>
              <p className="mt-1 text-[12.5px] leading-6 text-text-muted">
                This is what learners see in the catalog and at the top of the lesson workspace.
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
                  { label: "Sections", value: course.sectionCount ?? 0 },
                  { label: "Lessons", value: course.totalLessonCount ?? course.lessonCount ?? 0 },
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
            </Card>
          </div>
        )}

        {tab === "curriculum" && <CurriculumBuilder courseId={courseId} />}

        {tab === "publishing" && <PublishingTab course={course} />}
      </div>
    </div>
  );
};

export default CourseEditorPage;
