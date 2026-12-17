import { PortfolioPage } from "@/components/site";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "/portfolio",
  "Портфолио — Мэри Джут",
  "Коллаж работ собственного производства: ковры, салфетки, подставки и корзины из джута.",
);

export default function Portfolio() {
  return <PortfolioPage />;
}
