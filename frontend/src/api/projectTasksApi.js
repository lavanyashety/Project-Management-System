import axiosInstance from '../config/axios';

export const getTasksByProject = (projectId) =>
  axiosInstance.get(`/tasks/project/${projectId}`);

export const createTask = (data) =>
  axiosInstance.post('/tasks', data);

export const updateTask = (id, data) =>
  axiosInstance.put(`/tasks/${id}`, data);

export const deleteTask = (id) =>
  axiosInstance.delete(`/tasks/${id}`);

export const getMembers = () =>
  axiosInstance.get('/organization/members');
