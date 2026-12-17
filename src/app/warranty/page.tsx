import { WarrantyPage } from "@/components/content-pages";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "/warranty",
  "Гарантия качества — Мэри Джут",
  "Собственное производство отвечает за материал, пошив и доставку. 14 дней на производственный недостаток.",
);

export default function Warranty() {
  return <WarrantyPage />;
}
