import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import * as schema from "@/db/schema";

export function createTestDb() {
  // Use in-memory SQLite for isolation
  const sqlite = new Database(":memory:");
  const db = drizzle(sqlite, { schema, logger: false });
  migrate(db, { migrationsFolder: "src/db/migrations" });
  return { db, sqlite };
}
