import { ReturnsPage } from "@/components/content-pages";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "/returns",
  "Возврат и обмен — Мэри Джут",
  "Сроки отказа от готового изделия, условия по состоянию и как вернуть деньги. Индивидуальный заказ без брака не возвращается.",
);

export default function Returns() {
  return <ReturnsPage />;
}
