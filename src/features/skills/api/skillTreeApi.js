import apiClient from "@/lib/axios";

export const getSkillTree = async () => {
  const response = await apiClient.get("/skills/tree");
  return response.data;
};

/** The roadmap.sh catalogue, cached by the server for six hours. */
export const getExternalRoadmaps = async () => {
  const response = await apiClient.get("/roadmaps/external");
  return response.data;
};

/**
 * Resolves one external roadmap. Send a topic (`q`), a course (`courseId`) or
 * a roadmap name (`slug`). The server returns the best roadmap.sh match and,
 * when nothing matches, a starter path from an open web search.
 */
export const resolveExternalRoadmap = async ({ q, courseId, slug } = {}) => {
  const params = {};

  if (q) params.q = q;
  if (courseId) params.courseId = courseId;
  if (slug) params.slug = slug;

  const response = await apiClient.get("/roadmaps/external/resolve", {
    params,
  });
  return response.data;
};

/** Completed steps for one external roadmap, saved on the user account. */
export const getRoadmapProgress = async (slug) => {
  const response = await apiClient.get(
    `/roadmaps/external/progress/${encodeURIComponent(slug)}`,
  );
  return response.data;
};

/** Replaces the completed steps for one external roadmap on the account. */
export const saveRoadmapProgress = async (slug, stepIds) => {
  const response = await apiClient.put(
    `/roadmaps/external/progress/${encodeURIComponent(slug)}`,
    { stepIds },
  );
  return response.data;
};
