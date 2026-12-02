import type { ServiceName } from "./lead-schema";

export type ServiceVisual = "search" | "audience" | "events" | "diagnostic" | "dashboard" | "dataflow" | "social" | "board";

export type Service = {
  slug: string;
  name: ServiceName;
  short: string;
  headline: string;
  intro: string;
  problems: string[];
  platformsLabel: string;
  platforms: string[];
  logos: string[];
  deliverables: string[];
  approach: string[];
  visual: ServiceVisual;
  visualCaption: string;
  screenshot?: "google-ads" | "meta-ads-manager" | "ga4-snapshot";
  layout: "split" | "band" | "evidence";
  related: string[];
  seoTitle: string;
  seoDescription: string;
};

export const services: Service[] = [
  {
    slug: "google-ads",
    name: "Google Ads",
    short: "Search, Performance Max and Video campaigns",
    headline: "Be there when buyers are already searching.",
    intro: "We plan, build and manage Google campaigns around the enquiries and sales they produce, starting with an audit of the account and the conversions it counts.",
    problems: ["Clicks arrive, enquiries do not.", "Budget goes to search terms that never convert.", "Conversions are miscounted, so automated bidding learns from bad data."],
    platformsLabel: "Platforms",
    platforms: ["Google Search", "Performance Max", "Video Ads"],
    logos: ["google-ads"],
    deliverables: ["Google Ads account audit", "Conversion tracking setup", "Media plan brief", "Campaign management and optimisation", "Bi-weekly strategy meetings"],
    approach: ["Audit the account, search terms and conversion actions.", "Fix tracking so bidding optimises towards real enquiries.", "Write a media plan brief: campaign types, budgets, audiences.", "Launch and manage, reviewing results with you every two weeks."],
    visual: "search",
    visualCaption: "From search query to recorded conversion",
    screenshot: "google-ads",
    layout: "evidence",
    related: ["tracking-analytics", "marketing-audit"],
    seoTitle: "Google Ads Management: Search, Performance Max & Video",
    seoDescription: "Google Ads audit, conversion tracking setup, media planning and campaign management across Search, Performance Max and Video, with bi-weekly strategy meetings.",
  },
  {
    slug: "meta-ads",
    name: "Meta Ads",
    short: "Lead, sales and awareness campaigns on Facebook and Instagram",
    headline: "Reach the right people before they start searching.",
    intro: "We run Facebook and Instagram campaigns from first awareness to retargeting, with the Pixel set up so you can see which audiences and creatives produce leads.",
    problems: ["Lead forms fill up, but few leads are worth a call.", "The same creative runs until results fade.", "The Pixel misses events, so audiences and reporting are incomplete."],
    platformsLabel: "Platforms and formats",
    platforms: ["Facebook", "Instagram", "Lead Ads", "Sales Ads", "Awareness", "Custom Audiences", "Remarketing and Retargeting"],
    logos: ["facebook", "instagram"],
    deliverables: ["Meta Ads audit", "Creative funnel audit", "Pixel setup", "Media plan brief", "Campaign management and optimisation", "Bi-weekly strategy meetings"],
    approach: ["Audit the account, Pixel and the creative at each funnel stage.", "Plan audiences from cold reach to retargeting.", "Write the media plan brief and launch.", "Refresh creative and budgets as results come in."],
    visual: "audience",
    visualCaption: "From audience to conversion",
    screenshot: "meta-ads-manager",
    layout: "evidence",
    related: ["ad-creative-strategy", "crm-integrations"],
    seoTitle: "Meta Ads Management: Facebook & Instagram Lead and Sales Campaigns",
    seoDescription: "Meta Ads audit, creative funnel audit, Pixel setup, media planning and management for lead, sales, awareness and retargeting campaigns on Facebook and Instagram.",
  },
  {
    slug: "tracking-analytics",
    name: "Tracking & Analytics",
    short: "GA4, Google Tag Manager and Microsoft Clarity",
    headline: "Know which actions on your website count.",
    intro: "We set up GA4, Google Tag Manager and Microsoft Clarity so every important action is recorded once, correctly, and checked before anyone relies on it.",
    problems: ["GA4, ad platforms and the CRM report different numbers.", "Form submissions are counted twice, or not at all.", "Nobody can see where visitors give up on the page."],
    platformsLabel: "Platforms",
    platforms: ["Google Analytics 4", "Google Tag Manager", "Microsoft Clarity"],
    logos: ["google-analytics-4", "google-tag-manager"],
    deliverables: ["GA4 setup", "GTM event tracking", "Microsoft Clarity integration", "Conversion verification", "Bi-weekly strategy meetings"],
    approach: ["Agree which actions matter: forms, calls, purchases.", "Implement events through Google Tag Manager.", "Connect GA4 and Microsoft Clarity.", "Verify each conversion with test actions before it is used."],
    visual: "events",
    visualCaption: "Event-tracking architecture",
    screenshot: "ga4-snapshot",
    layout: "split",
    related: ["reporting-analytics", "marketing-audit"],
    seoTitle: "GA4, Google Tag Manager & Microsoft Clarity Setup",
    seoDescription: "GA4 setup, GTM event tracking, Microsoft Clarity integration and conversion verification, so your marketing data can be trusted.",
  },
  {
    slug: "marketing-audit",
    name: "Complete Marketing Audit",
    short: "Platforms, pixels, tags, events and campaigns",
    headline: "Find the leaks before you spend more.",
    intro: "A full review of your advertising accounts and the tracking underneath them, ending in a written report with recommendations in priority order.",
    problems: ["Results have stalled and nobody is sure why.", "Several people have changed the accounts over time.", "You are about to increase spend and want to check the foundations first."],
    platformsLabel: "Audit coverage",
    platforms: ["Advertising platforms", "Pixels", "Tags", "Events", "Campaign performance"],
    logos: ["google-ads", "meta", "google-tag-manager"],
    deliverables: ["Comprehensive audit report", "Pixel and tag audit", "Campaign performance audit", "Actionable recommendations"],
    approach: ["Get read access to your ad accounts and tag setup.", "Check pixels, tags and events against what actually happens on the site.", "Review campaign structure, spend and results.", "Present the report and the order in which to fix things."],
    visual: "diagnostic",
    visualCaption: "Diagnostic framework",
    layout: "split",
    related: ["google-ads", "tracking-analytics"],
    seoTitle: "Complete Marketing Audit: Ad Accounts, Pixels, Tags & Events",
    seoDescription: "An audit of your advertising platforms, pixels, tags, events and campaign performance, with a comprehensive report and actionable recommendations.",
  },
  {
    slug: "reporting-analytics",
    name: "Reporting & Analytics",
    short: "Looker Studio dashboards that refresh themselves",
    headline: "One view of spend, leads and results.",
    intro: "We build Looker Studio dashboards around the KPIs you make decisions on, with data that refreshes automatically instead of being copied into spreadsheets.",
    problems: ["Reports are assembled by hand every week.", "Each platform claims the credit for the same lead.", "Leadership sees activity, not outcomes."],
    platformsLabel: "Platform",
    platforms: ["Looker Studio"],
    logos: ["looker-studio"],
    deliverables: ["Dashboard setup", "Automated data refresh", "Custom KPI tracking", "Bi-weekly strategy meetings"],
    approach: ["Agree the KPIs and the decisions they inform.", "Connect your platforms to Looker Studio.", "Build the dashboard and automate the refresh.", "Review it together every two weeks."],
    visual: "dashboard",
    visualCaption: "Reporting dashboard, illustrative data",
    screenshot: "ga4-snapshot",
    layout: "band",
    related: ["tracking-analytics", "crm-integrations"],
    seoTitle: "Looker Studio Reporting Dashboards",
    seoDescription: "Looker Studio dashboard setup with automated data refresh and custom KPI tracking for your marketing performance.",
  },
  {
    slug: "crm-integrations",
    name: "CRM Integrations",
    short: "Webhooks and APIs from ad to CRM",
    headline: "Every lead in your CRM, with its source attached.",
    intro: "We connect your lead forms and ad platforms to your CRM through native webhooks or APIs, then test the route end to end so no lead is lost on the way.",
    problems: ["Leads are downloaded from ad platforms by hand.", "Sales cannot see which campaign a lead came from.", "Some leads never reach anyone."],
    platformsLabel: "Integration methods",
    platforms: ["Native webhooks", "API integrations"],
    logos: [],
    deliverables: ["Webhook setup", "API integration", "Lead synchronisation", "Lead delivery verification", "Bi-weekly strategy meetings"],
    approach: ["Map every lead source and the fields sales needs.", "Connect each source by native webhook or API.", "Send test leads and verify delivery end to end.", "Monitor synchronisation as campaigns change."],
    visual: "dataflow",
    visualCaption: "Advertising to sales data flow",
    layout: "band",
    related: ["meta-ads", "reporting-analytics"],
    seoTitle: "CRM Integrations: Webhooks, APIs and Lead Delivery",
    seoDescription: "Webhook setup, API integration, lead synchronisation and lead delivery verification between your ad platforms, forms and CRM.",
  },
  {
    slug: "social-media-audit",
    name: "Social Media Audit",
    short: "LinkedIn, Instagram, YouTube and Facebook",
    headline: "See your brand the way a prospect does.",
    intro: "Prospects check your profiles before they enquire. We audit each platform for what they find there and how your content performs.",
    problems: ["Profiles look inactive or inconsistent.", "Posting continues without knowing what works.", "Each platform is run the same way, whatever its audience."],
    platformsLabel: "Platforms",
    platforms: ["LinkedIn", "Instagram", "YouTube", "Facebook"],
    logos: ["linkedin", "instagram", "youtube", "facebook"],
    deliverables: ["Social media profile audit", "Content performance audit", "Content recommendations", "Platform-specific assessment"],
    approach: ["Review each profile as a first-time visitor would.", "Analyse which content earned attention and which did not.", "Assess each platform against its own audience.", "Recommend what to change and what to keep."],
    visual: "social",
    visualCaption: "Social media ecosystem",
    layout: "split",
    related: ["ad-creative-strategy", "meta-ads"],
    seoTitle: "Social Media Audit for LinkedIn, Instagram, YouTube & Facebook",
    seoDescription: "Social media profile audit, content performance audit, platform-specific assessment and content recommendations.",
  },
  {
    slug: "ad-creative-strategy",
    name: "Ad Creative Strategy & Copywriting",
    short: "Content pillars, calendars and creative angles",
    headline: "Give every ad a reason to be noticed.",
    intro: "We study your competitors' funnels and your audience, then set the content pillars, calendars and creative angles your team produces from.",
    problems: ["Every ad says roughly the same thing.", "Content is planned week to week.", "Competitors' messages are guessed at rather than studied."],
    platformsLabel: "Focus areas",
    platforms: ["Content planning", "Content pillars", "Revised content calendars", "Competitor funnel analysis", "Benchmark reports", "Creative and copywriting angles"],
    logos: [],
    deliverables: ["Content pillars", "Revised content calendars", "Competitor funnel analysis", "Benchmark report", "Creative and copywriting angles"],
    approach: ["Map competitor funnels, offers and messages.", "Benchmark your content against them.", "Set pillars and a revised calendar.", "Write the angles and hooks your ads will test."],
    visual: "board",
    visualCaption: "Creative strategy board",
    layout: "band",
    related: ["social-media-audit", "meta-ads"],
    seoTitle: "Ad Creative Strategy & Copywriting Angles",
    seoDescription: "Content pillars, revised content calendars, competitor funnel analysis, benchmark reports and creative and copywriting angles for your ads.",
  },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);

