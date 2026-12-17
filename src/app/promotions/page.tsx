import { PromotionsPage } from "@/components/content-pages";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "/promotions",
  "Акции — Мэри Джут",
  "Скидка 10% на заказ от 15 000 ₽ и 5% при самовывозе.",
);

export default function Promotions() {
  return <PromotionsPage />;
}
