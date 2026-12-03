import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BenchmarkDetailView } from "@/components/BenchmarkDetailView";
import { getBenchmarkDetail, getJaLocale, getRegistry } from "@/lib/data";

export function generateStaticParams() {
  const registry = getRegistry();
  return registry.benchmarks.map((b) => ({ id: b.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const detail = getBenchmarkDetail(id);
  if (!detail) return { title: "Not Found" };

  return {
    title: `${detail.entry.name} (${detail.entry.name_ja}) | Design System Benchmarks`,
    description: detail.entry.summary_en,
  };
}

export default async function BenchmarkPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const detail = getBenchmarkDetail(id);
  if (!detail) {
    notFound();
  }

  const jaLocale = getJaLocale();
  return <BenchmarkDetailView detail={detail} jaLocale={jaLocale} />;
}
