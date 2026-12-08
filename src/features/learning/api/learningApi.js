import apiClient from "@/lib/axios";

export const getCourseSections = async (courseId) => {
  const response = await apiClient.get(`/courses/${courseId}/sections`);
  return response.data;
};

export const getSectionLessons = async (sectionId) => {
  const response = await apiClient.get(`/sections/${sectionId}/lessons`);
  return response.data;
};

export const getLessonById = async (lessonId) => {
  const response = await apiClient.get(`/lessons/${lessonId}`);
  return response.data;
};

export const getRecommendedVideos = async ({
  course,
  section,
  topic,
  category,
  duration,
  quality,
} = {}) => {
  const response = await apiClient.get("/learning/videos", {
    params: { course, section, topic, category, duration, quality },
  });
  return response.data;
};

export const getResourceById = async(resourceId) => {
  const response = await apiClient.get(`/resources/${resourceId}`);
  return response.data;
}

export const getQuizById = async (quizId) => {
  const response = await apiClient.get(`/quizzes/${quizId}`);
  return response.data;
};

export const submitQuizAttempt = async (quizId, answers) => {
  const response = await apiClient.post(`/quizzes/${quizId}/attempts`,{answers});
  return response.data;
};

export const getQuizQuestions = async (quizId) => {
  const response = await apiClient.get(`/quizzes/${quizId}/questions`);
  return response.data;
};

export const getQuizAttemptById = async (attemptId) => {
  const response = await apiClient.get(`/quiz-attempts/${attemptId}`);
  return response.data;
};

export const getMyQuizAttempts = async (quizId) => {
  const response = await apiClient.get(`/quizzes/${quizId}/attempts/me`);
  return response.data;
};