import LandingPage from "@/app/landing";
import { pageMetadata, pages, site } from "@/lib/seo";

export const metadata = pageMetadata("/");

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "JS2Go",
  url: site + "/",
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Web browser",
  description: pages["/"].description,
  isAccessibleForFree: true,
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <LandingPage />
    </>
  );
}
