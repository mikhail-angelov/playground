import { useEffect } from "react";

export function useUnsavedChanges(failed: boolean) {
  useEffect(() => {
    if (!failed) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = true;
    };
    const protectLinks = (event: MouseEvent) => {
      if (
        event.target instanceof Element &&
        event.target.closest("a[href]") &&
        !confirm("Your draft is not saved. Leave and lose your changes?")
      ) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    document.addEventListener("click", protectLinks, true);
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", protectLinks, true);
    };
  }, [failed]);
}
