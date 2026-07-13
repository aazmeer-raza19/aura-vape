import type { Metadata } from "next";
import { getStorePaymentDetails } from "@/lib/store-payment";
import CheckoutClient from "@/components/checkout/CheckoutClient";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Checkout",
  description: "Complete your AURA VAPE order securely with cash on delivery or bank transfer.",
  path: "/checkout",
  noIndex: true,
});

export default function CheckoutPage() {
  const paymentDetails = getStorePaymentDetails();

  return <CheckoutClient paymentDetails={paymentDetails} />;
}
