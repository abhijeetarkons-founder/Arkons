import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"] },
  async redirects() {
    const moved: [string, string][] = [
      ["/solutions", "/services"],
      ["/approach", "/who-we-are"],
      ["/services/performance-advertising", "/services/google-ads"],
      ["/services/social-creative-strategy", "/services/ad-creative-strategy"],
      ["/services/marketing-audits", "/services/marketing-audit"],
      ["/services/reporting-dashboards", "/services/reporting-analytics"],
      ["/services/crm-automation", "/services/crm-integrations"],
    ];
    return moved.map(([source, destination]) => ({ source, destination, permanent: true }));
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self'" },
        ],
      },
    ];
  },
};

export default config;