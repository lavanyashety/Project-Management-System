import axiosInstance from "../config/axios";

export const getNotifications = () =>
  axiosInstance.get("/notifications");

export const getAllNotifications = () =>
  axiosInstance.get("/notifications/all");

export const getUnreadCount = () =>
  axiosInstance.get("/notifications/unread-count");

export const markAsRead = (id) =>
  axiosInstance.put(`/notifications/${id}/read`);

export const markAllAsRead = () =>
  axiosInstance.put("/notifications/mark-all-read");

export const deleteNotification = (id) =>
  axiosInstance.delete(`/notifications/${id}`);
