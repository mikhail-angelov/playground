import type { MouseEvent } from "react";
import { useProjectStore } from "@/components/providers/ProjectStoreProvider";

export function useSignIn() {
  const save = useProjectStore((state) => state.saveForSignIn);
  return async (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const href = event.currentTarget.href;
    if (await save()) location.assign(href);
  };
}
