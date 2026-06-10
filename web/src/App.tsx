import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { api } from "./lib/api";
import { Login } from "./pages/Login";
import { Browser } from "./pages/Browser";
import { Accounts } from "./pages/Accounts";
import { Settings } from "./pages/Settings";

export function App() {
  const [authed, setAuthed] = useState<boolean | null>(null);

  useEffect(() => {
    api.me().then(() => setAuthed(true)).catch(() => setAuthed(false));
  }, []);

  if (authed === null) {
    return <div className="p-6 text-slate-400">Loading…</div>;
  }

  return (
    <div className="min-h-full flex flex-col">
      {authed && <Nav />}
      <main className="flex-1">
        <Routes>
          <Route
            path="/login"
            element={authed ? <Navigate to="/" replace /> : <Login onLogin={() => setAuthed(true)} />}
          />
          <Route
            path="/"
            element={authed ? <Browser /> : <Navigate to="/login" replace />}
          />
          <Route
            path="/accounts"
            element={authed ? <Accounts /> : <Navigate to="/login" replace />}
          />
          <Route
            path="/settings"
            element={authed ? <Settings onLogout={() => setAuthed(false)} /> : <Navigate to="/login" replace />}
          />
        </Routes>
      </main>
    </div>
  );
}

function Nav() {
  const { pathname } = useLocation();
  const link = (to: string, label: string) => (
    <Link
      to={to}
      className={`px-3 py-2 rounded-md text-sm ${
        pathname === to ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white"
      }`}
    >
      {label}
    </Link>
  );
  return (
    <nav className="flex items-center gap-1 px-3 py-2 border-b border-slate-800 bg-slate-900 sticky top-0">
      <span className="font-semibold mr-3">CloudPool</span>
      {link("/", "Files")}
      {link("/accounts", "Accounts")}
      {link("/settings", "Settings")}
    </nav>
  );
}
