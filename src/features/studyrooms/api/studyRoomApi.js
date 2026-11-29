import apiClient from "@/lib/axios";

export const getStudyRooms = async () => {
  const response = await apiClient.get("/study-rooms");
  return response.data;
};

export const getStudyRoom = async (roomId) => {
  const response = await apiClient.get(`/study-rooms/${roomId}`);
  return response.data;
};

export const createStudyRoom = async (payload) => {
  const response = await apiClient.post("/study-rooms", payload);
  return response.data;
};

export const joinStudyRoom = async (roomId) => {
  const response = await apiClient.post(`/study-rooms/${roomId}/join`);
  return response.data;
};
