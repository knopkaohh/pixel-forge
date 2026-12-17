import { CustomPage } from "@/components/site";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "/custom",
  "Индивидуальное изготовление — Мэри Джут",
  "Джутовый ковёр по вашим размерам: 5–10 дней, оплата после согласования и фото перед отправкой.",
);

export default function Custom() {
  return <CustomPage />;
}
