import { PaymentPage } from "@/components/site";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "/payment",
  "Оплата — Мэри Джут",
  "Корзина, доставка и оплата картой онлайн. Стоимость видна до оплаты.",
);

export default function Payment() {
  return <PaymentPage />;
}
