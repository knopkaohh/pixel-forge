import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogPage } from "@/components/site";
import { categoryFromSlug, categorySlugs } from "@/lib/products";
import { pageMeta } from "@/lib/seo";

export function generateStaticParams() {
  return Object.values(categorySlugs).map(category => ({ category }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const name = categoryFromSlug(category) || "Каталог";
  return pageMeta(`/catalog/${category}`, `${name} — Мэри Джут`, `${name}: изделия из натурального джута ручной работы.`);
}

export default async function CatalogCategory({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const name = categoryFromSlug(category);
  if (!name && process.env.NEXT_OUTPUT === "export") notFound();
  return <CatalogPage initialCategory={name} categorySlug={category} />;
}
