import "dotenv/config";

function required(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing required env var: ${name}`);
  return v;
}

export const config = {
  port: Number(process.env.PORT ?? 3000),
  adminPassword: required("ADMIN_PASSWORD"),
  jwtSecret: required("JWT_SECRET"),
  rclone: {
    url: process.env.RCLONE_URL ?? "http://127.0.0.1:5572",
    user: process.env.RCLONE_USER ?? "admin",
    pass: process.env.RCLONE_PASS ?? "",
  },
  poolRemote: process.env.POOL_REMOTE ?? "pool:",
  dbPath: process.env.DB_PATH ?? "./data/cloudpool.db",
  corsOrigin: process.env.CORS_ORIGIN || undefined,
};
