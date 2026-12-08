import type { Metadata } from "next";
import { ThankYou } from "@/components/thank-you";

export const metadata: Metadata = {
  title: "Thank You: Consultation Requested",
  description: "Your consultation request has reached Arkons. We will contact you to confirm a time.",
  alternates: { canonical: "/consultation/thank-you" },
  // A confirmation page, not something to find in search results
  robots: { index: false, follow: true },
};

export default function ConsultationThankYouPage() {
  return (
    <ThankYou
      label="Consultation requested"
      title="Thank you. Your request is in."
      body="We have your business challenge and preferred time. We'll contact you to confirm the slot. Nothing is booked until we confirm it with you."
      steps={[
        ["We confirm a time", "We contact you to agree a slot close to the date and time you chose."],
        ["We prepare", "We look at your website and the challenge you described before we speak."],
        ["We talk it through", "A focused conversation about your funnel, your data and the right next step."],
      ]}
    />
  );
}
