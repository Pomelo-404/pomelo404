"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Script from "next/script";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { getConsent, getServerConsent, PREFERENCES_EVENT, saveConsent, subscribeConsent } from "@/lib/privacy-consent";

// Déjalo vacío si no usas GA4. No se descarga Google hasta aceptar analítica.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "";
const VALID_GA_ID = /^G-[A-Z0-9]+$/.test(GA_ID);

/** Consentimiento básico: sin peticiones de analítica antes de una aceptación. */
export default function PrivacyConsent() {
  const consent = useSyncExternalStore(subscribeConsent, getConsent, getServerConsent);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const open = () => {
      setPreferencesOpen(true);
      requestAnimationFrame(() => panelRef.current?.focus());
    };
    window.addEventListener(PREFERENCES_EVENT, open);
    return () => window.removeEventListener(PREFERENCES_EVENT, open);
  }, []);

  function choose(analytics: boolean) {
    saveConsent(analytics);
    setPreferencesOpen(false);
  }

  const allowed = consent === "accepted";
  return (
    <>
      {allowed && <>
        <Analytics beforeSend={(event) => getConsent() === "accepted" ? { ...event, url: event.url.split(/[?#]/)[0] } : null} />
        <SpeedInsights beforeSend={(event) => getConsent() === "accepted" ? { ...event, url: event.url.split(/[?#]/)[0] } : null} />
        {VALID_GA_ID && <>
          <Script id="pomelo-ga-init" strategy="afterInteractive">{`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('consent', 'default', {analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
            gtag('js', new Date());
            gtag('config', '${GA_ID}', {allow_google_signals:false,allow_ad_personalization_signals:false,page_location:window.location.origin+window.location.pathname,page_referrer:document.referrer ? new URL(document.referrer).origin : ''});
          `}</Script>
          <Script id="pomelo-ga-library" src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
        </>}
      </>}
      {(consent === "unset" || preferencesOpen) && (
        <section className="privacy-consent" aria-labelledby="privacy-consent-title" ref={panelRef} tabIndex={-1}>
          <div>
            <h2 id="privacy-consent-title">Tu visita, tus reglas.</h2>
            <p>Antes de aceptar no leemos ni guardamos preferencias en el almacenamiento local. Si aceptas, podemos guardar tu tema y activar estadísticas de uso y rendimiento; Google Analytics sólo se carga si está configurado. Tu decisión se mantiene en memoria durante esta visita: al recargar volveremos a preguntarte. Puedes cambiarla en el footer. <Link href="/aviso-de-privacidad">Ver aviso de privacidad</Link>.</p>
          </div>
          <div className="privacy-consent-actions">
            <button type="button" onClick={() => choose(false)}>Rechazar analítica</button>
            <button type="button" onClick={() => choose(true)}>Aceptar analítica</button>
            {consent !== "unset" && <button type="button" onClick={() => setPreferencesOpen(false)}>Cerrar sin cambios</button>}
          </div>
        </section>
      )}
    </>
  );
}
