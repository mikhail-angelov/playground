import nextEnv from "@next/env";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";

nextEnv.loadEnvConfig(process.cwd());
const sqlite = new Database(process.env.DB_STORAGE || "sqlite.db");
try {
  migrate(drizzle(sqlite), { migrationsFolder: "src/db/migrations" });
} finally {
  sqlite.close();
}
