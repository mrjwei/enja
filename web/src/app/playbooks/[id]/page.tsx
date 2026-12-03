import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlaybookDetailView } from "@/components/PlaybookDetailView";
import { getJaLocale, getPlaybookById, getPlaybooks } from "@/lib/data";

export function generateStaticParams() {
  return getPlaybooks().map((pb) => ({ id: pb.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const playbook = getPlaybookById(id);
  if (!playbook) return { title: "Not Found" };

  return {
    title: `${playbook.title} | Design System Benchmarks`,
    description: playbook.summary_en,
  };
}

export default async function PlaybookPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const playbook = getPlaybookById(id);
  if (!playbook) {
    notFound();
  }

  const jaLocale = getJaLocale();
  return <PlaybookDetailView playbook={playbook} jaLocale={jaLocale} />;
}
