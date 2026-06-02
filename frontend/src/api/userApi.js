import axiosInstance from "../config/axios";

export const listAllUsers = () => axiosInstance.get("/users/all");

export const updateProfile = (data) =>
  axiosInstance.put("/users/profile", data);

export const uploadAvatar = (file) => {
  const formData = new FormData();
  formData.append("avatar", file);
  return axiosInstance.post("/users/avatar", formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
};

export const deleteUser = (id) => {
  return axiosInstance.delete(`/users/${id}`);
};

export const updateUser = (id, data) => {
  return axiosInstance.put(`/users/${id}`, data);
};
