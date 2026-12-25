"use client";

export default function GalleryError({ reset }: { reset: () => void }) {
  return (
    <main className="p-8 text-center">
      <p role="alert">Could not load projects.</p>
      <button className="mt-3 underline" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
