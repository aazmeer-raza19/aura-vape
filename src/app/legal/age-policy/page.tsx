import type { Metadata } from "next";
import LegalPageShell from "@/components/legal/LegalPageShell";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Age Policy",
  description:
    "AURA VAPE age verification policy. Our store is strictly for adults aged 21 and over in Pakistan.",
  path: "/legal/age-policy",
});

export default function AgePolicyPage() {
  return (
    <LegalPageShell title="Age Policy" lastUpdated="July 12, 2026">
      <p>
        AURA VAPE sells nicotine-containing vaping products intended exclusively for adult users.
        Protecting minors is a core responsibility of our business.
      </p>

      <h2>1. Minimum Age Requirement</h2>
      <p>
        You must be <strong>21 years of age or older</strong> to enter this website, create an
        account, or place an order. By using AURA VAPE, you confirm that you meet this requirement
        and that you are legally permitted to purchase and use vaping products in your location.
      </p>

      <h2>2. Age Verification on Entry</h2>
      <p>
        Visitors are required to confirm their age before accessing the store. If you are under 21,
        you must leave the website immediately. We may use additional verification steps for
        high-risk orders or repeat customers where appropriate.
      </p>

      <h2>3. Checkout Confirmation</h2>
      <p>
        When placing an order, customers must provide a valid age as part of checkout. Submitting
        false age information is prohibited and may result in order cancellation and account
        suspension.
      </p>

      <h2>4. No Sales to Minors</h2>
      <ul>
        <li>We do not knowingly sell to anyone under 21.</li>
        <li>Products must not be purchased on behalf of minors.</li>
        <li>Delivery recipients must be adults capable of receiving age-restricted goods.</li>
      </ul>

      <h2>5. Responsible Marketing</h2>
      <p>
        Our marketing is directed at adult smokers and existing vapers only. We do not target
        minors, schools, or underage audiences in our branding, content, or promotions.
      </p>

      <h2>6. Health Warning</h2>
      <p>
        This site contains nicotine products. Nicotine is an addictive chemical. Vaping products
        are not risk-free and are intended for adult use only. If you do not already use nicotine
        products, you should not start.
      </p>

      <h2>7. Parental Guidance</h2>
      <p>
        Parents and guardians should monitor internet use and prevent minors from accessing
        age-restricted websites. If you believe a minor has accessed our services, please contact
        us immediately.
      </p>

      <h2>8. Enforcement</h2>
      <p>
        We reserve the right to refuse service, cancel orders, or close accounts if we suspect
        underage access, false age declarations, or misuse of our platform.
      </p>

      <h2>9. Legal Compliance</h2>
      <p>
        Customers are responsible for ensuring that their purchase and use of vaping products
        complies with applicable local laws and regulations in Pakistan.
      </p>

      <h2>10. Contact</h2>
      <p>
        To report underage access concerns or request clarification on this policy, contact AURA
        VAPE through our official support channels.
      </p>
    </LegalPageShell>
  );
}
