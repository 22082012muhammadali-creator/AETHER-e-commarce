import api from "./api";

export const authService = {
  signup: (payload) => api.post("/auth/signup", payload).then((r) => r.data),
  signin: (payload) => api.post("/auth/signin", payload).then((r) => r.data),
  logout: () => api.post("/auth/logout").then((r) => r.data),
  me: () => api.get("/auth/me").then((r) => r.data),
};
