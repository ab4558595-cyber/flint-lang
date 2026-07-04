import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;
export const TOKEN_KEY = "flint_token";

const client = axios.create({ baseURL: API });

client.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authApi = {
  register: (email, password) => client.post("/auth/register", { email, password }),
  login: (email, password) => client.post("/auth/login", { email, password }),
  me: () => client.get("/auth/me"),
};

export const runApi = {
  run: (instruction, language = "python") => client.post("/run", { instruction, language }),
};

export const examplesApi = {
  list: () => client.get("/examples"),
};

export const programsApi = {
  list: () => client.get("/programs"),
  get: (id) => client.get(`/programs/${id}`),
  create: (data) => client.post("/programs", data),
  update: (id, data) => client.put(`/programs/${id}`, data),
  remove: (id) => client.delete(`/programs/${id}`),
  toggleShare: (id) => client.post(`/programs/${id}/share`),
};

export const billingApi = {
  status: () => client.get("/billing/status"),
  subscribe: () => client.post("/billing/subscribe"),
  cancel: () => client.post("/billing/cancel"),
};

export const sharedApi = {
  get: (shareId) => axios.get(`${API}/programs/shared/${shareId}`),
};

export function apiErrorMessage(err, fallback = "Something went wrong") {
  return (
    err?.response?.data?.detail ||
    err?.response?.data?.message ||
    err?.message ||
    fallback
  );
}

export default client;
