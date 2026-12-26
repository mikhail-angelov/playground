import { changeHistory } from "./history";

it("preserves the latest edit across undo and redo, then drops the abandoned branch", () => {
  const a = { past: [], present: "A", future: [] };
  const b = changeHistory(a, { type: "edit", value: "B" });
  const c = changeHistory(b, { type: "edit", value: "C" });
  const back = changeHistory(c, { type: "undo" });
  expect(back.present).toBe("B");
  expect(changeHistory(back, { type: "redo" })).toEqual(c);
  const branch = changeHistory(back, { type: "edit", value: "D" });
  expect(changeHistory(branch, { type: "redo" })).toBe(branch);
  expect(changeHistory(branch, { type: "undo" }).present).toBe("B");
});
