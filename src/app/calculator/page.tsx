import { CalculatorPage } from "@/components/site";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "/calculator",
  "Калькулятор стоимости — Мэри Джут",
  "Рассчитайте джутовый ковёр своего размера: круг или овал, от 50 до 250 см.",
);

export default function Calculator() {
  return <CalculatorPage />;
}
