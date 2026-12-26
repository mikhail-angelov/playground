import { createServer, type Server, type ServerResponse } from "node:http";
import { signalFromNodeResponse } from "next/dist/server/web/spec-extension/adapters/next-request";
import { pipeToNodeResponse } from "next/dist/server/pipe-readable";
import { once } from "node:events";
import type { AddressInfo } from "node:net";
import { createTestDb } from "@/test/sqliteTestUtils";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import type { NextRequest } from "next/server";

const { db, sqlite } = createTestDb();
jest.mock("@/db", () => ({ ...jest.requireActual("@/db/schema"), db }));
jest.mock("@/services/authService", () => ({ getUser: () => ({ id: 1, email: "one@example.org" }) }));
jest.mock("@/services/s3Service", () => ({ uploadFileToS3: jest.fn() }));

const requests: string[][] = [[], []];
const servers: Server[] = [];
const previous = [process.env.AI_BASE_URL_DEEPSEEK, process.env.AI_BASE_URL_OPENAI];
let finish = "stop";

beforeAll(async () => {
  for (const [index, provider] of ["DEEPSEEK", "OPENAI"].entries()) {
    const server = createServer((req, res) => {
      requests[index].push(req.headers.authorization ?? "");
      res.writeHead(200, { "Content-Type": "text/event-stream" });
      const choices = [{ delta: { content: "ok" }, finish_reason: finish === "pending" ? null : finish }];
      if (finish === "pending") {
        res.write("data: " + JSON.stringify({ choices }) + "\n\n");
        return;
      }
      res.end("data: " + JSON.stringify({ choices }) + "\n\ndata: [DONE]\n\n");
    });
    servers.push(server);
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    process.env["AI_BASE_URL_" + provider] = "http://127.0.0.1:" + (server.address() as AddressInfo).port;
  }
});

afterAll(async () => {
  for (const [index, provider] of ["DEEPSEEK", "OPENAI"].entries()) {
    if (previous[index]) process.env["AI_BASE_URL_" + provider] = previous[index];
    else delete process.env["AI_BASE_URL_" + provider];
  }
  await Promise.all(servers.map(server => new Promise<void>(resolve => server.close(() => resolve()))));
  sqlite.close();
});

beforeEach(() => {
  db.delete(users).run();
  db.insert(users).values([{ id: 1, email: "one@example.org" }, { id: 2, email: "two@example.org" }]).run();
  requests.forEach(list => list.splice(0));
  finish = "stop";
});

function request(body: object, signal?: AbortSignal) {
  return new Request("http://localhost", { method: "POST", body: JSON.stringify(body), signal }) as NextRequest;
}

it("keeps the key on the server and requires fresh credentials before changing provider", async () => {
  const profile = await import("./profile/route");
  const ai = await import("./ai/route");
  const save = (fields: object) => profile.POST(request({ accountId: 1, ...fields }));
  const saved = await save({ provider: "deepseek", key: "key-one" });
  expect(await saved.json()).toEqual({ provider: "deepseek", hasKey: true, telegram: "" });
  const result = await profile.GET(new Request("http://localhost", { headers: { "X-Account-Id": "1" } }));
  expect(await result.json()).toEqual({ provider: "deepseek", hasKey: true, telegram: "" });
  for (const key of ["", "key-one"]) {
    expect((await save({ provider: "openai", key })).status).toBe(400);
  }
  const generate = async () => (await ai.POST(request({ accountId: 1, prompt: "hello" }))).text();
  await expect(generate()).resolves.toContain("[DONE]");
  expect(requests[0]).toEqual(["Bearer key-one"]);
  expect(requests[1]).toHaveLength(0);
  expect((await save({ provider: "openai", key: "key-two" })).status).toBe(200);
  await generate();
  expect(requests[1]).toEqual(["Bearer key-two"]);
});

