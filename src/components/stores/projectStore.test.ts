import { createDraft, type Draft } from "@/lib/drafts";
import { createProjectStore } from "./projectStore";

let mockLocal: Draft | null = null;
jest.mock("@/lib/drafts", () => ({
  ...jest.requireActual("@/lib/drafts"),
  withDraftLock: async (_id: string, operation: () => void) => operation(),
  readDraft: () => mockLocal,
  saveDraft: (draft: Draft) => {
    mockLocal = draft;
    return true;
  },
}));

afterEach(() => {
  jest.restoreAllMocks();
  mockLocal = null;
});

it("reconciles an unacknowledged publication before marking it saved", async () => {
  const draft = createDraft();
  const store = createProjectStore(draft, true, false);
  const fetcher = jest.spyOn(global, "fetch").mockRejectedValueOnce(new Error("Lost response"))
    .mockResolvedValueOnce(Response.json({ projectId: draft.projectId, revision: "confirmed" }));
  await store.getState().publishDraft(3, { telegram: false });
  const calls = fetcher.mock.calls.map(([, options]) => JSON.parse(String(options?.body)));
  expect(calls[0]).toMatchObject({ accountId: 3, reconcileOnly: false });
  expect(calls[1]).toEqual({ ...calls[0], reconcileOnly: true });
  expect(store.getState().draft).toMatchObject({ publishedBy: 3, publishedRevision: "confirmed", unpublished: false });
});

it("retains a remote conflict when an edit saves locally", async () => {
  const draft = createDraft();
  const store = createProjectStore(draft, true, false);
  jest.spyOn(global, "fetch").mockResolvedValue(Response.json({ error: "newer" }, { status: 409 }));
  await store.getState().publishDraft(3, { telegram: false });
  store.getState().rename("Work in progress");
  expect(store.getState()).toMatchObject({ publicationConflict: true, saveStatus: "saved" });
  expect(mockLocal).toMatchObject({ publicationConflict: true, name: "Work in progress" });
});
