import { Router } from "express";
import { rclone } from "../rclone.js";
import { requireAuth } from "../auth.js";

export const filesRouter = Router();
filesRouter.use(requireAuth);

filesRouter.get("/list", async (req, res, next) => {
  try {
    const path = String(req.query.path ?? "");
    const result = await rclone.list(path);
    res.json(result);
  } catch (e) {
    next(e);
  }
});

filesRouter.post("/mkdir", async (req, res, next) => {
  try {
    const { path } = req.body ?? {};
    if (typeof path !== "string" || !path) return res.status(400).json({ error: "path required" });
    await rclone.mkdir(path);
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

filesRouter.post("/delete", async (req, res, next) => {
  try {
    const { path, isDir } = req.body ?? {};
    if (typeof path !== "string" || !path) return res.status(400).json({ error: "path required" });
    if (isDir) await rclone.purgeDir(path);
    else await rclone.deleteFile(path);
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

filesRouter.post("/rename", async (req, res, next) => {
  try {
    const { from, to } = req.body ?? {};
    if (typeof from !== "string" || typeof to !== "string") {
      return res.status(400).json({ error: "from and to required" });
    }
    await rclone.move(from, to);
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});
