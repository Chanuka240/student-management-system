
"use client";

let pendingRefresh: Promise<boolean> | null = null;

export function refreshSession(): Promise<boolean> {
  if (!pendingRefresh) {
    pendingRefresh = fetch("/api/auth/refresh", {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
    })
      .then((response) => response.ok)
      .catch(() => false)
      .finally(() => {
        pendingRefresh = null;
      });
  }

  return pendingRefresh;
}

export async function authFetch(
  url: string,
  options?: RequestInit
): Promise<Response> {
  const response = await fetch(url, options);

  if (response.status !== 401) {
    return response;
  }

  const refreshed = await refreshSession();

  if (!refreshed) {
    return response;
  }

  return fetch(url, options);
}
