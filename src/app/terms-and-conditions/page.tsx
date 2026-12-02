import type { Metadata } from "next";
import { PageHero } from "@/components/sections";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Terms & Conditions", description: "Terms that apply to your use of the Arkons website.", alternates: { canonical: "/terms-and-conditions" } };

export default function Terms() {
  return (
    <>
      <PageHero label="Legal" title="Terms & Conditions"><p>The terms that apply to your use of this website.</p></PageHero>
      <article className="wrap prose-legal section">
        <div className="max-w-[760px]">
          <p>This website is operated by {site.legalEntity ?? "[Registered business name]"} (&quot;Arkons&quot;, &quot;we&quot;). By using it, you accept these terms.</p>
          <h2>Information on this site</h2>
          <p>Content on this site is for general information. It is not an offer, and it is not professional, legal or financial advice. Services are provided only under a separate written agreement, which takes priority over anything on this site.</p>
          <h2>No guaranteed results</h2>
          <p>Marketing outcomes depend on the business, offer, budget, market, competition, platform changes and execution. We do not guarantee leads, sales, revenue or any particular result.</p>
          <h2>Proposals and fees</h2>
          <p>Fees are set out in a custom proposal. Advertising spend is paid to the advertising platforms and is separate from our fees unless agreed in writing.</p>
          <h2>Your submissions</h2>
          <p>You agree to provide accurate information and to submit it only where you are entitled to. Submitting a form does not create a client relationship. Our Privacy Policy explains how we handle your information.</p>
          <h2>Intellectual property</h2>
          <p>The Arkons name, logo, content and design belong to Arkons or its licensors. Platform names and logos belong to their respective owners, and their appearance here does not imply endorsement or partnership.</p>
          <h2>Third-party links</h2>
          <p>We are not responsible for the content or practices of sites we link to.</p>
          <h2>Liability</h2>
          <p>To the extent permitted by law, we are not liable for indirect or consequential loss arising from the use of this website.</p>
          <h2>Governing law</h2>
          <p>These terms are governed by the laws of [Governing law and jurisdiction].</p>
        </div>
      </article>
    </>
  );
}