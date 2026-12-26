import type { Canvas } from "fabric";

export async function loadSnapshot(
  canvas: Pick<Canvas, "renderOnAddRemove" | "loadFromJSON">,
  snapshot: string,
  loading: { current: boolean },
) {
  if (loading.current) return false;
  const renderOnChange = canvas.renderOnAddRemove;
  loading.current = true;
  try {
    await canvas.loadFromJSON(JSON.parse(snapshot));
    return true;
  } finally {
    canvas.renderOnAddRemove = renderOnChange;
    loading.current = false;
  }
}
