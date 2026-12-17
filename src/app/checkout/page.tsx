import type { Metadata } from "next";
import { CheckoutPage } from "@/components/shop-pages";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function Checkout() {
  return <CheckoutPage />;
}
