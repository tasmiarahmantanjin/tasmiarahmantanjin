import { Router } from "express";
import { rclone } from "../rclone.js";
import { requireAuth } from "../auth.js";

export const accountsRouter = Router();
accountsRouter.use(requireAuth);

accountsRouter.get("/", async (_req, res, next) => {
  try {
    const { remotes } = await rclone.listRemotes();
    const stats = await Promise.all(
      remotes.map(async (name) => {
        try {
          const about = await rclone.about(`${name}:`);
          return { name, ...about, error: null };
        } catch (e: any) {
          return { name, total: null, used: null, free: null, error: String(e?.message ?? e) };
        }
      }),
    );
    res.json({ accounts: stats });
  } catch (e) {
    next(e);
  }
});

accountsRouter.get("/pool", async (_req, res, next) => {
  try {
    const about = await rclone.about();
    res.json(about);
  } catch (e) {
    next(e);
  }
});
