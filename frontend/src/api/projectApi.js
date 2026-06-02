import axiosInstance from '../config/axios';

export const getProjects = () => {
  return axiosInstance.get('/projects');
};

export const getAllProjectsAdmin = () => axiosInstance.get('/projects/all');

export const createProject = (data) => {
  return axiosInstance.post('/projects', data);
};

export const updateProject = (id, data) => {
  return axiosInstance.put(`/projects/${id}`, data);
};

export const deleteProject = (id) => {
  return axiosInstance.delete(`/projects/${id}`);
};