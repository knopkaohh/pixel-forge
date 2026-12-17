import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductPage } from "@/components/site";
import { comingSoonItems, getProduct, products, resolveProductSlug } from "@/lib/products";
import { pageMeta, productJsonLd } from "@/lib/seo";

export function generateStaticParams() {
  return [
    ...[...products, ...comingSoonItems].map(product => ({ slug: product.slug })),
    { slug: "kover-dzhutovyy" },
    { slug: "kovrik-dzhutovyy" },
    { slug: "salfetki-servirovochnye" },
    { slug: "podstavka-pod-goryachee" },
  ];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(resolveProductSlug(slug));
  if (!product) return pageMeta(`/product/${slug}`, "Товар — Мэри Джут", "Изделие из натурального джута.");
  const description = product.description.split("\n")[0].slice(0, 180);
  return pageMeta(`/product/${product.slug}`, `${product.name} — Мэри Джут`, description);
}

export default async function Product({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const resolved = resolveProductSlug(slug);
  const product = getProduct(resolved);
  if (!product && process.env.NEXT_OUTPUT === "export") notFound();
  return (
    <>
      {product && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd(product)) }} />}
      <ProductPage slug={resolved} />
    </>
  );
}
