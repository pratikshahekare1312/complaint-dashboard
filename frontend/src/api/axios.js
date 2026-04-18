import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
});

// DEBUG — logs every outgoing request
API.interceptors.request.use((config) => {
  console.log(
    `[API →] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`,
    config.data ?? ""
  );
  return config;
});

// DEBUG — logs every response and error
API.interceptors.response.use(
  (res) => {
    console.log(`[API ←] ${res.status} ${res.config.url}`, res.data);
    return res;
  },
  (err) => {
    console.error(`[API ✗] ${err.config?.url}`, {
      status:  err.response?.status,
      data:    err.response?.data,
      message: err.message,
    });
    return Promise.reject(err);
  }
);

export default API;