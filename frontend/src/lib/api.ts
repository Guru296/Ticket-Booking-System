import { Booking, EventItem, SearchFilters, User } from "../types";

const API_BASE = import.meta.env.VITE_API_URL || "/api";

function getToken(): string | null {
  return localStorage.getItem("eventpulse_token");
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }

  return data as T;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export const authApi = {
  register: (payload: { name: string; email: string; password: string }) =>
    request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  forgotPassword: (email: string) =>
    request<{ message: string }>("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  verifyOtp: (payload: { email: string; otp: string }) =>
    request<{ message: string }>("/auth/verify-otp", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  resetPassword: (payload: { email: string; otp: string; newPassword: string }) =>
    request<{ message: string }>("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

export const eventsApi = {
  getUpcoming: () => request<EventItem[]>("/events"),

  search: (filters: SearchFilters) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== "") {
        params.set(key, value);
      }
    });
    const qs = params.toString();
    return request<EventItem[]>(`/events/search${qs ? `?${qs}` : ""}`);
  },

  create: (payload: Omit<EventItem, "id">) =>
    request<EventItem>("/events", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  update: (id: number, payload: Partial<Omit<EventItem, "id">>) =>
    request<EventItem>(`/events/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  remove: (id: number) =>
    request<{ message: string }>(`/events/${id}`, {
      method: "DELETE",
    }),

  book: (id: number, tickets: number) =>
    request<Booking>(`/events/${id}/book`, {
      method: "POST",
      body: JSON.stringify({ tickets }),
    }),

  addSeats: (id: number, seats: number) =>
    request<EventItem>(`/events/${id}/add-seats`, {
      method: "POST",
      body: JSON.stringify({ seats }),
    }),
};

export const bookingsApi = {
  getMine: () => request<Booking[]>("/bookings/me"),

  cancel: (id: number, tickets?: number) =>
    request<Booking>(`/bookings/${id}/cancel`, {
      method: "POST",
      body: tickets !== undefined ? JSON.stringify({ tickets }) : undefined,
    }),
};
