import api from "./api";

export const miscService = {
  subscribeNewsletter: (email) =>
    api.post("/newsletter/subscribe", { email }).then((r) => r.data),
  submitContact: (payload) => api.post("/contact", payload).then((r) => r.data),
};
