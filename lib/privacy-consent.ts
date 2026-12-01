import { CONSENT_OPTIONS_SIGNATURE, CONSENT_SETTINGS } from "@/data/privacy-options";

/** Única excepción previa: recordar la decisión, nunca datos de contacto. */
export const CONSENT_KEY = "pomelo-privacy";
export const CONSENT_EVENT = "pomelo-privacy-change";
export const PREFERENCES_EVENT = "pomelo-privacy-open";
export type Consent = "pending" | "unset" | "accepted" | "rejected";
type ConsentRecord = {
  version: number;
  options: string;
  analytics: boolean;
  decidedAt: number;
  expiresAt: number;
};
const VALIDITY_MS = CONSENT_SETTINGS.validityDays * 24 * 60 * 60 * 1000;
let memoryRecord: ConsentRecord | null = null;
let memoryOnly = false;
let reloadPending = false;

function getRecord(): ConsentRecord | null {
  let record: ConsentRecord | null = memoryRecord;
  if (!memoryOnly) {
    let raw: string | null;
    try { raw = localStorage.getItem(CONSENT_KEY); }
    catch { raw = null; memoryOnly = true; }
    if (!memoryOnly) {
      // Un registro corrupto debe pedir autorización, nunca recuperar un sí anterior.
      try { record = raw ? JSON.parse(raw) : null; }
      catch { return null; }
    }
  }
  const now = Date.now();
  if (!record || record.version !== CONSENT_SETTINGS.version ||
      record.options !== CONSENT_OPTIONS_SIGNATURE || typeof record.analytics !== "boolean" ||
      !Number.isFinite(record.decidedAt) || !Number.isFinite(record.expiresAt) ||
      record.decidedAt > now || record.expiresAt <= now ||
      record.expiresAt !== record.decidedAt + VALIDITY_MS) return null;
  return record;
}

export function getConsent(): Consent {
  if (typeof window === "undefined") return "unset";
  const record = getRecord();
  return record ? (record.analytics ? "accepted" : "rejected") : "unset";
}

export function subscribeConsent(callback: () => void) {
  let previous = getConsent();
  let expiryTimer: ReturnType<typeof setTimeout> | undefined;

  function scheduleExpiry() {
    clearTimeout(expiryTimer);
    const record = getRecord();
    if (!record) return;
    // Los temporizadores del navegador no admiten 180 días de una sola vez.
    expiryTimer = setTimeout(refresh, Math.min(record.expiresAt - Date.now(), 2_147_483_647));
  }
  function refresh() {
    const next = getConsent();
    const mustStop = previous === "accepted" && next !== "accepted";
    previous = next;
    callback();
    scheduleExpiry();
    if (mustStop) stopAnalytics();
  }
  function onStorage(event: StorageEvent) {
    if (event.key === CONSENT_KEY || event.key === null) refresh();
  }
  window.addEventListener(CONSENT_EVENT, refresh);
  window.addEventListener("storage", onStorage);
  window.addEventListener("focus", refresh);
  window.addEventListener("pageshow", refresh);
  document.addEventListener("visibilitychange", refresh);
  scheduleExpiry();
  return () => {
    clearTimeout(expiryTimer);
    window.removeEventListener(CONSENT_EVENT, refresh);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("focus", refresh);
    window.removeEventListener("pageshow", refresh);
    document.removeEventListener("visibilitychange", refresh);
  };
}

// Evita mostrar el banner fugazmente mientras se recupera la decisión al hidratar.
export function getServerConsent(): Consent { return "pending"; }

export function saveConsent(analytics: boolean) {
  const previouslyAccepted = getConsent() === "accepted";
  // Corte inmediato de Google mientras se retiran los scripts al revocar.
  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  if (gaId) (window as unknown as Record<string, unknown>)[`ga-disable-${gaId}`] = !analytics;
  const decidedAt = Date.now();
  memoryRecord = {
    version: CONSENT_SETTINGS.version,
    options: CONSENT_OPTIONS_SIGNATURE,
    analytics,
    decidedAt,
    expiresAt: decidedAt + VALIDITY_MS,
  };
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(memoryRecord));
    memoryOnly = false;
  }
  catch {
    memoryOnly = true;
    // Evita recuperar una decisión anterior si no se pudo reemplazarla.
    try { localStorage.removeItem(CONSENT_KEY); } catch { /* Sólo memoria. */ }
  }
  window.dispatchEvent(new Event(CONSENT_EVENT));

  if (!analytics && previouslyAccepted) stopAnalytics();
}

/** Revocación, vencimiento o cambio en otra pestaña: corta eventos y scripts. */
function stopAnalytics() {
    if (reloadPending) return;
    reloadPending = true;
    const gaId = CONSENT_SETTINGS.googleAnalyticsId;
    if (gaId) (window as unknown as Record<string, unknown>)[`ga-disable-${gaId}`] = true;
    try {
      localStorage.removeItem("theme");
      localStorage.removeItem("pomelo-theme");
      // No borrar CONSENT_KEY: debe recordar también el rechazo tras recargar.
      localStorage.removeItem("pomelo-privacy-v1");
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
