import { Activity, AtSign, ChartNoAxesColumn, PenLine, ScanSearch, Search, UsersRound, Workflow, type LucideProps } from "lucide-react";

const ICONS = {
  "google-ads": Search,
  "meta-ads": UsersRound,
  "tracking-analytics": Activity,
  "marketing-audit": ScanSearch,
  "reporting-analytics": ChartNoAxesColumn,
  "crm-integrations": Workflow,
  "social-media-audit": AtSign,
  "ad-creative-strategy": PenLine,
} as const;

export function ServiceIcon({ slug, ...props }: { slug: string } & LucideProps) {
  const Icon = ICONS[slug as keyof typeof ICONS] ?? Search;
  return <Icon strokeWidth={1.6} aria-hidden="true" {...props} />;
}
