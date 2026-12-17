import { DeliveryPage } from "@/components/site";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "/delivery",
  "Доставка — Мэри Джут",
  "По Ульяновску привозим бесплатно. По России — СДЭК, Ozon и другие службы до пункта выдачи.",
);

export default function Delivery() {
  return <DeliveryPage />;
}
