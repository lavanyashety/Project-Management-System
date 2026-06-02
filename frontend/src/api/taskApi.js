import axiosInstance from "../config/axios";

export const getTasksByProject = (projectId) =>
  axiosInstance.get(`/tasks/project/${projectId}`);

export const createTask = (data) =>
  axiosInstance.post("/tasks", data);

export const updateTask = (id, data) =>
  axiosInstance.put(`/tasks/${id}`, data);

export const deleteTask = (id) =>
  axiosInstance.delete(`/tasks/${id}`);

export const getTaskAnalytics = () =>
  axiosInstance.get("/tasks/analytics");

export const getMyTasks = () =>
  axiosInstance.get("/tasks/my-tasks");

export const updateTaskStatus = (id, status) =>
  axiosInstance.put(`/tasks/${id}/status`, { status });

export const addTaskComment = (id, text) =>
  axiosInstance.post(`/tasks/${id}/comments`, { text });

export const submitTaskCompletion = (id, file) => {
  const formData = new FormData();
  formData.append("completionFile", file);
  return axiosInstance.post(`/tasks/${id}/completion`, formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
};

export const getTaskNotifications = () =>
  axiosInstance.get("/tasks/notifications");
