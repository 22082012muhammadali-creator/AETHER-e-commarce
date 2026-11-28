import api from "./api";

export const reviewService = {
  listForProduct: (productId) =>
    api.get(`/reviews/product/${encodeURIComponent(productId)}`).then((r) => r.data),
  create: (productId, payload) =>
    api.post(`/reviews/product/${encodeURIComponent(productId)}`, payload).then((r) => r.data),
  update: (id, payload) => api.patch(`/reviews/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/reviews/${id}`).then((r) => r.data),
};