it("rejects a stale screen before writes, S3 and AI", async () => {
  const { uploadFileToS3 } = await import("@/services/s3Service");
  const accountId = 2;
  const { POST: profile } = await import("./profile/route");
  const { POST: publish } = await import("./project/upload/route");
  const { POST: generate } = await import("./ai/route");
  const data = { accountId, provider: "openai", key: "test", projectId: "new", name: "Draft",
    content: { "index.html": "x", "style.css": "", "script.js": "" }, prompt: "hello" };
  expect((await profile(request(data))).status).toBe(412);
  expect((await publish(request(data))).status).toBe(412);
  expect((await generate(request(data))).status).toBe(412);
  expect(db.select().from(users).all().every(row => !row.api)).toBe(true);
  expect(uploadFileToS3).not.toHaveBeenCalled();
  expect(requests.flat()).toHaveLength(0);
});

it("saves Telegram independently and rejects duplicate normalized names", async () => {
  const { saveProfile } = await import("@/services/profileService");
  expect(saveProfile(1, { telegram: " @SomeName " })).toBe(true);
  expect(() => saveProfile(2, { telegram: "SOMENAME" })).toThrow(/unique/i);
  expect(db.select().from(users).where(eq(users.id, 1)).get()?.telegram).toBe("@somename");
  expect(saveProfile(1, { telegram: "" })).toBe(true);
  expect(saveProfile(2, { telegram: "somename" })).toBe(true);
});

it("distinguishes a catalog read failure from an empty list", async () => {
  const { getTelegramProjects } = await import("@/lib/actions/telegram");
  await expect(getTelegramProjects("unknown")).resolves.toEqual([]);
  const log = jest.spyOn(console, "error").mockImplementation(() => {});
  jest.spyOn(db, "select").mockImplementationOnce(() => { throw new Error("Read error"); });
  await expect(getTelegramProjects("unknown")).rejects.toThrow();
  log.mockRestore();
  jest.restoreAllMocks();
});

it("stops a provider that repeatedly requests continuation and respects cancellation", async () => {
  const { makeAiRequest } = await import("@/services/aiService");
  const { saveProfile } = await import("@/services/profileService");
  saveProfile(1, { provider: "deepseek", key: "local" });
  finish = "length";
  const controller = new AbortController();
  const stream = makeAiRequest({ userId: 1, prompt: "test", signal: controller.signal });
  await expect(Array.fromAsync(stream)).rejects.toThrow("continuation limit");
  expect(requests[0]).toHaveLength(4);
  const next = makeAiRequest({ userId: 1, prompt: "test", signal: controller.signal });
  await next.next();
  controller.abort();
  await expect(next.next()).rejects.toThrow();
  expect(requests[0]).toHaveLength(5);
});

it("closes the upstream HTTP stream when the client disconnects mid-generation", async () => {
  const { POST } = await import("./ai/route");
  const { saveProfile } = await import("@/services/profileService");
  saveProfile(1, { provider: "deepseek", key: "local" });
  finish = "pending";
  const closed = Promise.withResolvers<boolean>();
  servers[0].once("request", (_req, response: ServerResponse) => {
    response.once("close", () => closed.resolve(!response.writableEnded));
  });

  const app = createServer(async (_req, res) => {
    const response = await POST(request({ accountId: 1, prompt: "hello" }, signalFromNodeResponse(res)));
    await pipeToNodeResponse(response.body!, res);
  });
  app.listen(0, "127.0.0.1");
  await once(app, "listening");
  try {
    const controller = new AbortController();
    const response = await fetch("http://127.0.0.1:" + (app.address() as AddressInfo).port, {
      method: "POST",
      signal: controller.signal,
    });
    const first = await response.body!.getReader().read();
    expect(new TextDecoder().decode(first.value)).toContain('"content":"ok"');
    controller.abort();
    await expect(closed.promise).resolves.toBe(true);
    expect(requests[0]).toHaveLength(1);
  } finally {
    app.closeAllConnections();
    app.close();
    servers[0].closeAllConnections();
  }
});
