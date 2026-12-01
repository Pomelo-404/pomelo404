"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { CONSENT_SETTINGS } from "@/data/privacy-options";
import { trackGooglePageView } from "@/lib/google-analytics";

/** Sólo se monta después de aceptar: navegación App Router, una visita por ruta. */
export default function GoogleAnalytics() {
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || lastPath.current === pathname) return;
    trackGooglePageView(pathname);
    lastPath.current = pathname;
  }, [pathname]);

  if (!CONSENT_SETTINGS.googleAnalyticsId) return null;
  return <Script id="pomelo-ga-library" src={`https://www.googletagmanager.com/gtag/js?id=${CONSENT_SETTINGS.googleAnalyticsId}`} strategy="afterInteractive" />;
}
