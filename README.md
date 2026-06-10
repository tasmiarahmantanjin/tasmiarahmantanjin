# CloudPool

Pool many free cloud storage accounts (Google Drive, OneDrive, Box, MEGA, pCloud,
Koofr, Dropbox, ...) into one virtual drive. Self-hosted, reachable from your phone
over [Tailscale](https://tailscale.com), installable as a PWA on iOS.

> Built on [rclone](https://rclone.org)'s `union` backend. Most of the heavy lifting
> (OAuth, transfers, retries, 40+ providers) is rclone. This repo is the UX layer:
> a small backend that wraps rclone's HTTP API and a React PWA on top.

## Status

Personal project, work in progress. Roadmap is split into phases:

- **Phase 3** — backend skeleton: Express + SQLite, password+JWT auth, file list / upload / download / accounts endpoints proxying `rclone rcd`. ✅
- **Phase 4** — web PWA: React + Vite + Tailwind, installable on iOS via Safari "Add to Home Screen". ✅
- Phase 5 — tus resumable uploads
- Phase 6 — metadata index + search
- Phase 7 — accounts dashboard polish + in-app OAuth flow
- Phase 8 — optional `crypt` wrapping for E2E encryption
- Phase 9 — iOS Photos auto-offload via Shortcuts

## ⚠️ Read this first

Creating many free accounts to extend storage violates the ToS of Google, Microsoft,
Dropbox, etc. They cluster-ban — one trigger and every account tied to your phone/IP
can be locked. **Do not store the only copy of anything important here.** Treat it as
a tier for bulk media where loss is annoying but survivable.

## Architecture

```
iPhone PWA ──Tailscale──► home machine ──► rclone rcd ──► crypt? ──► union
                          backend (Node)                              ├─ gdrive-01
                          SQLite index                                ├─ gdrive-02
                                                                      ├─ onedrive-01
                                                                      ├─ mega-01
                                                                      └─ ...
```

## Getting started

### 1. Configure rclone

Install rclone locally OR use the bundled Docker setup.

```bash
brew install rclone                                  # macOS
# or
curl https://rclone.org/install.sh | sudo bash       # Linux
```

Create your first remote:

```bash
rclone config
# → n) new remote → name: gdrive1 → storage: drive → follow OAuth prompts
```

Repeat for every account. Then edit `~/.config/rclone/rclone.conf` and add the
`union` and (optionally) `crypt` blocks shown in `rclone/rclone.conf.example`.

Verify:

```bash
rclone about pool:   # shows combined free space across all upstreams
rclone lsd  pool:    # lists top-level directories
```

### 2. Start the rclone daemon

```bash
rclone rcd \
  --rc-addr=127.0.0.1:5572 \
  --rc-user=admin \
  --rc-pass=YOUR_RCLONE_PASS \
  --rc-serve
```

Or via the bundled compose file (binds your rclone config from `./rclone/config`):

```bash
RCLONE_PASS=YOUR_RCLONE_PASS docker compose up -d rclone
```

### 3. Backend

```bash
cd backend
cp .env.example .env
# edit .env: ADMIN_PASSWORD, JWT_SECRET, RCLONE_PASS, POOL_REMOTE
npm install
npm run dev          # http://localhost:3000
```

### 4. Web

```bash
cd web
npm install
npm run dev          # http://localhost:5173 — proxies /api → :3000
```

Visit http://localhost:5173 and log in.

### 5. From your iPhone (Tailscale)

1. Install Tailscale on the home machine and on your iPhone (free personal tier).
2. Build the web for production: `cd web && npm run build`. The backend serves the
   built `web/dist` at `/`.
3. Open `http://<machine>.<tailnet>.ts.net:3000` on iPhone Safari.
4. Share → **Add to Home Screen**. The app icon appears like a native app.

## Layout

```
backend/    Express + SQLite + JWT — wraps rclone rcd HTTP API
web/        Vite + React + Tailwind + vite-plugin-pwa
rclone/     Example config showing union + crypt pattern
```

## License

MIT for the code in this repo. rclone is MIT-licensed separately.
