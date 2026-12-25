import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Analytics from "@/components/Analytics";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { getUser } from "@/services/authService";
import { site } from "@/lib/seo";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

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
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased dark`}>
        {Number.isSafeInteger(counter) && counter > 0 && <Analytics id={counter} />}
        <AuthProvider userPromise={getUser()}>{children}</AuthProvider>
        <Toaster />
      </body>
    </html>
  );
}
