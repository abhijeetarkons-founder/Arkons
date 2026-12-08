import type { Metadata } from "next";
import { ThankYou } from "@/components/thank-you";

export const metadata: Metadata = {
  title: "Thank You: Call Back Requested",
  description: "Your message has reached Arkons. We will call you back.",
  alternates: { canonical: "/contact/thank-you" },
  // A confirmation page, not something to find in search results
  robots: { index: false, follow: true },
};

export default function ContactThankYouPage() {
  return (
    <ThankYou
      label="Message received"
      title="Thank you. We'll call you back."
      body="Your details have reached us. We'll call you back to understand your business and how Arkons can help."
      steps={[
        ["We read your message", "We look at what you told us about your business and the services you're interested in."],
        ["We call you back", "On the number you gave us, to understand where your marketing is today."],
        ["We suggest a next step", "Usually a consultation or an audit, depending on what you need."],
      ]}
    />
  );
}
