type History<T> = { past: T[]; present: T; future: T[] };
type Change<T> = { type: "edit"; value: T } | { type: "undo" | "redo" };

export function changeHistory<T>(state: History<T>, change: Change<T>): History<T> {
  const { past, present, future } = state;
  if (change.type === "edit") return { past: [...past, present], present: change.value, future: [] };
  if (change.type === "undo") {
    if (!past.length) return state;
    return { past: past.slice(0, -1), present: past[past.length - 1], future: [...future, present] };
  }
  if (!future.length) return state;
  return { past: [...past, present], present: future[future.length - 1], future: future.slice(0, -1) };
}
