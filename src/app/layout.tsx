import type { Metadata } from "next";
import "./globals.css";
import Analytics from "@/components/Analytics";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { getUser } from "@/services/authService";
import { site } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "JS2Go", template: "%s | JS2Go" },
  robots: { index: false, follow: false },
  referrer: "strict-origin-when-cross-origin",
  icons: { apple: "/favicons/apple-touch-icon.png" },
  manifest: "/favicons/site.webmanifest",
  other: { "msvalidate.01": "85AB485A6E0F7702177C7F14E169A255" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const counter = Number(process.env.YANDEX_METRICA_ID);
  const assets = process.env.NEXT_PUBLIC_ASSET_PREFIX;
  return (
    <html lang="en">
      <head>{assets ? <link rel="preconnect" href={assets} /> : null}</head>
      <body className="antialiased dark">
        {Number.isSafeInteger(counter) && counter > 0 && <Analytics id={counter} />}
        <AuthProvider userPromise={getUser()}>{children}</AuthProvider>
        <Toaster />
      </body>
    </html>
  );
}
