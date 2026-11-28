import api from "./api";

export const cartService = {
  get: () => api.get("/cart").then((r) => r.data),
  add: (productId, quantity = 1) =>
    api.post("/cart", { productId, quantity }).then((r) => r.data),
  update: (productId, quantity) =>
    api.patch(`/cart/${encodeURIComponent(productId)}`, { quantity }).then((r) => r.data),
  remove: (productId) =>
    api.delete(`/cart/${encodeURIComponent(productId)}`).then((r) => r.data),
  clear: () => api.delete("/cart").then((r) => r.data),
  merge: (items) => api.post("/cart/merge", { items }).then((r) => r.data),
};
