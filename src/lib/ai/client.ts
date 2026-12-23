"use client";

const KEY = "neurascope_session_id";

export function getAiSessionKey(): string {
  if (typeof window === "undefined") return "server";
  try {
    let key = window.localStorage.getItem(KEY);
    if (!key) {
      key = `ns-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
      window.localStorage.setItem(KEY, key);
    }
    return key;
  } catch {
    return `ns-memory-${Math.random().toString(36).slice(2, 9)}`;
  }
}

export async function aiPost<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await response.json() as T & { error?: string };
  if (!response.ok) throw new Error(data.error ?? `Request failed (${response.status})`);
  return data;
}

export async function aiGet<T>(url: string): Promise<T> {
  const response = await fetch(url, { cache: "no-store" });
  const data = await response.json() as T & { error?: string };
  if (!response.ok) throw new Error(data.error ?? `Request failed (${response.status})`);
  return data;
}

export function aiDate(value: string | Date): string {
  return new Date(value).toLocaleString("en", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}
