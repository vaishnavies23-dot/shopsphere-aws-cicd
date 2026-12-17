import axios from "axios";

// VITE_API_URL is set at build time.
// Local dev: leave it empty and Vite proxies /api to port 5000.
// AWS: "/api" (CloudFront in front of the ALB) or "http://<ALB_DNS>/api" (fast track).
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api"
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
