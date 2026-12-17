import { HomePage } from "@/components/site";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "/",
  "Мэри Джут — интерьерные изделия из джута",
  "Ковры, корзины, панно и декор ручной работы из натурального джута. Собственное производство в Ульяновске, доставка по России.",
);

export default function Home() {
  return <HomePage />;
}
