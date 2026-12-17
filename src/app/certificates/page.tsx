import { CertificatesPage } from "@/components/content-pages";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "/certificates",
  "Сертификаты — Мэри Джут",
  "Документы на материалы и производство изделий из натурального джута.",
);

export default function Certificates() {
  return <CertificatesPage />;
}
