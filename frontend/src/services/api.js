import axios from "axios";

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL}/api`,
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("college_rag_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Optional: Clear token if invalid
      if (window.location.pathname.startsWith("/admin")) {
        localStorage.removeItem("college_rag_token");
        localStorage.removeItem("college_rag_user");
      }
    }
    return Promise.reject(error);
  }
);

export default api;
