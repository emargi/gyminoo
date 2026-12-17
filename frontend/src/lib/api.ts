/* ============================================================
   API client — the seam between the React app and Django.

   Everything goes through here. When the backend moves to a real
   domain, only API_BASE changes.
   ============================================================ */

/* Empty/undefined VITE_API_BASE → same origin: in Docker, nginx
   proxies /api/ to Django, so the page and the API share one origin
   and session cookies work without any cross-site configuration. */
const API_BASE =
  (import.meta.env.VITE_API_BASE as string | undefined)?.trim() || "";

export interface ApiAccount {
  id: string;
  phone: string;
  firstName: string;
  lastName: string;
  createdAt: string;
}

export interface ApiPlan {
  id: number;
  data: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  published: boolean;
  shareUrl: string | null;
  summary: string;
}

async function request<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    ...init,
  });
  const text = await res.text();
  const body = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const detail =
      (body && (body.error || body.detail || body.message)) ||
      `خطای سرور (${res.status})`;
    throw new Error(
      typeof detail === "string" ? detail : JSON.stringify(detail),
    );
  }
  return body as T;
}

/* ---------- auth -------------------------------------------- */

export const api = {
  requestOtp: (phone: string) =>
    request<{ ok: boolean; message?: string; debugCode?: string }>(
      "/api/auth/request-otp/",
      { method: "POST", body: JSON.stringify({ phone }) },
    ),

  verifyOtp: (phone: string, code: string) =>
    request<{ ok: boolean; user?: ApiAccount; error?: string }>(
      "/api/auth/verify-otp/",
      { method: "POST", body: JSON.stringify({ phone, code }) },
    ),

  signUp: (input: {
    firstName: string;
    lastName: string;
    phone: string;
    code: string;
  }) =>
    request<{ ok: boolean; user?: ApiAccount; error?: string }>(
      "/api/auth/signup/",
      { method: "POST", body: JSON.stringify(input) },
    ),

  logout: () =>
    request<{ ok: boolean }>("/api/auth/logout/", { method: "POST" }),

  me: () =>
    request<{ user: ApiAccount | null }>("/api/auth/me/"),

  updateMe: (input: { firstName: string; lastName: string }) =>
    request<{ user: ApiAccount }>("/api/auth/me/", {
      method: "PATCH",
      body: JSON.stringify(input),
    }),

  /* ---------- plans ------------------------------------------ */

  listPlans: (kind?: "workout" | "nutrition") =>
    request<ApiPlan[]>(`/api/plans/${kind ? `?kind=${kind}` : ""}`),

  createPlan: (data: Record<string, unknown>) =>
    request<ApiPlan>("/api/plans/", {
      method: "POST",
      body: JSON.stringify({ data }),
    }),

  updatePlan: (id: number, data: Record<string, unknown>) =>
    request<ApiPlan>(`/api/plans/${id}/`, {
      method: "PUT",
      body: JSON.stringify({ data }),
    }),

  deletePlan: (id: number) =>
    request<unknown>(`/api/plans/${id}/`, { method: "DELETE" }),

  publishPlan: (id: number) =>
    request<ApiPlan>(`/api/plans/${id}/publish/`, { method: "POST" }),

  sharedPlan: (token: string) =>
    request<{ data: Record<string, unknown> }>(
      `/api/plans/shared/${token}/`,
    ),
};
