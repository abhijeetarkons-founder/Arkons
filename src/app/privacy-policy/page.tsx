import type { Metadata } from "next";
import { PageHero } from "@/components/sections";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy Policy", description: "How Arkons collects, uses and protects the information you share.", alternates: { canonical: "/privacy-policy" } };

export default function Privacy() {
  const email = site.contact.email ?? "[Business email]";
  return (
    <>
      <PageHero label="Legal" title="Privacy Policy"><p>How we collect, use and protect the information you share with us.</p></PageHero>
      <article className="wrap prose-legal section">
        <div className="max-w-[760px]">
          <p>This policy applies to this website, operated by {site.legalEntity ?? "[Registered business name]"} (&quot;Arkons&quot;, &quot;we&quot;).</p>
          <h2>Information we collect</h2>
          <ul>
            <li><strong>Details you submit:</strong> name, email, phone number, company, website, the services you are interested in, how you heard about us, your message or business challenge, and your preferred consultation date and time.</li>
            <li><strong>Visit source:</strong> campaign parameters (UTM source, medium, campaign, term and content), ad click identifiers, referring page, landing page and time of submission.</li>
            <li><strong>Analytics and advertising data:</strong> collected through cookies only if you accept them.</li>
          </ul>
          <h2>How we use it</h2>
          <ul>
            <li>To contact you by phone, text or email about your enquiry, as you agreed when submitting a form, and to prepare a proposal.</li>
            <li>To understand which marketing activity led to your enquiry.</li>
            <li>To protect the site from misuse and prevent duplicate submissions.</li>
            <li>To measure and improve our advertising, where you have accepted cookies. This can include sending hashed contact details to Meta.</li>
          </ul>
          <h2>Who processes it</h2>
          <p>We use service providers for hosting, data storage, email, customer relationship management, analytics and advertising measurement. They may process data outside your country. We do not sell your personal information.</p>
          <h2>Browser storage</h2>
          <p>We store your visit source in your browser for up to 90 days, and unfinished form answers until you close the tab. Your cookie choice is stored so that we do not ask again. You can clear these at any time in your browser settings.</p>
          <h2>Retention</h2>
          <p>We keep enquiry information for as long as needed to respond to you, maintain our business relationship and meet legal obligations, and then delete it.</p>
          <h2>Your choices and rights</h2>
          <p>You may ask to access, correct or delete your information, or withdraw your consent to be contacted, by writing to {email}. Withdrawing consent does not affect earlier processing. If you are not satisfied with our response, you may contact the relevant data protection authority.</p>
          <h2>Security</h2>
          <p>Submissions are sent over an encrypted connection and access to stored enquiries is restricted. No method of transmission or storage is completely secure.</p>
          <h2>Changes</h2>
          <p>We may update this policy and will publish the current version on this page.</p>
        </div>
      </article>
    </>
  );
}