import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { config } from "./config.js";

mkdirSync(dirname(config.dbPath), { recursive: true });

export const db = new Database(config.dbPath);
db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS files (
    path     TEXT PRIMARY KEY,
    name     TEXT NOT NULL,
    size     INTEGER NOT NULL,
    mtime    INTEGER NOT NULL,
    mime     TEXT,
    is_dir   INTEGER NOT NULL DEFAULT 0,
    indexed  INTEGER NOT NULL
  );

  CREATE INDEX IF NOT EXISTS files_name_idx ON files(name);
`);
