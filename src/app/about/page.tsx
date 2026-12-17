import { AboutPage } from "@/components/site";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "/about",
  "О нас — Мэри Джут",
  "Собственное производство интерьерных изделий из джута — фабрика с душой.",
);

export default function About() {
  return <AboutPage />;
}
