import type { Metadata } from "next";
import { Approach, EcosystemSection, FinalCta, FounderSection, Hero, Problem, SelectedWork, ServicesSection, WhoWeAre } from "@/components/sections";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: { absolute: site.title }, description: site.description, alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <Hero />
      <WhoWeAre />
      <Problem />
      <EcosystemSection />
      <ServicesSection />
      <Approach />
      <SelectedWork />
      <FounderSection />
      <FinalCta />
    </>
  );
}