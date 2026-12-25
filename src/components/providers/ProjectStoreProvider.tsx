"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { useStore } from "zustand";
import { createProjectStore, type ProjectStore } from "@/components/stores/projectStore";
import type { Draft } from "@/lib/drafts";

const ProjectStoreContext = createContext<ReturnType<typeof createProjectStore> | null>(null);

export function ProjectStoreProvider({
  children,
  draft,
  editable,
  saved,
}: {
  children: ReactNode;
  draft: Draft;
  editable: boolean;
  saved: boolean;
}) {
  const [store] = useState(() => createProjectStore(draft, editable, saved));
  return <ProjectStoreContext.Provider value={store}>{children}</ProjectStoreContext.Provider>;
}

export function useProjectStore<T>(selector: (store: ProjectStore) => T) {
  const store = useContext(ProjectStoreContext);
  if (!store) throw new Error("Missing project provider");
  return useStore(store, selector);
}
