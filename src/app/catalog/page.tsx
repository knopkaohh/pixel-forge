import { CatalogPage } from "@/components/site";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "/catalog",
  "Каталог — Мэри Джут",
  "Джутовые ковры, сервировка и изделия ручной работы. Размеры, цены и наличие.",
);

export default function Catalog() {
  return <CatalogPage />;
}
