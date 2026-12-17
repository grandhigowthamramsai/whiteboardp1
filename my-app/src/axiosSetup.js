import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;
let refreshing = null; // shared, so parallel requests refresh only once

axios.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;
    const skip = /login|refresh|logout/.test(original?.url || "");

    if (![408].includes(status) || original._retry || skip) {
      return Promise.reject(error);
    }
    original._retry = true;

    try {
      refreshing ??= axios
        .post(`${API_URL}/apiuser/refresh`, {
          refreshToken: localStorage.getItem("refreshToken"),
        })
        .finally(() => (refreshing = null));

      const { data } = await refreshing;
      localStorage.setItem("token", data.token);
      if (data.refreshToken) {
        localStorage.setItem("refreshToken", data.refreshToken);
      }

      original.headers.Authorization = `Bearer ${data.token}`;
      return axios(original);
    } catch (refreshError) {
      localStorage.removeItem("token");
      localStorage.removeItem("refreshToken");
      window.location.href = "/";
      return Promise.reject(refreshError);
    }
  }
);