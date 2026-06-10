import { useCallback, useEffect, useRef, useState } from "react";
import { api, type FileItem } from "../lib/api";

function fmtBytes(n: number): string {
  if (!n) return "0 B";
  const u = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.min(Math.floor(Math.log10(n) / 3), u.length - 1);
  return `${(n / Math.pow(1000, i)).toFixed(i === 0 ? 0 : 1)} ${u[i]}`;
}

export function Browser() {
  const [path, setPath] = useState("");
  const [items, setItems] = useState<FileItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      const { list } = await api.list(path);
      list.sort((a, b) => (Number(b.IsDir) - Number(a.IsDir)) || a.Name.localeCompare(b.Name));
      setItems(list);
    } catch (e: any) {
      setError(e?.message ?? "failed to list");
    } finally {
      setBusy(false);
    }
  }, [path]);

  useEffect(() => {
    load();
  }, [load]);

  async function onUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setBusy(true);
    try {
      for (const f of Array.from(files)) {
        await api.upload(path, f);
      }
      await load();
    } catch (e: any) {
      setError(e?.message ?? "upload failed");
    } finally {
      setBusy(false);
    }
  }

  async function mkdir() {
    const name = prompt("Folder name");
    if (!name) return;
    await api.mkdir(path ? `${path}/${name}` : name);
    await load();
  }

  async function remove(it: FileItem) {
    if (!confirm(`Delete "${it.Name}"?`)) return;
    await api.remove(it.Path, it.IsDir);
    await load();
  }

  const parent = path.split("/").slice(0, -1).join("/");

  return (
    <div className="p-3 space-y-3 max-w-3xl mx-auto">
      <div className="flex items-center gap-2 text-sm">
        <button
          onClick={() => setPath("")}
          className="text-slate-400 hover:text-white"
        >
          /
        </button>
        {path.split("/").filter(Boolean).map((seg, i, arr) => (
          <button
            key={i}
            onClick={() => setPath(arr.slice(0, i + 1).join("/"))}
            className="text-slate-400 hover:text-white"
          >
            / {seg}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => fileInput.current?.click()}
          className="px-3 py-2 bg-sky-500 hover:bg-sky-400 text-slate-950 rounded-md text-sm font-medium"
        >
          Upload
        </button>
        <input
          ref={fileInput}
          type="file"
          multiple
          hidden
          onChange={(e) => onUpload(e.target.files)}
        />
        <button onClick={mkdir} className="px-3 py-2 bg-slate-800 hover:bg-slate-700 rounded-md text-sm">
          New folder
        </button>
        <button onClick={load} className="px-3 py-2 bg-slate-800 hover:bg-slate-700 rounded-md text-sm">
          Refresh
        </button>
        {path && (
          <button
            onClick={() => setPath(parent)}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 rounded-md text-sm"
          >
            ↑ Up
          </button>
        )}
      </div>

      {error && <div className="text-sm text-red-400">{error}</div>}
      {busy && <div className="text-sm text-slate-400">Working…</div>}

      <ul className="divide-y divide-slate-800 rounded-md border border-slate-800">
        {items.length === 0 && !busy && (
          <li className="p-4 text-sm text-slate-500">Empty folder.</li>
        )}
        {items.map((it) => (
          <li key={it.Path} className="flex items-center gap-2 p-3 hover:bg-slate-900">
            <button
              className="flex-1 text-left"
              onClick={() => {
                if (it.IsDir) setPath(it.Path);
                else window.location.href = api.downloadUrl(it.Path);
              }}
            >
              <div className="text-sm">
                {it.IsDir ? "📁" : "📄"} {it.Name}
              </div>
              {!it.IsDir && (
                <div className="text-xs text-slate-500">{fmtBytes(it.Size)}</div>
              )}
            </button>
            <button
              onClick={() => remove(it)}
              className="text-xs text-slate-500 hover:text-red-400"
            >
              delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
