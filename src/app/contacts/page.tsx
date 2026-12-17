import { ContactsPage } from "@/components/site";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "/contacts",
  "Контакты — Мэри Джут",
  "Телефон, почта и мастерская в Ульяновске. Поможем выбрать размер и рассчитать заказ.",
);

export default function Contacts() {
  return <ContactsPage />;
}
