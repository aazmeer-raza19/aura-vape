import type { Metadata } from "next";
import LegalPageShell from "@/components/legal/LegalPageShell";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms of Service",
  description:
    "Read the terms and conditions for shopping at AURA VAPE Pakistan, including orders, payments, delivery, and product use.",
  path: "/legal/terms",
});

export default function TermsPage() {
  return (
    <LegalPageShell title="Terms of Service" lastUpdated="July 12, 2026">
      <p>
        Welcome to AURA VAPE. By accessing or using our website and placing an order, you agree
        to these Terms of Service. Please read them carefully before using our store.
      </p>

      <h2>1. About AURA VAPE</h2>
      <p>
        AURA VAPE operates an online store offering vaping products and related accessories for
        customers in Pakistan. We sell products intended for adult users only, in line with our
        Age Policy.
      </p>

      <h2>2. Eligibility</h2>
      <p>
        You must be at least 21 years old to browse or purchase from this website. By using our
        services, you confirm that you meet the legal age requirement in your region and that
        vaping products are legal for you to purchase and use.
      </p>

      <h2>3. Products &amp; Availability</h2>
      <ul>
        <li>Product images are for illustration; actual packaging may vary by batch or supplier.</li>
        <li>Prices are listed in Pakistani Rupees (PKR) unless stated otherwise.</li>
        <li>We reserve the right to limit quantities, refuse orders, or discontinue products.</li>
        <li>Stock availability is shown on product pages but is not guaranteed until checkout is complete.</li>
      </ul>

      <h2>4. Orders &amp; Payment</h2>
      <ul>
        <li>Placing an order constitutes an offer to purchase. We confirm acceptance when the order is processed.</li>
        <li>We accept Cash on Delivery (COD) and Bank Transfer where available at checkout.</li>
        <li>For bank transfer orders, payment must be completed and verified before the order is confirmed.</li>
        <li>We may cancel orders with incorrect pricing, suspected fraud, or failed payment verification.</li>
      </ul>

      <h2>5. Delivery</h2>
      <p>
        Delivery times are estimates and may vary by city, courier availability, and order volume.
        You are responsible for providing accurate name, phone number, address, and city details.
        Failed delivery due to incorrect information may result in cancellation or re-delivery charges.
      </p>

      <h2>6. Returns &amp; Refunds</h2>
      <p>
        Due to the nature of vaping products, opened or used items cannot be returned for hygiene
        and safety reasons. Defective or wrong items must be reported within 48 hours of delivery
        with photo proof. Approved cases may be replaced or refunded at our discretion.
      </p>

      <h2>7. Responsible Use</h2>
      <p>
        Vaping products contain nicotine, which is addictive. Products are intended for adult
        smokers or existing vapers only. They are not smoking cessation devices unless explicitly
        stated. Use responsibly and keep out of reach of children and pets.
      </p>

      <h2>8. Limitation of Liability</h2>
      <p>
        To the fullest extent permitted by law, AURA VAPE is not liable for indirect, incidental,
        or consequential damages arising from product use, delivery delays, or website downtime.
        Our total liability for any claim shall not exceed the amount you paid for the relevant order.
      </p>

      <h2>9. Changes to These Terms</h2>
      <p>
        We may update these Terms of Service at any time. Continued use of the website after
        changes are posted constitutes acceptance of the revised terms.
      </p>

      <h2>10. Contact</h2>
      <p>
        For questions about these terms, contact us through the details provided on our website
        or via our official WhatsApp support channel.
      </p>
    </LegalPageShell>
  );
}
