import { Router } from "express";
import multer from "multer";
import { mkdirSync } from "node:fs";
import { rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, posix } from "node:path";
import { rclone } from "../rclone.js";
import { requireAuth } from "../auth.js";

const tmpDir = join(tmpdir(), "cloudpool-uploads");
mkdirSync(tmpDir, { recursive: true });

const upload = multer({ dest: tmpDir });

export const uploadRouter = Router();
uploadRouter.use(requireAuth);

uploadRouter.post("/", upload.single("file"), async (req, res, next) => {
  if (!req.file) return res.status(400).json({ error: "file field required" });
  const dir = String(req.body.dir ?? "");
  const dstRemote = posix.join(dir, req.file.originalname);

  try {
    await rclone.copyFromLocal(req.file.path, dstRemote);
    res.json({ ok: true, path: dstRemote });
  } catch (e) {
    next(e);
  } finally {
    rm(req.file.path, { force: true }).catch(() => {});
  }
});
