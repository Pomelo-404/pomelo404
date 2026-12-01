"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { getConsent, getServerConsent, PREFERENCES_EVENT, saveConsent, subscribeConsent } from "@/lib/privacy-consent";
import { CONSENT_SETTINGS } from "@/data/privacy-options";
import GoogleAnalytics from "@/components/GoogleAnalytics";

// Déjalo vacío si no usas GA4. No se descarga Google hasta aceptar analítica.
const GA_ID = CONSENT_SETTINGS.googleAnalyticsId;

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
        {CONSENT_SETTINGS.vercelAnalytics && <Analytics beforeSend={(event) => getConsent() === "accepted" ? { ...event, url: event.url.split(/[?#]/)[0] } : null} />}
        {CONSENT_SETTINGS.speedInsights && <SpeedInsights beforeSend={(event) => getConsent() === "accepted" ? { ...event, url: event.url.split(/[?#]/)[0] } : null} />}
        {GA_ID && <GoogleAnalytics />}
      </>}
      {(consent === "unset" || preferencesOpen) && (
        <section className="privacy-consent" aria-labelledby="privacy-consent-title" ref={panelRef} tabIndex={-1}>
          <div>
            <h2 id="privacy-consent-title">Tu visita, tus reglas.</h2>
            <p>Guardamos únicamente tu aceptación o rechazo durante {CONSENT_SETTINGS.validityDays} días para no preguntarte en cada visita. La analítica y el tema persistente sólo se activan si aceptas; Google Analytics requiere además estar configurado. Volveremos a preguntar si vence el plazo o cambian las opciones. Puedes cambiar tu decisión en el footer. <Link href="/aviso-de-privacidad">Ver aviso de privacidad</Link>.</p>
          </div>
          <div className="privacy-consent-actions">
            <button type="button" onClick={() => choose(false)}>Rechazar analítica</button>
            <button type="button" onClick={() => choose(true)}>Aceptar analítica</button>
            {(consent === "accepted" || consent === "rejected") && <button type="button" onClick={() => setPreferencesOpen(false)}>Cerrar sin cambios</button>}
          </div>
        </section>
      )}
    </>
  );
}
