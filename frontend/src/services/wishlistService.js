import api from "./api";

export const wishlistService = {
  get: () => api.get("/wishlist").then((r) => r.data),
  add: (productId) =>
    api.post(`/wishlist/${encodeURIComponent(productId)}`).then((r) => r.data),
  remove: (productId) =>
    api.delete(`/wishlist/${encodeURIComponent(productId)}`).then((r) => r.data),
  clear: () => api.delete("/wishlist").then((r) => r.data),
};
