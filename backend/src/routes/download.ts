import { Router } from "express";
import { config } from "../config.js";
import { rclone } from "../rclone.js";
import { requireAuth } from "../auth.js";

export const downloadRouter = Router();
downloadRouter.use(requireAuth);

downloadRouter.get("/", async (req, res, next) => {
  const path = String(req.query.path ?? "");
  if (!path) return res.status(400).json({ error: "path required" });

  const remote = config.poolRemote.replace(/:$/, "");
  const url = `[${remote}]/${path.replace(/^\//, "")}`;
  try {
    const upstream = await rclone.rawFetch(url, {
      method: "GET",
      headers: req.headers.range ? { Range: String(req.headers.range) } : {},
    });
    res.status(upstream.status);
    upstream.headers.forEach((v, k) => {
      if (k.toLowerCase() === "content-encoding") return;
      res.setHeader(k, v);
    });
    if (!upstream.body) return res.end();
    const reader = upstream.body.getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      res.write(value);
    }
    res.end();
  } catch (e) {
    next(e);
  }
});
