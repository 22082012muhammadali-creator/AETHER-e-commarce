import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.response.use(
  (response) => {
    const payload = response.data;
    if (payload && typeof payload === "object" && "success" in payload) {
      return {
        ...response,
        data: payload.data !== undefined ? payload.data : payload,
        meta: payload.meta,
      };
    }
    return response;
  },
  (error) => {
    const payload = error.response?.data;
    const normalizedError = new Error(
      payload?.message || error.message || "Network communication error"
    );
    normalizedError.status = error.response?.status || 500;
    normalizedError.details = payload?.details;
    normalizedError.response = error.response;
    return Promise.reject(normalizedError);
  }
);

export const getErrorMessage = (error) =>
  error?.message || "Something went wrong. Please try again.";

export const checkBackendHealth = async () => {
  const { data } = await api.get("/health");
  return data;
};

export default api;
