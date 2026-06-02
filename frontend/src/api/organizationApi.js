import axiosInstance from '../config/axios';
export const getMyOrganization = () => {
  return axiosInstance.get('/organization/my');
};
export const addMember = (data) => {
  return axiosInstance.post('/organization/add-member', data);
};

export const updateMember = (id, data) => {
  return axiosInstance.put(`/organization/member/${id}`, data);
};

export const deleteMember = (id) => {
  return axiosInstance.delete(`/organization/member/${id}`);
};
export const editMember = (id, data) =>
  axiosInstance.put(`/organization/member/${id}`, data);

export const searchMembers = (text) =>
  axiosInstance.get(`/organization/members?search=${text}`);

export const deleteOrganization = (id) => {
  return axiosInstance.delete(`/organization/${id}`);
};

export const updateOrganization = (id, data) => {
  return axiosInstance.put(`/organization/${id}`, data);
};
