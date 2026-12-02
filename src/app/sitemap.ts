import type { MetadataRoute } from "next";
import { services } from "@/lib/content";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/who-we-are", "/about", "/services", ...services.map((s) => `/services/${s.slug}`), "/contact", "/consultation", "/privacy-policy", "/terms-and-conditions"].map((p) => ({ url: `${siteUrl}${p}` }));
}