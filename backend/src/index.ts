import express from "express";
import cors from "cors";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { existsSync } from "node:fs";
import { config } from "./config.js";
import { authRouter } from "./auth.js";
import { filesRouter } from "./routes/files.js";
import { uploadRouter } from "./routes/upload.js";
import { downloadRouter } from "./routes/download.js";
import { accountsRouter } from "./routes/accounts.js";
import "./db.js";

const app = express();

if (config.corsOrigin) {
  app.use(cors({ origin: config.corsOrigin, credentials: true }));
}

app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api/auth", authRouter);
app.use("/api/files", filesRouter);
app.use("/api/upload", uploadRouter);
app.use("/api/download", downloadRouter);
app.use("/api/accounts", accountsRouter);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const webDist = path.resolve(__dirname, "../../web/dist");
if (existsSync(webDist)) {
  app.use(express.static(webDist));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api/")) return next();
    res.sendFile(path.join(webDist, "index.html"));
  });
}

app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: err?.message ?? "internal error" });
});

app.listen(config.port, () => {
  console.log(`cloudpool backend listening on :${config.port}`);
});
