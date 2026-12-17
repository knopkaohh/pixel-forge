import { FaqPage } from "@/components/content-pages";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "/faq",
  "Вопросы и ответы — Мэри Джут",
  "Уход, сроки, запах натурального джута и как заказать свой размер.",
);

export default function Faq() {
  return <FaqPage />;
}
