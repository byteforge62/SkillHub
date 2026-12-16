import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { useQueries, useQuery } from "@tanstack/react-query";
import {
  getQuizById,
  getQuizQuestions,
  submitQuizAttempt,
  getQuizAttemptById,
  getMyQuizAttempts,
  getResourceById,
} from "../api/learningApi";
import { BookOpen } from "lucide-react";

import { QuizResult } from "./quiz/QuizResult";
import { ContentBlock } from "./RichContent";
import { ResourceBadges } from "./ResourceBadges";
import { StudyPackPanel } from "./StudyPackPanel";
import VisualErrorBoundary from "./visual/VisualErrorBoundary";
import VisualLessonExplorer from "./visual/VisualLessonExplorer";
import VideoRecommendations from "./VideoRecommendations";
import { getSafeExternalUrl, isContentBlock } from "./lessonBlockUtils";
import { detectVideoSource } from "@/features/learning/utils/videoEmbed";
import queryClient from "@/lib/query";
import toolRegistry from "@/features/tools/toolRegistry";

export const LessonContent = ({
  lesson,
  courseTitle,
  sectionTitle,
  courseCategory,
}) => {

  const [quizStarted, setQuizStarted] = useState(false);
  const [showOnlyQuiz, setShowOnlyQuiz] = useState(false);

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});

  const [quizSubmitting, setQuizSubmitting] = useState(false);
  const [quizSubmitError, setQuizSubmitError] = useState("");
  const [quizResult, setQuizResult] = useState(null);

  const [selectedAttemptId, setSelectedAttemptId] = useState(null);


  const blocks = [...(lesson?.blocks || [])].sort(
    (a, b) => a.order - b.order
  );

  // YouTube videos explicitly added by the creator via a "video" block. When
  // present, these take precedence over auto-recommended videos.
  const authorVideos = useMemo(() => {
    return blocks
      .filter((block) => block?.type === "video" && block?.data?.url)
      .map((block) => {
        const source = detectVideoSource(block.data.url, {
          startSeconds: block.data.startSeconds,
          endSeconds: block.data.endSeconds,
        });
        if (!source?.embeddable || source.provider !== "youtube" || !source.id) {
          return null;
        }
        return {
          videoId: source.id,
          title: block.data.title || source.rangeLabel || "Lesson video",
          channelTitle: "Added by instructor",
          thumbnailUrl: source.thumbnail,
          embedUrl: source.embedUrl,
          watchUrl: source.watchUrl,
          publishedAt: null,
        };
      })
      .filter(Boolean);
  }, [blocks]);

  const resourceBlocks = blocks.filter((block) => block.type === "resource");
  const resourceQueries = useQueries({
    queries: resourceBlocks.map((block) => ({
      queryKey: ["resource", block.data?.resourceId],
      queryFn: () => getResourceById(block.data.resourceId),
      enabled: Boolean(block.data?.resourceId),
    })),
  });
  const resourceQueriesByBlockId = new Map(
    resourceBlocks.map((block, index) => [block._id, resourceQueries[index]])
  );

  const quizBlock = blocks.find(
    (block) => block.type === "quiz" && block.data?.quizId
  );

  const quizId = quizBlock?.data?.quizId;

  const {
    data: quizData,
    isLoading: quizLoading,
    isError: quizError,
  } = useQuery({
    queryKey: ["quiz", quizId],
    queryFn: () => getQuizById(quizId),
    enabled: Boolean(quizId),
  });

  const {
    data: quizQuestionsData,
    isLoading: quizQuestionsLoading,
    isError: quizQuestionsError,
  } = useQuery({
    queryKey: ["quiz-questions", quizId],
    queryFn: () => getQuizQuestions(quizId),
    enabled: Boolean(quizId),
  });

  const {
    data: savedAttemptData,
    isLoading: savedAttemptLoading,
    isError: savedAttemptError,
  } = useQuery({
    queryKey: ["quiz-attempt", selectedAttemptId],
    queryFn: () => getQuizAttemptById(selectedAttemptId),
    enabled: Boolean(selectedAttemptId),
  });

  const {
    data: quizAttemptsData,
    isLoading: quizAttemptsLoading,
    isError: quizAttemptsError,
    refetch: refetchQuizAttempts,
  } = useQuery({
    queryKey: ["quiz-attempts", quizId],
    queryFn: () => getMyQuizAttempts(quizId),
    enabled: Boolean(quizId && quizResult),
  });

  const questions = quizQuestionsData?.data || [];
  const currentQuestion = questions[currentQuestionIndex];

  const handleSubmitQuiz = async () => {
    if (!quizId || questions.length === 0) return;

    const answers = Object.entries(selectedAnswers).map(
      ([question, selectedOption]) => ({
        question,
        selectedOption,
      })
    );

    if (answers.length !== questions.length) {
      setQuizSubmitError("Please answer every question before submitting.");
      return;
    }

    try {
      setQuizSubmitting(true);
      setQuizSubmitError("");
      const response = await submitQuizAttempt(quizId, answers);
      const attempt = response.data;

      if (!attempt?._id || !Array.isArray(attempt.answers)) {
        throw new Error("The quiz submission response was incomplete.");
      }

      setQuizResult(attempt);
      queryClient.invalidateQueries({
        queryKey: ["quiz-attempts", quizId],
      });
    } catch (error) {
      setQuizSubmitError(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to submit your quiz. Please try again."
      );
    } finally {
      setQuizSubmitting(false);
    }
  };

  useEffect(() => {
    if (!quizStarted) return;

    const timer = setTimeout(() => {
      setShowOnlyQuiz(true);
    }, 300);

    return () => clearTimeout(timer);
  }, [quizStarted]);

  if (!lesson) {
    return (
      <Card className="flex min-h-[600px] items-center justify-center">
        <div className="text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sage text-primary-strong">
            <BookOpen size={22} strokeWidth={1.8} aria-hidden="true" />
          </span>

          <h2 className="mt-4 text-[18px] font-bold tracking-[-0.025em] text-text-primary">
            Select a lesson
          </h2>

          <p className="mt-2 text-[13px] leading-6 text-text-muted">
            Select a lesson from the course content to begin learning.
          </p>
        </div>
      </Card>
    );
  }

  const isLastQuestion =
    questions.length > 0 &&
    currentQuestionIndex === questions.length - 1;

  const hasSelectedAnswer =
    currentQuestion &&
    Boolean(selectedAnswers[currentQuestion._id]);

  const handleStartQuiz = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setQuizSubmitError("");
    setShowOnlyQuiz(false);
    setQuizStarted(true);
  };

  const handleAnswerSelect = (optionId) => {
    if (!currentQuestion) return;

    setQuizSubmitError("");
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestion._id]: optionId,
    }));
  };

  const handleNextQuestion = () => {
    if (!currentQuestion || !hasSelectedAnswer) return;

    if (!isLastQuestion) {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  return (
    <Card className="!p-0 overflow-hidden">
      {/* Lesson Header */}
      <div className="border-b border-[color:var(--color-line)] px-6 py-6 sm:px-8">
        <p className="text-[12.5px] font-medium text-primary-strong">
          Lesson {lesson.order}
        </p>

        <h2 className="mt-2 text-[22px] font-bold tracking-[-0.03em] text-text-primary sm:text-3xl">
          {lesson.title}
        </h2>

        {lesson.description && (
          <p className="mt-3 max-w-3xl text-sm leading-6 text-text-muted">
            {lesson.description}
          </p>
        )}

        {lesson.duration !== undefined && (
          <p className="mt-4 text-xs text-text-muted">
            {lesson.duration} min
          </p>
        )}
      </div>

      {/* Lesson Blocks */}
      <div className="space-y-5 px-4 py-6 sm:px-8 sm:py-7">
        {lesson.visualScene && !showOnlyQuiz && (
          <VisualErrorBoundary>
            <VisualLessonExplorer scene={lesson.visualScene} />
          </VisualErrorBoundary>
        )}

        {blocks.length === 0 ? (
          <p className="text-[13px] leading-6 text-text-muted">
            This lesson does not contain any content yet.
          </p>
        ) : (
          blocks.map((block) => {
            /*
             * After the fade animation finishes, remove all
             * non-quiz blocks from the layout.
             */
            if (showOnlyQuiz && block.type !== "quiz") {
              return null;
            }

            // Authored content uses the shared renderer so the lesson page,
            // the author preview and markdown behave identically.
            if (isContentBlock(block.type)) {
              return (
                <div
                  key={block._id}
                  className={`transition-all duration-300 ease-out ${
                    quizStarted
                      ? "pointer-events-none translate-y-1 opacity-0"
                      : "opacity-100"
                  }`}
                >
                  <ContentBlock block={block} />
                </div>
              );
            }

            switch (block.type) {
              case "resource": {
                const resourceQuery = resourceQueriesByBlockId.get(block._id);

                if (!block.data?.resourceId) {
                  return (
                    <p
                      key={block._id}
                      className="lg:col-span-5 rounded-2xl border border-error/20 bg-error/5 p-5 text-sm text-error"
                      role="status"
                    >
                      This resource is unavailable.
                    </p>
                  );
                }

                if (resourceQuery?.isLoading) {
                  return (
                    <div
                      key={block._id}
                      className={`lg:col-span-5 rounded-2xl border border-[color:var(--color-line)] bg-sage p-5 transition-all duration-300 ease-out ${quizStarted
                        ? "pointer-events-none scale-[0.98] opacity-0"
                        : "scale-100 opacity-100"
                        }`}
                    >
                      <p className="text-[13px] leading-6 text-text-muted">
                        Loading resource...
                      </p>
                    </div>
                  );
                }

                if (resourceQuery?.isError) {
                  return (
                    <div
                      key={block._id}
                      className={`lg:col-span-5 rounded-2xl border border-error/20 bg-error/5 p-5 transition-all duration-300 ease-out ${quizStarted
                        ? "pointer-events-none scale-[0.98] opacity-0"
                        : "scale-100 opacity-100"
                        }`}
                    >
                      <p className="text-sm font-medium text-error" role="alert">
                        Unable to load this resource.
                      </p>
                      <button
                        type="button"
                        onClick={() => resourceQuery.refetch()}
                        className="mt-3 text-sm font-medium text-primary-strong underline-offset-2 hover:underline"
                      >
                        Retry
                      </button>
                    </div>
                  );
                }

                if (!resourceQuery?.data?.data) {
                  return (
                    <p
                      key={block._id}
                      className="lg:col-span-5 rounded-2xl border border-error/20 bg-error/5 p-5 text-sm text-error"
                      role="status"
                    >
                      This resource is no longer available.
                    </p>
                  );
                }

                const resource = resourceQuery.data.data;
                const resourceUrl = getSafeExternalUrl(resource.url);

                return (
                  <div
                    key={block._id}
                    className={`lg:col-span-5 rounded-2xl border border-[color:var(--color-line)] bg-surface p-5 transition-all duration-300 ease-out ${quizStarted
                      ? "pointer-events-none scale-[0.98] opacity-0"
                      : "scale-100 opacity-100"
                      }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-[12.5px] font-medium text-primary-strong">
                          Resource
                        </p>

                        <h3 className="mt-2 text-[15px] font-bold tracking-[-0.02em] text-text-primary">
                          {resource.title}
                        </h3>

                        {resource.description && (
                          <p className="mt-2 text-sm leading-6 text-text-muted">
                            {resource.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <ResourceBadges resource={resource} className="mt-4" />

                    {resource.tags?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {resource.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-surface-hover px-2.5 py-1 text-xs text-text-secondary"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {resourceUrl ? (
                      <div className="mt-5 border-t border-[color:var(--color-line)] pt-4">
                        <a
                          href={resourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
                        >
                          Open Resource
                        </a>
                      </div>
                    ) : (
                      <p className="mt-5 border-t border-[color:var(--color-line)] pt-4 text-sm text-error" role="status">
                        This resource link is unavailable.
                      </p>
                    )}

                    <StudyPackPanel resource={resource} />
                  </div>
                );
              }

              case "quiz":
                return (
                  <div
                    key={block._id}
                    className={`lg:col-span-12 rounded-2xl border border-[color:var(--color-line)] bg-surface p-5 transition-all duration-500 ease-out ${quizStarted
                      ? "scale-100 opacity-100"
                      : "scale-[0.98] opacity-100"
                      }`}
                  >
                    {quizLoading ? (
                      <p className="text-[13px] leading-6 text-text-muted">
                        Loading quiz...
                      </p>
                    ) : quizError ? (
                      <p className="text-sm text-error">
                        Unable to load quiz.
                      </p>
                    ) : quizResult ? (
                      /* =====================================================
                         QUIZ RESULT
                      ====================================================== */
                      <QuizResult
                        quizResult={quizResult}
                        quiz={quizData?.data}
                        questions={questions}
                        quizAttempts={quizAttemptsData?.data || []}
                        quizAttemptsLoading={quizAttemptsLoading}
                        quizAttemptsError={quizAttemptsError}
                        onRetryAttempts={refetchQuizAttempts}
                        selectedAttemptId={selectedAttemptId}
                        onSelectAttempt={setSelectedAttemptId}
                        savedAttemptData={savedAttemptData}
                        savedAttemptLoading={savedAttemptLoading}
                        savedAttemptError={savedAttemptError}
                        onCloseAttempt={() => setSelectedAttemptId(null)}
                        onRetake={() => {
                          setQuizResult(null);
                          setQuizStarted(false);
                          setShowOnlyQuiz(false);
                          setCurrentQuestionIndex(0);
                          setSelectedAnswers({});
                          setSelectedAttemptId(null);
                          setQuizSubmitError("");
                        }}
                      />

                    ) : !quizStarted ? (
                      /* =====================================================
                         QUIZ INTRO
                      ====================================================== */
                      <div>
                        <p className="text-[12.5px] font-medium text-primary-strong">
                          Quiz
                        </p>

                        <h3 className="mt-2 text-[18px] font-bold tracking-[-0.025em] text-text-primary">
                          {quizData?.data?.title || "Quiz"}
                        </h3>

                        {quizData?.data?.description && (
                          <p className="mt-2 text-sm leading-6 text-text-muted">
                            {quizData.data.description}
                          </p>
                        )}

                        <div className="mt-4 flex flex-wrap gap-3 text-xs text-text-muted">
                          <span>
                            {questions.length}{" "}
                            {questions.length === 1
                              ? "question"
                              : "questions"}
                          </span>

                          {quizData?.data?.passingScore !== undefined && (
                            <span>
                              Passing score:{" "}
                              {quizData.data.passingScore}%
                            </span>
                          )}
                        </div>

                        <Button
                          variant="primary"
                          onClick={handleStartQuiz}
                          disabled={
                            quizQuestionsLoading ||
                            questions.length === 0
                          }
                          className="mt-5"
                        >
                          {quizQuestionsLoading
                            ? "Loading Questions..."
                            : "Start Quiz"}
                        </Button>
                      </div>
                    ) : (
                      /* =====================================================
                         QUIZ QUESTIONS
                      ====================================================== */
                      <div>
                        {/* Quiz Header */}
                        <div className="border-b border-[color:var(--color-line)] pb-4">
                          <div className="flex items-center justify-between gap-4">
                            <p className="text-[12.5px] font-medium text-primary-strong">
                              Quiz
                            </p>

                            {questions.length > 0 && (
                              <p className="text-xs font-medium text-text-muted">
                                {currentQuestionIndex + 1} /{" "}
                                {questions.length}
                              </p>
                            )}
                          </div>

                          <h3 className="mt-2 text-[18px] font-bold tracking-[-0.025em] text-text-primary">
                            {quizData?.data?.title || "Quiz"}
                          </h3>

                          {questions.length > 0 && (
                            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-surface-hover">
                              <div
                                className="h-full bg-primary transition-all duration-300 ease-out"
                                style={{
                                  width: `${((currentQuestionIndex + 1) /
                                    questions.length) *
                                    100
                                    }%`,
                                }}
                              />
                            </div>
                          )}
                        </div>

                        {/* Question */}
                        {quizQuestionsLoading ? (
                          <p className="mt-5 text-[13px] leading-6 text-text-muted">
                            Loading questions...
                          </p>
                        ) : quizQuestionsError ? (
                          <p className="mt-5 text-sm text-error">
                            Unable to load questions.
                          </p>
                        ) : questions.length === 0 ? (
                          <p className="mt-5 text-[13px] leading-6 text-text-muted">
                            No questions are available for this quiz.
                          </p>
                        ) : currentQuestion ? (
                          <div
                            key={currentQuestion._id}
                            className="mt-5 rounded-2xl border border-[color:var(--color-line)] bg-sage p-5"
                          >
                            <p className="text-[12.5px] font-medium text-primary-strong">
                              Question {currentQuestionIndex + 1}
                            </p>

                            <h4 className="mt-2 text-base font-semibold leading-6 text-text-primary">
                              {currentQuestion.question}
                            </h4>

                            {/* Options */}
                            <div className="mt-4 space-y-2">
                              {currentQuestion.options?.map(
                                (option, optionIndex) => {
                                  const isSelected =
                                    selectedAnswers[
                                    currentQuestion._id
                                    ] === option._id;

                                  return (
                                    <label
                                      key={
                                        option._id || optionIndex
                                      }
                                      className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 transition-all duration-200 ${isSelected
                                        ? "border-primary bg-primary/5"
                                        : "border-[color:var(--color-line)] bg-surface hover:bg-surface-hover"
                                        }`}
                                    >
                                      <input
                                        type="radio"
                                        name={`question-${currentQuestion._id}`}
                                        value={option._id}
                                        checked={isSelected}
                                        onChange={() =>
                                          handleAnswerSelect(
                                            option._id
                                          )
                                        }
                                        className="accent-primary"
                                      />

                                      <span className="text-sm text-text-secondary">
                                        {option.text}
                                      </span>
                                    </label>
                                  );
                                }
                              )}
                            </div>

                            {/* Navigation */}
                            <div className="mt-6 flex items-center justify-between gap-4">
                              <p className="text-xs text-text-muted">
                                {hasSelectedAnswer
                                  ? "Answer selected"
                                  : "Select an answer to continue"}
                              </p>

                              <Button
                                disabled={
                                  !hasSelectedAnswer ||
                                  quizSubmitting
                                }
                                onClick={
                                  isLastQuestion
                                    ? handleSubmitQuiz
                                    : handleNextQuestion
                                }
                                className="px-5"
                              >
                                {isLastQuestion
                                  ? quizSubmitting
                                    ? "Submitting..."
                                    : "Submit Quiz"
                                  : "Next"}
                              </Button>
                            </div>
                            {quizSubmitError && (
                              <p className="mt-3 text-sm text-error" role="alert">
                                {quizSubmitError}
                              </p>
                            )}
                          </div>
                        ) : null}
                      </div>
                    )}
                  </div>
                );

              case "visual": {
                if (!block.data) return null;
                return (
                  <div key={block._id} className="lg:col-span-12">
                    <VisualErrorBoundary>
                      <VisualLessonExplorer scene={block.data} />
                    </VisualErrorBoundary>
                  </div>
                );
              }

              case "tool": {
                const tool = toolRegistry.find(
                  (item) => item.id === block.data?.toolId
                );

                return (
                  <div
                    key={block._id}
                    className="lg:col-span-5 rounded-2xl border border-[color:var(--color-line)] bg-surface p-5"
                  >
                    {tool ? (
                      <>
                        <p className="text-[12.5px] font-medium text-primary-strong">
                          Learning tool
                        </p>
                        <h3 className="mt-2 text-[15px] font-bold tracking-[-0.02em] text-text-primary">
                          {tool.name}
                        </h3>
                        <p className="mt-2 text-sm leading-6 text-text-muted">
                          {tool.description}
                        </p>
                        <Link
                          to={`/tools/${tool.id}`}
                          className="mt-4 inline-flex rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
                        >
                          Open tool
                        </Link>
                      </>
                    ) : (
                      <p className="text-[13px] leading-6 text-text-muted" role="status">
                        This learning tool is unavailable.
                      </p>
                    )}
                  </div>
                );
              }

              default:
                return (
                  <p
                    key={block._id}
                    className="lg:col-span-12 rounded-2xl border border-[color:var(--color-line)] p-4 text-[13px] leading-6 text-text-muted"
                    role="status"
                  >
                    This lesson contains an unsupported content block.
                  </p>
                );
            }
          })
        )}

        <VideoRecommendations
          courseTitle={courseTitle}
          sectionTitle={sectionTitle}
          lessonTitle={lesson.title}
          category={courseCategory}
          authorVideos={authorVideos}
        />
      </div >
    </Card >
  );
};
