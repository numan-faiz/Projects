const API_BASE = "http://localhost:8000";

function authHeaders(): Record<string, string> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }
  return headers;
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers: { ...authHeaders(), ...options.headers },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(err.detail || "Request failed");
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

// ── Auth ──────────────────────────────────────────

export function register(body: { username: string; email: string; password: string }) {
  return request<any>("/auth/register", { method: "POST", body: JSON.stringify(body) });
}

export function login(body: { username: string; password: string }) {
  return request<{ access_token: string; token_type: string; user: any }>("/auth/login", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

// ── Chats ─────────────────────────────────────────

export function createChat() {
  return request<{ id: number; title: string; created_at: string }>("/chats", { method: "POST" });
}

export function listChats() {
  return request<{ id: number; title: string; created_at: string }[]>("/chats");
}

export function getMessages(chatId: number) {
  return request<{ id: number; role: string; content: string; created_at: string }[]>(
    `/chats/${chatId}/messages`
  );
}

export function sendMessage(chatId: number, content: string) {
  return request<{ id: number; role: string; content: string; created_at: string }>(
    `/chats/${chatId}/messages`,
    { method: "POST", body: JSON.stringify({ content }) }
  );
}

export function deleteChat(chatId: number) {
  return request<void>(`/chats/${chatId}`, { method: "DELETE" });
}
