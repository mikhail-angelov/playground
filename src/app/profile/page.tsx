"use client";
import { useProfile } from "./useProfile";
import Link from "next/link";
import { Home } from "lucide-react";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { providers, type Profile } from "@/dto/profile";

export default function ProfilePage() {
  const { profile, setProfile, key, setKey, saving, save, error } = useProfile();
  return (
    <div className="flex flex-col h-screen">
      <Header
        right={
          <div className="flex items-center space-x-4">
            <Link href="/" passHref>
              <Button asChild variant="outline">
                <Home className="w-10 h-6" />
              </Button>
            </Link>
          </div>
        }
      />
      {error && <p role="alert">{error}</p>}
      {profile && (
        <div className="flex flex-col flex-1 p-4 space-y-4">
          <h1 className="text-2xl font-bold mb-4">Api Profile</h1>
          <form className="w-full max-w-md space-y-4" onSubmit={(event) => save(event, "api")}>
            <fieldset disabled={saving} className="space-y-4">
            <div className="flex flex-col space-y-1">
              <label htmlFor="provider" className="font-medium">
                Provider
              </label>
              <select
                id="provider"
                className="input input-bordered w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-background"
                value={profile.provider}
                onChange={(e) => {
                  setKey("");
                  setProfile({ ...profile, provider: e.target.value as Profile["provider"], hasKey: false });
                }}
              >
                {providers.map((provider) => (
                  <option key={provider} value={provider}>
                    {provider}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col space-y-1">
              <label htmlFor="key" className="font-medium">
                API Key
              </label>
              <input
                id="key"
                type="password"
                className="input input-bordered w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-background"
                required
                value={key}
                onChange={(e) => setKey(e.target.value)}
                placeholder={profile.hasKey ? "Key saved. Enter a replacement" : "Enter a new API key"}
                autoComplete="off"
              />
            </div>
            <Button type="submit">Save API key</Button>
            </fieldset>
          </form>
          <form className="w-full max-w-md space-y-4" onSubmit={(event) => save(event, "telegram")}>
            <div className="flex flex-col space-y-1">
              <label htmlFor="telegram" className="font-medium">
                Telegram
              </label>
              <input
                disabled={saving}
                id="telegram"
                type="text"
                className="input input-bordered w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-background"
                value={profile.telegram}
                onChange={(e) => setProfile({ ...profile, telegram: e.target.value })}
                placeholder="Enter Telegram"
                autoComplete="off"
              />
            </div>
            <Button type="submit" disabled={saving}>Save Telegram</Button>
          </form>
        </div>
      )}
      <Footer />
    </div>
  );
}
