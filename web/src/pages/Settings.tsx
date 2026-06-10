import { api } from "../lib/api";

export function Settings({ onLogout }: { onLogout: () => void }) {
  async function doLogout() {
    await api.logout();
    onLogout();
  }
  return (
    <div className="p-3 space-y-4 max-w-3xl mx-auto">
      <h2 className="text-lg font-semibold">Settings</h2>
      <div className="bg-slate-900 border border-slate-800 rounded-md p-4 text-sm text-slate-300 space-y-2">
        <div>Account management and provider OAuth flows will live here.</div>
        <div className="text-slate-500">For now, add accounts via <code>rclone config</code> on the host and restart.</div>
      </div>
      <button
        onClick={doLogout}
        className="px-3 py-2 bg-slate-800 hover:bg-slate-700 rounded-md text-sm"
      >
        Sign out
      </button>
    </div>
  );
}
