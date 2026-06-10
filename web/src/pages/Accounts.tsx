import { useEffect, useState } from "react";
import { api, type AccountStats } from "../lib/api";

function fmtBytes(n: number | null | undefined): string {
  if (n == null) return "—";
  if (n === 0) return "0 B";
  const u = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.min(Math.floor(Math.log10(n) / 3), u.length - 1);
  return `${(n / Math.pow(1000, i)).toFixed(1)} ${u[i]}`;
}

export function Accounts() {
  const [accounts, setAccounts] = useState<AccountStats[]>([]);
  const [pool, setPool] = useState<{ total?: number; used?: number; free?: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.accounts(), api.pool()])
      .then(([a, p]) => {
        setAccounts(a.accounts);
        setPool(p);
      })
      .catch((e) => setError(e?.message ?? "failed"));
  }, []);

  return (
    <div className="p-3 space-y-4 max-w-3xl mx-auto">
      <h2 className="text-lg font-semibold">Pool</h2>
      {pool && (
        <div className="bg-slate-900 border border-slate-800 rounded-md p-4 space-y-1 text-sm">
          <div>Total: <span className="text-slate-300">{fmtBytes(pool.total)}</span></div>
          <div>Used:  <span className="text-slate-300">{fmtBytes(pool.used)}</span></div>
          <div>Free:  <span className="text-emerald-400">{fmtBytes(pool.free)}</span></div>
        </div>
      )}

      <h2 className="text-lg font-semibold">Accounts</h2>
      {error && <div className="text-sm text-red-400">{error}</div>}

      <div className="space-y-2">
        {accounts.map((a) => {
          const pct = a.total && a.used != null ? Math.round((a.used / a.total) * 100) : null;
          const danger = pct != null && pct >= 80;
          return (
            <div key={a.name} className="bg-slate-900 border border-slate-800 rounded-md p-3">
              <div className="flex justify-between items-center text-sm">
                <span className="font-medium">{a.name}</span>
                {a.error ? (
                  <span className="text-red-400 text-xs">{a.error}</span>
                ) : (
                  <span className="text-slate-400 text-xs">
                    {fmtBytes(a.used)} / {fmtBytes(a.total)}
                  </span>
                )}
              </div>
              {pct != null && (
                <div className="mt-2 h-2 bg-slate-800 rounded">
                  <div
                    className={`h-2 rounded ${danger ? "bg-red-500" : "bg-sky-500"}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
