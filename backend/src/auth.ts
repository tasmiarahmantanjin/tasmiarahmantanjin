import { Router, type Request, type Response, type NextFunction } from "express";
import jwt from "jsonwebtoken";
import { timingSafeEqual } from "node:crypto";
import { config } from "./config.js";

const TOKEN_TTL = "30d";
const COOKIE_NAME = "cp_token";

function constantTimeEq(a: string, b: string): boolean {
  const A = Buffer.from(a);
  const B = Buffer.from(b);
  if (A.length !== B.length) return false;
  return timingSafeEqual(A, B);
}

export const authRouter = Router();

authRouter.post("/login", (req: Request, res: Response) => {
  const { password } = req.body ?? {};
  if (typeof password !== "string" || !constantTimeEq(password, config.adminPassword)) {
    return res.status(401).json({ error: "invalid password" });
  }
  const token = jwt.sign({ sub: "admin" }, config.jwtSecret, { expiresIn: TOKEN_TTL });
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
  res.json({ ok: true });
});

authRouter.post("/logout", (_req, res) => {
  res.clearCookie(COOKIE_NAME);
  res.json({ ok: true });
});

authRouter.get("/me", requireAuth, (_req, res) => {
  res.json({ user: "admin" });
});

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const raw = parseCookies(req.headers.cookie)[COOKIE_NAME];
  if (!raw) return res.status(401).json({ error: "unauthorized" });
  try {
    jwt.verify(raw, config.jwtSecret);
    next();
  } catch {
    res.status(401).json({ error: "unauthorized" });
  }
}

function parseCookies(header: string | undefined): Record<string, string> {
  if (!header) return {};
  return Object.fromEntries(
    header.split(/; */).map((p) => {
      const i = p.indexOf("=");
      return i < 0 ? [p, ""] : [p.slice(0, i), decodeURIComponent(p.slice(i + 1))];
    }),
  );
}