/** Signature 02: five stages, with the eight parts of the system they hold. */
export const ecosystem = [
  { name: "Strategy", body: "Business understanding, audience research and marketing objectives.", parts: ["Business strategy"], service: "marketing-audit" },
  { name: "Acquisition", body: "Google Ads, Meta Ads and the creative strategy behind them.", parts: ["Google Ads", "Meta Ads"], service: "google-ads" },
  { name: "Measurement", body: "GA4, Google Tag Manager, Microsoft Clarity and conversion tracking.", parts: ["Analytics", "Conversion tracking"], service: "tracking-analytics" },
  { name: "Intelligence", body: "Looker Studio reporting and CRM integrations.", parts: ["CRM", "Reporting"], service: "reporting-analytics" },
  { name: "Optimisation", body: "Performance analysis, funnel improvements and growth decisions.", parts: ["Optimisation", "Funnel improvements"], service: "marketing-audit" },
];

/** Signature 01: the funnel stages and what feeds each one. */
export const funnel = [
  { name: "Strategy", body: "Decide who to reach, what a good customer looks like and what it is worth.", leak: "Budget aimed at the wrong audience.", parts: ["Objectives", "Audience", "Media plan"], logos: [] as string[] },
  { name: "Acquisition", body: "Bring the right people in through search and social.", leak: "Clicks from people who were never going to buy.", parts: ["Google Ads", "Meta Ads", "Creative"], logos: ["google-ads", "meta"] },
  { name: "Measurement", body: "Record every meaningful action, once and correctly.", leak: "Conversions that happen but are never recorded.", parts: ["GA4", "GTM", "Clarity"], logos: ["google-analytics-4", "google-tag-manager"] },
  { name: "Lead management", body: "Deliver every lead to sales with its source attached.", leak: "Leads that never reach a salesperson.", parts: ["Webhooks", "API", "CRM"], logos: [] },
  { name: "Optimisation", body: "Move budget towards what produces customers.", leak: "Decisions made on incomplete data.", parts: ["Reporting", "Analysis", "Decisions"], logos: ["looker-studio"] },
];

