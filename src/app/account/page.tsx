import type { Metadata } from "next";
import { AccountPage } from "@/components/shop-pages";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function Account() {
  return <AccountPage />;
}
