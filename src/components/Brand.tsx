import Link from "next/link";

export default function Brand() {
  return (
    <Link
      href="/"
      prefetch={false}
      aria-label="JS2Go home"
      className="inline-flex items-center gap-2.5 text-[23px] font-bold tracking-[-.055em]"
    >
      <span
        aria-hidden
        className="grid size-8 -rotate-6 place-items-center rounded-[9px] bg-[#beacff] font-mono text-lg font-bold tracking-[-.12em] text-[#11111a]"
      >
        /&gt;
      </span>
      <span>JS2Go</span>
    </Link>
  );
}
