import { eq } from "drizzle-orm";
import { db, projects } from "@/db";

// Existing PNGs are kept in SQLite. Next Image resizes and caches them on demand.
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) return new Response(null, { status: 404 });
  const row = db
    .select({ image: projects.image })
    .from(projects)
    .where(eq(projects.id, Number(id)))
    .get();
  const prefix = "data:image/png;base64,";
  if (!row?.image?.startsWith(prefix)) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(Buffer.from(row.image.slice(prefix.length), "base64")), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
