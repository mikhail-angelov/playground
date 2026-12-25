import Image from "next/image";
import dayjsLogo from "@/../public/dayjs.png";
import lodashLogo from "@/../public/lodash.png";
import LocalDrafts from "@/components/LocalDrafts";
import Link from "next/link";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { getIsAuthenticated } from "@/lib/actions/auth";
import { Image as ImageIcon, Box as BoxIcon } from "lucide-react";

export default async function Home() {
  const isAuthenticated = await getIsAuthenticated();
  return (
    <div className="min-h-screen bg-[#18191a] text-white flex flex-col font-sans">
      <Header
        right={
          <div className="flex gap-4">
            {!isAuthenticated && (
              <Link
                href="/signup"
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2 rounded transition-colors"
              >
                Sign up
              </Link>
            )}
            <Link
              href="/top"
              className="bg-green-600 hover:bg-green-700 text-white font-semibold px-5 py-2 rounded transition-colors"
            >
              Projects
            </Link>
          </div>
        }
      />

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        <section className="max-w-xl w-full text-center">
          <h1 className="text-3xl font-bold mb-4">Online HTML, CSS and JavaScript playground</h1>
          <p className="text-lg mb-8 text-zinc-300">
            Write code and see it run side by side. Find JavaScript errors as you type, save a draft in this browser and share a live project.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <Link
              id="new-project"
              href="/project/new"
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded transition-colors"
            >
              Open editor
            </Link>
            <Link
              href="/project/new?template=blank"
              className="rounded border border-slate-600 px-6 py-3 hover:bg-slate-800"
            >
              Blank project
            </Link>
          </div>
          <p className="text-sm text-zinc-400">
            Drafts are saved in this browser. Sign in to publish.
          </p>
          <LocalDrafts latest />
          <nav
            aria-label="Starter examples"
            className="mt-6 flex flex-wrap justify-center gap-4 text-sm text-teal-200"
          >
            <Link href="/project/new">Click counter</Link>
            <Link href="/project/new?template=canvas">Canvas sketch</Link>
            <Link href="/project/new?template=card">CSS card</Link>
          </nav>
          <Link className="mt-4 inline-block underline" href="/my">
            My projects
          </Link>
        </section>

        {/* Tools Section */}
        <section className="max-w-2xl w-full mt-16">
          <h2 className="text-2xl font-bold mb-8 text-center">Tools</h2>
          <div className="grid grid-cols-2 gap-4">
            {/* First Row */}
            <Link
              href="/json"
              className="bg-zinc-800 hover:bg-zinc-700 text-white font-semibold p-6 rounded-lg transition-colors flex flex-col items-center justify-center gap-3"
            >
              <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">{`{}`}</span>
              </div>
              <span className="text-lg">JSON</span>
            </Link>
            <Link
              href="/md"
              className="bg-zinc-800 hover:bg-zinc-700 text-white font-semibold p-6 rounded-lg transition-colors flex flex-col items-center justify-center gap-3"
            >
              <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">MD</span>
              </div>
              <span className="text-lg">Markdown</span>
            </Link>
            {/* Second Row */}
            <Link
              href="/dayjs"
              className="bg-zinc-800 hover:bg-zinc-700 text-white font-semibold p-6 rounded-lg transition-colors flex flex-col items-center justify-center gap-3"
            >
              <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center">
                <Image unoptimized width={32} height={32} src={dayjsLogo} alt="Day.js" className="w-8 h-8" />
              </div>
              <span className="text-lg">Day.js</span>
            </Link>
            <Link
              href="/lodash"
              className="bg-zinc-800 hover:bg-zinc-700 text-white font-semibold p-6 rounded-lg transition-colors flex flex-col items-center justify-center gap-3"
            >
              <div className="w-12 h-12 bg-red-500 rounded-lg flex items-center justify-center">
                <Image unoptimized width={32} height={32} src={lodashLogo} alt="Lodash" className="w-8 h-8" />
              </div>
              <span className="text-lg">Lodash</span>
            </Link>
            <Link
              href="/image"
              className="bg-zinc-800 hover:bg-zinc-700 text-white font-semibold p-6 rounded-lg transition-colors flex flex-col items-center justify-center gap-3"
            >
              <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
                <ImageIcon className="w-8 h-8 text-white" />
              </div>
              <span className="text-lg">Image Editor</span>
            </Link>
            <Link
              href="/3d"
              className="bg-zinc-800 hover:bg-zinc-700 text-white font-semibold p-6 rounded-lg transition-colors flex flex-col items-center justify-center gap-3"
            >
              <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center">
                <BoxIcon className="w-8 h-8 text-white" />
              </div>
              <span className="text-lg">3D View</span>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
