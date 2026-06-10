import { config } from "./config.js";

function authHeader(): string {
  const token = Buffer.from(`${config.rclone.user}:${config.rclone.pass}`).toString("base64");
  return `Basic ${token}`;
}

async function rc<T = unknown>(path: string, body: Record<string, unknown> = {}): Promise<T> {
  const res = await fetch(`${config.rclone.url}/${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: authHeader(),
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`rclone ${path} ${res.status}: ${text}`);
  }
  return res.json() as Promise<T>;
}

export interface RcloneListItem {
  Path: string;
  Name: string;
  Size: number;
  MimeType: string;
  ModTime: string;
  IsDir: boolean;
}

export const rclone = {
  noop: () => rc("rc/noop"),

  list: (remotePath: string): Promise<{ list: RcloneListItem[] }> =>
    rc("operations/list", {
      fs: config.poolRemote,
      remote: remotePath,
    }),

  about: (fs: string = config.poolRemote): Promise<{
    total?: number;
    used?: number;
    free?: number;
    trashed?: number;
  }> => rc("operations/about", { fs }),

  mkdir: (remotePath: string) =>
    rc("operations/mkdir", { fs: config.poolRemote, remote: remotePath }),

  deleteFile: (remotePath: string) =>
    rc("operations/deletefile", { fs: config.poolRemote, remote: remotePath }),

  purgeDir: (remotePath: string) =>
    rc("operations/purge", { fs: config.poolRemote, remote: remotePath }),

  move: (srcPath: string, dstPath: string) =>
    rc("operations/movefile", {
      srcFs: config.poolRemote,
      srcRemote: srcPath,
      dstFs: config.poolRemote,
      dstRemote: dstPath,
    }),

  listRemotes: (): Promise<{ remotes: string[] }> => rc("config/listremotes"),

  copyFromLocal: (localPath: string, dstRemote: string) =>
    rc("operations/copyfile", {
      srcFs: "/",
      srcRemote: localPath.replace(/^\//, ""),
      dstFs: config.poolRemote,
      dstRemote,
    }),

  rawFetch: async (path: string, init?: RequestInit): Promise<Response> => {
    return fetch(`${config.rclone.url}/${path}`, {
      ...init,
      headers: {
        ...(init?.headers ?? {}),
        Authorization: authHeader(),
      },
    });
  },
};
