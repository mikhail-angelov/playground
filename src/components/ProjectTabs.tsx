import Link from "next/link";
import Brand from "./Brand";
import AuthButtons from "./AuthButtons";

export default function ProjectTabs({ active }: { active: "top" | "my" }) {
  return (
    <header className="mb-9 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 py-5">
      <Brand />
      <nav
        aria-label="Project collections"
        className="order-last flex w-full gap-6 text-sm text-[#b7b7cb] sm:order-none sm:w-auto [&_a:hover]:text-white [&_a[aria-current]]:font-semibold [&_a[aria-current]]:text-[#c8b7ff]"
      >
        <Link href="/top" prefetch={false} aria-current={active === "top" ? "page" : undefined}>
          Gallery
        </Link>
        <Link href="/practice" prefetch={false}>
          Practice
        </Link>
        <Link href="/my" prefetch={false} aria-current={active === "my" ? "page" : undefined}>
          My projects
        </Link>
      </nav>
      <div className="flex items-center gap-2">
        <AuthButtons />
      </div>
    </header>
  );
}
