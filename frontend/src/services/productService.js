import api from "./api";

export const productService = {
  list: (params = {}) =>
    api.get("/products", { params }).then((r) => ({ items: r.data, meta: r.meta })),
  getById: (id) => api.get(`/products/${encodeURIComponent(id)}`).then((r) => r.data),
  getRelated: (id, limit = 4) =>
    api
      .get(`/products/${encodeURIComponent(id)}/related`, { params: { limit } })
      .then((r) => r.data),
  create: (payload) => api.post("/products", payload).then((r) => r.data),
  update: (id, payload) => api.patch(`/products/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/products/${id}`).then((r) => r.data),
};
