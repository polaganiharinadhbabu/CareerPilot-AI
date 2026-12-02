import axios from "axios";
console.log("Django Backend:", import.meta.env.VITE_DJANGO_URL);

console.log("FastAPI Backend:", import.meta.env.VITE_FASTAPI_URL);

export const djangoAPI = axios.create({
  baseURL: import.meta.env.VITE_DJANGO_URL
});

export const resumeAPI = axios.create({
  baseURL: import.meta.env.VITE_FASTAPI_URL
});

export function clearSession() {
  sessionStorage.removeItem("access");
  sessionStorage.removeItem("refresh");
}

function addToken(config) {
  const token = sessionStorage.getItem("access");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
}

djangoAPI.interceptors.request.use(addToken);
resumeAPI.interceptors.request.use(addToken);

let refreshRequest = null;

function refreshAccessToken() {
  const refresh = sessionStorage.getItem("refresh");

  if (!refresh) {
    return Promise.reject(new Error("Session expired"));
  }

  if (!refreshRequest) {
    refreshRequest = axios.post(
      `${import.meta.env.VITE_DJANGO_URL}/refresh/`,
      { refresh }
    ).then(response => {
      sessionStorage.setItem(
        "access", response.data.access
      );

      if (response.data.refresh) {
        sessionStorage.setItem(
          "refresh", response.data.refresh
        );
      }

      return response.data.access;
    }).finally(() => {
      refreshRequest = null;
    });
  }

  return refreshRequest;
}

function setupRefresh(api) {
  api.interceptors.response.use(
    response => response,

    async error => {
      const request = error.config;

      const publicRequest =
        /\/(login|register|refresh)\/?$/.test(
          request?.url || ""
        );

      if (
        error.response?.status === 401 &&
        request &&
        !request._retry &&
        !publicRequest
      ) {
        request._retry = true;

        try {
          const token = await refreshAccessToken();

          request.headers.Authorization =
            `Bearer ${token}`;

          return api(request);

        } catch {
          clearSession();
          window.location.assign("/login");
        }
      }

      return Promise.reject(error);
    }
  );
}

setupRefresh(djangoAPI);
setupRefresh(resumeAPI);

export function errorMessage(error) {
  const data = error.response?.data;

  if (typeof data?.detail === "string") {
    return data.detail;
  }

  if (typeof data?.error === "string") {
    return data.error;
  }

  if (data && typeof data === "object") {
    return Object.values(data)
      .flat()
      .map(item =>
        typeof item === "object"
          ? item.msg || "Invalid input"
          : String(item)
      )
      .join(" ");
  }

  return "Something went wrong. Check the backend.";
}