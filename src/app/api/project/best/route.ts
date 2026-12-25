import { NextResponse } from "next/server";
import { getBestProjects } from "@/services/projectsService";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json(getBestProjects());
}
