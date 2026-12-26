import Link from "next/link";
import {
  ArrowUpRight,
  Box,
  BookOpen,
  Gamepad2,
  Braces,
  CalendarDays,
  FileText,
  Image as ImageIcon,
  Sigma,
} from "lucide-react";
import LocalDrafts from "@/components/LocalDrafts";
import Footer from "@/components/Footer";
import Brand from "@/components/Brand";
import { getIsAuthenticated } from "@/lib/actions/auth";
import Playground from "./Playground";

const tools = [
  { href: "/json", name: "JSON", detail: "Format & validate", Icon: Braces },
  { href: "/md", name: "Markdown", detail: "Write & preview", Icon: FileText },
  { href: "/dayjs", name: "Day.js", detail: "Work with dates", Icon: CalendarDays },
  { href: "/lodash", name: "Lodash", detail: "Test utilities", Icon: Sigma },
  { href: "/image", name: "Image editor", detail: "Draw & export", Icon: ImageIcon },
  { href: "/3d", name: "3D editor", detail: "View STL & OBJ", Icon: Box },
];

export default async function LandingPage() {
  const loggedIn = await getIsAuthenticated();
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-[#101117] text-[#f7f6ff]">
      <div className="mx-auto w-[90%] max-w-[1210px] flex-1">
        <header className="flex h-[76px] items-center justify-between border-b border-white/10">
          <Brand />
          <nav
            aria-label="Main"
            className="flex items-center gap-2 text-xs text-[#cac9d9] min-[380px]:gap-4 min-[380px]:text-sm sm:gap-8 [&_a:hover]:text-white"
          >
            <Link prefetch={false} href="/top">
              Gallery
            </Link>
            <Link prefetch={false} href="/practice" className="hidden sm:inline">
              Practice
            </Link>
            <a className="hidden sm:inline" href="#tools">
              Tools
            </a>
            <Link prefetch={false} href="/my">
              My projects
            </Link>
            <Link
              prefetch={false}
              href={loggedIn ? "/profile" : "/signup"}
              className="font-medium text-[#cbbcff]"
            >
              {loggedIn ? "Profile" : "Sign up"}
            </Link>
          </nav>
        </header>
        <main className="grid items-center gap-9 py-10 md:grid-cols-[.94fr_1.06fr] md:gap-[5%] md:py-[clamp(48px,8vh,104px)]">
          <section className="min-w-0">
            <h1 className="font-semibold tracking-[-.067em]">
              <span className="mb-5 flex items-center gap-3 font-mono text-[11px] font-medium tracking-[.12em] text-[#c4b1ff] uppercase before:h-px before:w-6 before:bg-current">
                HTML, CSS &amp; JavaScript playground
              </span>
              <span className="block text-[clamp(3.2rem,6.25vw,5.6rem)] leading-[1.01]">
                Write code.
                <br />
                See it <em className="font-serif font-normal text-[#bfadff]">live.</em>
              </span>
            </h1>
            <p className="mt-5 max-w-[395px] text-[17px] leading-relaxed text-[#b3b3c5]">
              Edit a live example in your browser. Check errors as you type, save a draft and share a working
              project.
            </p>
            <div className="mt-7 flex flex-wrap gap-3 text-sm font-semibold">
              <Link
                prefetch={false}
                id="new-project"
                href="/project/new"
                className="flex items-center gap-3 rounded-xl bg-[#bdacfa] px-5 py-3.5 text-[#14121d] hover:bg-[#d3c8ff]"
              >
                Open editor <ArrowUpRight size={17} />
              </Link>
              <Link
                prefetch={false}
                href="/project/new?template=blank"
                className="rounded-xl border border-white/20 px-4 py-3.5 hover:border-[#c5afff]"
              >
                Blank project
              </Link>
            </div>
            <p className="mt-3 text-xs text-[#b4b4c5]">Drafts stay in this browser. Sign in to publish.</p>
            <LocalDrafts latest="code" />
          </section>
          <Playground />
        </main>
        <section id="tools" className="border-t border-white/10 py-8">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="text-xl font-semibold tracking-tight">Browser tools</h2>
            <Link prefetch={false} href="/top" className="text-sm text-[#cabaff] hover:underline">
              Explore the project gallery ↗
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {tools.map(({ name, detail, href, Icon }) => (
              <Link
                prefetch={false}
                key={href}
                href={href}
                className="rounded-xl border border-white/10 bg-[#181920] p-4 hover:border-[#bbabec]"
              >
                <Icon size={20} className="mb-3 text-[#c1affb]" />
                <h3 className="text-sm font-semibold">{name}</h3>
                <p className="mt-1 text-xs text-[#adadbf]">{detail}</p>
              </Link>
            ))}
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Link
              prefetch={false}
              href="/practice"
              className="flex items-center gap-4 rounded-xl border border-[#453a60] bg-[#211d30] p-4 hover:border-[#c5afff]"
            >
              <BookOpen className="shrink-0 text-[#cabaff]" />
              <div>
                <h3 className="font-semibold">JavaScript practice</h3>
                <p className="text-sm text-[#c8c0da]">Solve interview problems and test your code.</p>
              </div>
              <ArrowUpRight className="ml-auto shrink-0" size={18} />
            </Link>
            <Link
              prefetch={false}
              href="/arcade"
              className="flex items-center gap-4 rounded-xl border border-[#345953] bg-[#152a2c] p-4 hover:border-[#93c49b]"
            >
              <Gamepad2 className="shrink-0 text-[#c5f9a0]" />
              <div>
                <h3 className="font-semibold">Arcade · Firefly Trail</h3>
                <p className="text-sm text-[#c6dcda]">Solve a maze or build a level for a friend.</p>
              </div>
              <ArrowUpRight className="ml-auto shrink-0" size={18} />
            </Link>
          </div>
          <nav
            aria-label="Starter examples"
            className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-sm text-[#cbc5e1] [&_a:hover]:underline"
          >
            <span className="text-[#aaaabc]">Start with</span>
            <Link prefetch={false} href="/project/new">
              Click counter
            </Link>
            <Link prefetch={false} href="/project/new?template=canvas">
              Canvas sketch
            </Link>
            <Link prefetch={false} href="/project/new?template=card">
              CSS card
            </Link>
          </nav>
        </section>
      </div>
      <Footer />
    </div>
  );
}