export const stages = [
  { name: "Discover", body: "Understand the business, its buyers and what growth means for it." },
  { name: "Diagnose", body: "Audit campaigns, tracking, funnel and CRM to find the bottlenecks." },
  { name: "Strategise", body: "Set channels, budgets, creative direction and what to measure." },
  { name: "Execute", body: "Launch and manage campaigns with tracking verified first." },
  { name: "Measure & Improve", body: "Report, learn and move budget towards what works." },
];

export const comparison = {
  disconnected: ["Advertising generates traffic.", "Tracking is incomplete.", "Leads enter disconnected systems.", "Reporting lacks clarity.", "Bottlenecks remain unidentified."],
  connected: ["Campaigns have defined objectives.", "Conversion events are measured.", "Leads flow into the CRM.", "Performance is visible.", "Decisions are data-informed."],
};

export const pillars = [
  { name: "Strategy", body: "Understand the business, audience and growth objectives." },
  { name: "Performance", body: "Build and optimise customer acquisition systems." },
  { name: "Intelligence", body: "Connect tracking, reporting and lead management to improve decisions." },
];

/** Signature 05. Only facts visible in the supplied screenshots. Fill nulls in once confirmed. */
export const work = {
  industry: "EdTech: professional training for engineers",
  challenge: null as string | null,
  objective: "Generate form leads for courses, workshops and summits.",
  approach: "Meta lead-form campaigns set up per event and cohort, alongside Google Search campaigns by course using Maximize conversions bidding.",
  services: ["google-ads", "meta-ads"],
  shots: [
    {
      src: "/work/meta-ads-manager.webp",
      width: 1666,
      height: 507,
      alt: "Meta Ads Manager table of lead-form campaigns with results, cost per lead, budget and amount spent. Campaign names are hidden.",
      source: "Meta Ads Manager",
      facts: ["22 campaigns", "6,420 form leads", "₹50.23 average cost per lead", "₹322,499.90 total spent"],
      note: "Figures as shown in Meta Ads Manager. Date range is not visible in the screenshot. Campaign names hidden.",
    },
    {
      src: "/work/google-ads.webp",
      width: 1657,
      height: 637,
      alt: "Google Ads campaign table showing clicks, impressions, click-through rate, cost, conversions and conversion rate for Search campaigns. Campaign names are hidden.",
      source: "Google Ads",
      facts: ["Search campaigns", "Maximize conversions bidding", "Conversion rates from 3.70% to 15.84% on campaigns with spend"],
      note: "Figures as shown in Google Ads. Campaign names hidden.",
    },
    {
      src: "/work/ga4-snapshot.webp",
      width: 1533,
      height: 802,
      alt: "Google Analytics 4 reports snapshot with active users over 28 days, users by channel and users by country.",
      source: "Google Analytics 4",
      facts: ["5.7k active users", "5.3k new users", "Last 28 days"],
      note: "Figures as shown in GA4 for the same business.",
    },
  ],
};

export const faqs = [
  { q: "What kind of businesses does Arkons work with?", a: "B2B companies, EdTech, startups and SMEs, real estate, healthcare, SaaS and technology companies, and established enterprises. We are most useful when you already spend on acquisition and want to know what it produces." },
  { q: "Do you manage both Google Ads and Meta Ads?", a: "Yes. Google Search, Performance Max and Video on Google; lead, sales, awareness and retargeting campaigns on Facebook and Instagram. You can start with one platform." },
  { q: "Can you audit what we already have?", a: "Yes. The Complete Marketing Audit covers your ad platforms, pixels, tags, events and campaign performance, and ends with a report and prioritised recommendations." },
  { q: "Can you connect our ads to our CRM?", a: "Usually, through native webhooks or the CRM's API. It depends on the access your CRM allows, which we confirm before starting." },
  { q: "How is pricing decided?", a: "By scope, channels and advertising spend. We send a proposal after the consultation. Advertising spend is paid to the platforms and is separate from our fee." },
  { q: "Do you guarantee leads or sales?", a: "No. Results depend on your business, offer, budget, market and execution. We commit to clear strategy, reliable measurement and transparent reporting." },
];
