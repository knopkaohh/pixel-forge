import { InformationPage } from "@/components/content-pages";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "/care",
  "Уход за изделиями — Мэри Джут",
  "Как чистить джутовые ковры и салфетки: сухая чистка, влажная губка, без стиральной машины.",
);

export default function Care() {
  return <InformationPage type="care" />;
}
