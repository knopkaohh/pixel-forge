import { LegalPage } from "@/components/content-pages";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "/terms",
  "Пользовательское соглашение — Мэри Джут",
  "Пользовательское соглашение сайта mary-jute.ru. Администратор — ИП Варакина Елена Александровна.",
);

export default function Terms() {
  return <LegalPage type="terms" />;
}
