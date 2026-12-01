/** Consentimiento sólo en memoria: no consultar almacenamiento antes de aceptar. */
export const CONSENT_KEY = "pomelo-privacy-v1";
export const CONSENT_EVENT = "pomelo-privacy-change";
export const PREFERENCES_EVENT = "pomelo-privacy-open";
export type Consent = "unset" | "accepted" | "rejected";
let memoryConsent: Consent = "unset";

export function getConsent(): Consent {
  if (typeof window === "undefined") return "unset";
  return memoryConsent;
}

export function subscribeConsent(callback: () => void) {
  function onStorage(event: StorageEvent) {
    if (getConsent() === "accepted" && (event.key === CONSENT_KEY || event.key === null)) {
      // También retira scripts ya cargados si se revoca desde otra pestaña.
      window.location.reload();
    }
  }
  window.addEventListener(CONSENT_EVENT, callback);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CONSENT_EVENT, callback);
    window.removeEventListener("storage", onStorage);
  };
}

export function getServerConsent(): Consent { return "unset"; }

export function saveConsent(analytics: boolean) {
  const previouslyAccepted = getConsent() === "accepted";
  // Corte inmediato de Google mientras se retiran los scripts al revocar.
  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  if (gaId) (window as unknown as Record<string, unknown>)[`ga-disable-${gaId}`] = !analytics;
  memoryConsent = analytics ? "accepted" : "rejected";
  // No persistir aceptación ni rechazo: una recarga empieza sin autorización.
  window.dispatchEvent(new Event(CONSENT_EVENT));

  if (!analytics && previouslyAccepted) {
    // Limpieza permitida sólo tras una aceptación previa en esta visita.
    try {
      localStorage.removeItem("theme");
      localStorage.removeItem("pomelo-theme");
      localStorage.removeItem(CONSENT_KEY);
    } catch { /* El navegador puede impedir eliminar preferencias antiguas. */ }
    // Un script descargado no desaparece al desmontar React: recargar lo retira.
    // Elimina cookies de GA accesibles a este origen, incluido el dominio padre.
    for (const cookie of document.cookie.split(";")) {
      const name = cookie.trim().split("=")[0];
      if (!/^(_ga($|_)|_gid$|_gat($|_))/.test(name)) continue;
      document.cookie = `${name}=; Max-Age=0; path=/`;
      const parts = location.hostname.split(".");
      for (let i = 0; i < parts.length - 1; i += 1) {
        document.cookie = `${name}=; Max-Age=0; path=/; domain=${parts.slice(i).join(".")}`;
      }
    }
    window.location.reload();
  }
}
