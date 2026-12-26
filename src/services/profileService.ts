import { eq } from "drizzle-orm";
import { db, users, type User } from "@/db";
import { providers, type Profile } from "@/dto/profile";

export function telegramHandle(value: string) {
  const name = value.trim().replace(/^@+/, "").toLowerCase();
  return name ? "@" + name : "";
}

function providerName(input: unknown) {
  return typeof input === "string" ? providers.find((name) => name === input.toLowerCase()) : undefined;
}

export function credentialsOf(user: User) {
  let api = user.api;
  if (typeof api === "string") {
    try {
      api = JSON.parse(api);
    } catch {
      api = null;
    }
  }
  const credentials = api as { provider?: unknown; key?: unknown } | null;
  const provider = providerName(credentials?.provider);
  return {
    provider: provider ?? providers[0],
    key: provider && typeof credentials?.key === "string" ? credentials.key : "",
  };
}

function readUser(userId: number) {
  const user = db.select().from(users).where(eq(users.id, userId)).get();
  if (!user) throw new Error("User not found");
  return user;
}

export function getProfile(userId: number) {
  return profileOf(readUser(userId));
}

export function getCredentials(userId: number) {
  return credentialsOf(readUser(userId));
}

export function profileOf(user: User): Profile {
  const { provider, key } = credentialsOf(user);
  return { provider, hasKey: !!key, telegram: telegramHandle(user.telegram ?? "") };
}

export function saveProfile(userId: number, input: unknown, database = db) {
  if (!input || typeof input !== "object") return false;
  const { key, provider, telegram } = input as Record<string, unknown>;
  if (telegram !== undefined) {
    if (typeof telegram !== "string" || provider !== undefined || key !== undefined) return false;
    const handle = telegramHandle(telegram);
    if (handle && !/^@[a-z0-9_]+$/.test(handle)) return false;
    return database.update(users)
      .set({ telegram: handle || null, verifiedTelegram: false })
      .where(eq(users.id, userId)).run().changes === 1;
  }
  const name = providerName(provider);
  if (!name || typeof key !== "string" || !key.trim()) return false;
  const current = database.select().from(users).where(eq(users.id, userId)).get();
  if (!current) return false;
  const previous = credentialsOf(current);
  if (name !== previous.provider && key.trim() === previous.key.trim()) return false;
  return database.update(users).set({ api: { key: key.trim(), provider: name } })
    .where(eq(users.id, userId)).run().changes === 1;
}
