import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { problems } from "../problems";
import Exercise from "./Exercise";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const problem = problems.find((p) => p.slug === slug);
  if (!problem) notFound();
  return pageMetadata(`/practice/${problem.slug}`);
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const index = problems.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  return <Exercise key={slug} index={index} />;
}
