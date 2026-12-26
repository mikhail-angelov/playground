// Rows published before the revision column still point at the original object.
export function publicationKey(projectId: string, revision: string | null) {
  return revision ? `${projectId}/${revision}` : projectId;
}
