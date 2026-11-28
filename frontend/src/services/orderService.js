import api from "./api";

export const orderService = {
  create: (payload) => api.post("/orders", payload).then((r) => r.data),
  myOrders: (params = {}) =>
    api.get("/orders/my-orders", { params }).then((r) => ({ items: r.data, meta: r.meta })),
  getById: (id) => api.get(`/orders/${encodeURIComponent(id)}`).then((r) => r.data),
  adminList: (params = {}) =>
    api.get("/orders", { params }).then((r) => ({ items: r.data, meta: r.meta })),
  updateStatus: (id, status) =>
    api.patch(`/orders/${id}/status`, { status }).then((r) => r.data),
  cancel: (id, reason = "") =>
    api.post(`/orders/${id}/cancel`, { reason }).then((r) => r.data),
};
