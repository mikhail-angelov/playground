import { useSignIn } from "./useSignIn";
import { goal } from "@/lib/analytics";
import { use, useEffect, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import { useProjectStore } from "@/components/providers/ProjectStoreProvider";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { createDraft, saveDraft } from "@/lib/drafts";
import PublishedUrlModal from "./PublishedUrlModal";

export default function PublishButton() {
  const draft = useProjectStore((state) => state.draft);
  const editable = useProjectStore((state) => state.editable);
  const saveStatus = useProjectStore((state) => state.saveStatus);
  const publicationConflict = useProjectStore((state) => state.publicationConflict);
  const signInClick = useSignIn();
  const user = use(useAuth().userPromise);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const localPath = "/draft/" + draft.projectId;

  useEffect(() => {
    if (new URLSearchParams(location.search).get("share") === "1") {
      setOpen(true);
      history.replaceState(null, "", location.pathname);
    }
  }, []);

  function fork(openPublished = false) {
    const copy = {
      ...createDraft(),
      name: draft.name + " (copy)",
      fileContents: draft.fileContents,
    };
    if (!saveDraft(copy)) return toast.error("Cannot save the copy. Check browser storage.");
    goal("project_fork");
    if (openPublished) {
      location.assign("/project/" + draft.projectId + "?published=" + draft.updated);
    } else {
      location.assign("/draft/" + copy.projectId);
    }
  }

  const conflict = saveStatus === "conflict";
  if ((conflict && !publicationConflict) || !editable) return <Button onClick={() => fork()}>{conflict ? "Save copy" : "Fork"}</Button>;
  return (
    <>
      <Button className="bg-[#b3efb1] text-[#11141a] hover:bg-[#ccffca]" onClick={() => setOpen(true)}>
        {publicationConflict ? "Publication conflict" : draft.publishedBy ? "Share" : "Publish"}
      </Button>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (!busy) setOpen(next);
        }}
      >
        <DialogContent className="max-h-[90dvh] overflow-y-auto">
          <DialogTitle>Share {draft.name}</DialogTitle>
          <DialogDescription>
            Publishing makes the result and all three source files public.
          </DialogDescription>
          {publicationConflict ? (
            <>
              <p role="alert">A newer version is published. Your edits are still in this browser.</p>
              <Button onClick={() => fork(true)}>Save a copy and open latest publication</Button>
              <Button onClick={() => fork()}>Edit a copy</Button>
            </>
          ) : !user.id ? (
            saveStatus !== "failed" ? (
              <>
                <p>Sign in to publish. Open the email link in this browser to return to this draft.</p>
                <a
                  className="rounded bg-teal-200 p-2 text-center font-medium text-slate-950"
                  onClick={signInClick}
                  href={"/signup?returnTo=" + encodeURIComponent(localPath + "?share=1")}
                >
                  Sign in to publish
                </a>
              </>
            ) : (
              <p role="alert">This draft could not be saved. Download the source before leaving.</p>
            )
          ) : (
            <PublishedUrlModal busy={busy} setBusy={setBusy} userId={user.id} />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
