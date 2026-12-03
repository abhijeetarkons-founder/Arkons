/**
 * EDIT ME: official business and founder details.
 * Anything left as null renders as a clearly marked placeholder (or an inactive icon
 * for social links). Nothing is invented on your behalf.
 */
export const site = {
  name: "Arkons",
  tagline: "Strategy | Marketing | Growth",
  title: "Arkons | Full-Funnel Marketing & Growth Consultancy",
  description:
    "Arkons connects marketing strategy, Google Ads, Meta Ads, analytics, reporting and CRM integration into one measurable growth system for B2B, EdTech, SaaS, healthcare and real estate businesses.",
  footer: "An integrated marketing and growth partner helping businesses diagnose, connect and scale their complete marketing ecosystem.",
  founder: {
    name: "Abhijeet Pati" as string | null,
    designation: "Founder, Arkons",
    photoAlt: "Abhijeet Pati, founder of Arkons, speaking at a university session",
  },
  contact: {
    email: "arkons.in.official@gmail.com" as string | null,
    phones: ["+91 9583817058", "+91 8260400048"] as string[], // with country code
    address: "Bhubaneswar, Odisha, India" as string | null,
  },
  legalEntity: null as string | null,
  social: {
    linkedin: "https://www.linkedin.com/in/arkons-india-355282438/" as string | null,
    instagram: "https://www.instagram.com/arkons.official/" as string | null,
    facebook: "https://www.facebook.com/share/1edUtyn4cr/" as string | null,
    youtube: "https://www.youtube.com/@Arkons-Official" as string | null,
  },
  /** A real scheduling link (Calendly, Cal.com, Google Calendar booking page). Leave null until one exists. */
  bookingUrl: (process.env.NEXT_PUBLIC_BOOKING_URL || null) as string | null,
};

export const founderName = site.founder.name ?? "[Founder name]";

export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  "http://localhost:3000"
).replace(/\/$/, "");

export const nav = [
  { label: "Home", href: "/" },
  { label: "Who We Are", href: "/who-we-are" },
  { label: "About Us", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Contact Us", href: "/contact" },
];
