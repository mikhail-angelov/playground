import type { Canvas } from "fabric";
import { loadSnapshot } from "./loadSnapshot";

it("ignores another restore in flight and unlocks history after a load error", async () => {
  const loading = { current: false };
  const pending = Promise.withResolvers<Canvas>();
  const loadFromJSON = jest.fn().mockReturnValueOnce(pending.promise).mockResolvedValueOnce({});
  const canvas = { renderOnAddRemove: true, loadFromJSON };
  const first = loadSnapshot(canvas, "{}", loading);
  canvas.renderOnAddRemove = false;
  expect(await loadSnapshot(canvas, "{}", loading)).toBe(false);
  expect(loadFromJSON).toHaveBeenCalledTimes(1);
  pending.reject(new Error("Broken image"));
  await expect(first).rejects.toThrow("Broken image");
  expect(loading.current).toBe(false);
  expect(canvas.renderOnAddRemove).toBe(true);
  await expect(loadSnapshot(canvas, "{}", loading)).resolves.toBe(true);
});
