import type { Metadata } from "next";
import { FavoritesPage } from "@/components/shop-pages";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function Favorites() {
  return <FavoritesPage />;
}
