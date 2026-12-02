"use client";

import Link from "next/link";
import Script from "next/script";
import { useEffect, useState } from "react";
import { captureAttribution, getConsent, setConsent, track } from "@/lib/client";

const GTM = process.env.NEXT_PUBLIC_GTM_ID;
const GA4 = process.env.NEXT_PUBLIC_GA4_ID;
const PIXEL = process.env.NEXT_PUBLIC_META_PIXEL_ID;

/**
 * Loads nothing until an ID is configured and the visitor accepts.
 * With GTM set, configure GA4 inside GTM; the GA4 tag here is the GTM-free alternative.
 */
export function Analytics() {
  const [consent, set] = useState<"granted" | "denied" | null | undefined>(undefined);

  useEffect(() => {
    captureAttribution();
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a[data-cta]");
      if (a) track("cta_click", { cta_location: a.getAttribute("data-cta"), link_url: a.getAttribute("href") });
    };
    document.addEventListener("click", onClick);
    const sync = () => set(getConsent());
    sync();
    window.addEventListener("arkons:consent", sync);
    return () => {
      window.removeEventListener("arkons:consent", sync);
      document.removeEventListener("click", onClick);
    };
  }, []);

  if (!GTM && !GA4 && !PIXEL) return null;

  return (
    <>
      {consent === "granted" && (
        <>
          <Script id="consent" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('consent','default',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'});`}</Script>
          {GTM && <Script id="gtm" strategy="afterInteractive">{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM}');`}</Script>}
          {!GTM && GA4 && (
            <>
              <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA4}`} strategy="afterInteractive" />
              <Script id="ga4" strategy="afterInteractive">{`gtag('js',new Date());gtag('config','${GA4}');`}</Script>
            </>
          )}
          {PIXEL && <Script id="meta-pixel" strategy="afterInteractive">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${PIXEL}');fbq('track','PageView');`}</Script>}
        </>
      )}
      {consent === null && (
        <div role="region" aria-label="Cookie choices" className="fixed inset-x-4 bottom-4 z-40 max-w-md rounded-2xl border border-line bg-white shadow-[0_16px_40px_-16px_rgb(10_15_28/0.35)] p-5 text-[0.9375rem] sm:left-6 sm:right-auto">
          <p className="text-muted">
            We use analytics and advertising cookies to understand what works. Read our{" "}
            <Link href="/privacy-policy" className="link">Privacy Policy</Link>.
          </p>
          <div className="mt-4 flex gap-3">
            <button type="button" className="btn btn-line btn-sm flex-1" onClick={() => setConsent("denied")}>Decline</button>
            <button type="button" className="btn btn-primary btn-sm flex-1" onClick={() => setConsent("granted")}>Accept</button>
          </div>
        </div>
      )}
    </>
  );
}