import { LegalPage } from "@/components/content-pages";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "/privacy",
  "Политика конфиденциальности — Мэри Джут",
  "Политика ИП Варакиной Елены Александровны в отношении обработки персональных данных на сайте mary-jute.ru.",
);

export default function Privacy() {
  return <LegalPage type="privacy" />;
}
