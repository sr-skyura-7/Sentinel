const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
const API_ORIGIN = API_BASE.replace(/\/api\/?$/, "");

export function getUploadUrl(photoLabel?: string | null): string | null {
  if (!photoLabel || !photoLabel.startsWith("foto-")) return null;
  return `${API_ORIGIN}/uploads/${encodeURIComponent(photoLabel)}`;
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("sentinel_token");
}

export function setAuthSession(token: string, user: Record<string, unknown>) {
  localStorage.setItem("sentinel_token", token);
  localStorage.setItem("sentinel_user", JSON.stringify(user));
}

export function clearAuthSession() {
  localStorage.removeItem("sentinel_token");
  localStorage.removeItem("sentinel_user");
}

export function getStoredUser<T = Record<string, string>>(): T | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("sentinel_user");
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function apiFetch<T = unknown>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers = new Headers(options.headers || {});
  if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 401 && typeof window !== "undefined" && !path.includes("/auth/login")) {
    clearAuthSession();
    window.location.href = "/login";
    throw new Error("Sesi berakhir, silakan login ulang.");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { message?: string }).message || "Terjadi kesalahan pada server.");
  }
  return data as T;
}
