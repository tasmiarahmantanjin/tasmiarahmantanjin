export interface FileItem {
  Path: string;
  Name: string;
  Size: number;
  MimeType: string;
  ModTime: string;
  IsDir: boolean;
}

export interface AccountStats {
  name: string;
  total: number | null;
  used: number | null;
  free: number | null;
  trashed?: number | null;
  error: string | null;
}

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    ...init,
  });
  if (res.status === 401) {
    if (location.pathname !== "/login") location.assign("/login");
    throw new Error("unauthorized");
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  login: (password: string) =>
    req<{ ok: true }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ password }),
    }),

  logout: () => req<{ ok: true }>("/api/auth/logout", { method: "POST" }),

  me: () => req<{ user: string }>("/api/auth/me"),

  list: (path: string) =>
    req<{ list: FileItem[] }>(`/api/files/list?path=${encodeURIComponent(path)}`),

  mkdir: (path: string) =>
    req<{ ok: true }>("/api/files/mkdir", {
      method: "POST",
      body: JSON.stringify({ path }),
    }),

  remove: (path: string, isDir: boolean) =>
    req<{ ok: true }>("/api/files/delete", {
      method: "POST",
      body: JSON.stringify({ path, isDir }),
    }),

  rename: (from: string, to: string) =>
    req<{ ok: true }>("/api/files/rename", {
      method: "POST",
      body: JSON.stringify({ from, to }),
    }),

  accounts: () => req<{ accounts: AccountStats[] }>("/api/accounts/"),
  pool: () =>
    req<{ total?: number; used?: number; free?: number; trashed?: number }>(
      "/api/accounts/pool",
    ),

  uploadUrl: (dir: string) => `/api/upload/?dir=${encodeURIComponent(dir)}`,
  downloadUrl: (path: string) => `/api/download/?path=${encodeURIComponent(path)}`,

  async upload(dir: string, file: File): Promise<void> {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("dir", dir);
    const res = await fetch("/api/upload/", {
      method: "POST",
      credentials: "include",
      body: fd,
    });
    if (!res.ok) throw new Error(`upload failed: ${res.status}`);
  },
};
