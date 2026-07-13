import type { Metadata } from "next";
import LegalPageShell from "@/components/legal/LegalPageShell";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "Learn how AURA VAPE collects, uses, and protects your personal information when you shop with us.",
  path: "/legal/privacy",
});

export default function PrivacyPage() {
  return (
    <LegalPageShell title="Privacy Policy" lastUpdated="July 12, 2026">
      <p>
        AURA VAPE respects your privacy. This policy explains what information we collect, how we
        use it, and the choices you have when using our website and services.
      </p>

      <h2>1. Information We Collect</h2>
      <ul>
        <li>
          <strong>Account information:</strong> name, email, phone number, password (stored securely
          hashed), and optional profile details such as city, address, age, and avatar.
        </li>
        <li>
          <strong>Order information:</strong> delivery address, city, phone, items ordered, payment
          method, and order status.
        </li>
        <li>
          <strong>Technical data:</strong> browser type, device information, IP address, and usage
          data collected through standard server logs and cookies where applicable.
        </li>
        <li>
          <strong>Communications:</strong> messages sent to us via support channels, including
          payment screenshots submitted for bank transfer verification.
        </li>
      </ul>

      <h2>2. How We Use Your Information</h2>
      <ul>
        <li>To create and manage your customer account</li>
        <li>To process, deliver, and support your orders</li>
        <li>To verify payments and prevent fraud</li>
        <li>To send order updates and service notifications</li>
        <li>To improve our website, products, and customer experience</li>
        <li>To comply with legal obligations where required</li>
      </ul>

      <h2>3. Cookies &amp; Local Storage</h2>
      <p>
        We use cookies and browser storage for essential functions such as keeping you logged in,
        remembering your cart, and maintaining session security. We do not use invasive tracking
        for advertising purposes without your consent.
      </p>

      <h2>4. Sharing of Information</h2>
      <p>We do not sell your personal data. We may share information only when necessary to:</p>
      <ul>
        <li>Deliver your order through courier or logistics partners</li>
        <li>Process payments through authorized payment providers</li>
        <li>Comply with law, regulation, or valid legal requests</li>
        <li>Protect the rights, safety, and security of AURA VAPE and our customers</li>
      </ul>

      <h2>5. Data Security</h2>
      <p>
        We use reasonable technical and organizational measures to protect your data, including
        secure password hashing and restricted access to customer records. However, no online
        system is 100% secure, and you use the website at your own risk.
      </p>

      <h2>6. Data Retention</h2>
      <p>
        We retain account and order information for as long as needed to provide services, resolve
        disputes, enforce agreements, and meet legal or accounting requirements.
      </p>

      <h2>7. Your Rights</h2>
      <p>You may request to:</p>
      <ul>
        <li>Access or update your profile information from your account dashboard</li>
        <li>Correct inaccurate personal details</li>
        <li>Request account deletion, subject to order and legal retention requirements</li>
      </ul>

      <h2>8. Children&apos;s Privacy</h2>
      <p>
        Our website is not intended for anyone under 21 years of age. We do not knowingly collect
        personal information from minors. If you believe a minor has provided us data, contact us
        so we can remove it.
      </p>

      <h2>9. Changes to This Policy</h2>
      <p>
        We may update this Privacy Policy from time to time. The &ldquo;Last updated&rdquo; date at
        the top of this page will reflect the latest version.
      </p>

      <h2>10. Contact Us</h2>
      <p>
        For privacy-related questions or requests, contact AURA VAPE through our official support
        channels listed on the website.
      </p>
    </LegalPageShell>
  );
}
