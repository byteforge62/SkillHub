import apiClient from "@/lib/axios";

// Catalogue calls return the whole envelope, not response.data.data: the list
// page needs `meta` (page, totalPages) alongside the rows.
export const getCourses = async(params = {}) => {
  const response = await apiClient.get("/courses",{params: params});
  return response.data;
}

export const getFeaturedCourses = async (params = {}) => {
  const response = await apiClient.get("/courses/featured", { params });
  return response.data;
};

export const getCourseById = async (courseId) => {
  const response = await apiClient.get(`/courses/${courseId}`);
  return response.data;
};