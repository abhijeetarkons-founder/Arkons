import Link from "next/link";
import { PageHero } from "@/components/sections";

export default function NotFound() {
  return (
    <PageHero label="404" title="This page does not exist.">
      <p>The link may be old or mistyped.</p>
      <div className="mt-9 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-primary">Back to Homepage</Link>
        <Link href="/services" className="btn btn-line">Explore Our Services</Link>
      </div>
    </PageHero>
  );
}