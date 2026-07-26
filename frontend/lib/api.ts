import axios from "axios";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",
  timeout: 15000,
});

// Resolves a backend-relative path (e.g. "/certificates/IWAY-2026-AB12CD.pdf", returned by the
// certificate PDF endpoints) into a full URL against the API's origin — not its /api base path.
export function fileUrl(relativePath?: string | null) {
  if (!relativePath) return "";
  if (/^https?:\/\//.test(relativePath)) return relativePath;
  const origin = (api.defaults.baseURL || "").replace(/\/api\/?$/, "");
  return `${origin}${relativePath}`;
}

// Attach JWT (if present) to every outgoing request.
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("iway_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Surface a clear, human-readable message when the API can't be reached at all
// (backend not running / wrong NEXT_PUBLIC_API_URL / CORS) instead of a cryptic network error.
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (!error.response) {
      error.friendlyMessage = `Couldn't reach the IWAY LMS server at ${api.defaults.baseURL}. Make sure the backend is running (npm run dev in /backend) and NEXT_PUBLIC_API_URL is set correctly.`;
    } else {
      error.friendlyMessage = error.response.data?.message || "Something went wrong. Please try again.";
    }
    return Promise.reject(error);
  }
);

export function saveSession(token: string, user: unknown) {
  localStorage.setItem("iway_token", token);
  localStorage.setItem("iway_user", JSON.stringify(user));
}

export function getUser<T = any>(): T | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("iway_user");
  return raw ? JSON.parse(raw) : null;
}

export function clearSession() {
  localStorage.removeItem("iway_token");
  localStorage.removeItem("iway_user");
}
