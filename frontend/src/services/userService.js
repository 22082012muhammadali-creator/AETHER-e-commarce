import api from "./api";

export const userService = {
  getProfile: () => api.get("/users/profile").then((r) => r.data),
  updateProfile: (payload) => api.patch("/users/profile", payload).then((r) => r.data),
  listUsers: (params) =>
    api.get("/users", { params }).then((r) => ({ items: r.data, meta: r.meta })),
  getUser: (id) => api.get(`/users/${id}`).then((r) => r.data),
  updateUser: (id, payload) => api.patch(`/users/${id}`, payload).then((r) => r.data),
  deleteUser: (id) => api.delete(`/users/${id}`).then((r) => r.data),
};
