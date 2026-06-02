import axiosInstance from '../config/axios';

export const getDashboardStats = () =>
  axiosInstance.get('/dashboard/stats');

export const getAdminOverview = () =>
  axiosInstance.get('/dashboard/admin');

export const getAdminSystemAnalysis = () =>
  axiosInstance.get('/dashboard/admin/system-analysis');