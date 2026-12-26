import { use, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import type { Profile } from "@/dto/profile";

export function useProfile() {
  const accountId = use(useAuth().userPromise)?.id;
  const [profile, setProfile] = useState<Profile>();
  const [key, setKey] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    setProfile(undefined);
    setKey("");
    fetch("/api/profile", { signal: controller.signal, headers: { "X-Account-Id": String(accountId) } })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (!controller.signal.aborted) setProfile(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("Could not load profile. Sign in and reload.");
      });
    return () => controller.abort();
  }, [accountId]);

  async function save(event: FormEvent, section: "api" | "telegram") {
    event.preventDefault();
    if (!profile || saving) return;
    setSaving(true);
    setError("");
    try {
      const fields = section === "api" ? { provider: profile.provider, key } : { telegram: profile.telegram };
      const response = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accountId, ...fields }),
      });
      const result = await response.json();
      if (!response.ok) return setError(result.error);
      if (section === "api") {
        setKey("");
        setProfile({ ...result, telegram: profile.telegram });
      } else {
        setProfile({ ...profile, telegram: result.telegram });
      }
      toast.success("Profile updated");
    } catch {
      setError("Could not save profile. Please retry.");
    } finally {
      setSaving(false);
    }
  }

  return { profile, setProfile, key, setKey, saving, save, error };
}
