import { CONSENT_SETTINGS } from "@/data/privacy-options";
import { getConsent } from "@/lib/privacy-consent";

type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

export type WhatsAppSource = "quote" | "services" | "contact";
const SOURCES = new Set<WhatsAppSource>(["quote", "services", "contact"]);
let initializedId = "";

function canMeasure() {
  return typeof window !== "undefined" &&
    Boolean(CONSENT_SETTINGS.googleAnalyticsId) && getConsent() === "accepted";
}

/** Sólo rutas públicas conocidas: nunca query, hash, entradas o mensajes de WhatsApp. */
export function safePagePath(path: string) {
  const clean = path.split(/[?#]/)[0];
  return clean === "/" || clean === "/aviso-de-privacidad" ? clean : "/other";
}

function pageLocation(path: string) {
  return `${window.location.origin}${safePagePath(path)}`;
}

function safeReferrer() {
  try {
    const url = new URL(document.referrer);
    return /^https?:$/.test(url.protocol) ? url.origin : "";
  } catch { return ""; }
}

/** Inicializa una única etiqueta. No descarga scripts ni crea cookies por sí sola. */
export function initializeGoogleAnalytics() {
  if (!canMeasure()) return false;
  const id = CONSENT_SETTINGS.googleAnalyticsId;
  if (initializedId === id) return true;
  window.dataLayer ??= [];
  window.gtag ??= function () { window.dataLayer?.push(arguments); };
  window.gtag("consent", "default", {
    analytics_storage: "granted", ad_storage: "denied",
    ad_user_data: "denied", ad_personalization: "denied",
  });
  window.gtag("js", new Date());
  window.gtag("config", id, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_location: pageLocation(window.location.pathname),
    page_referrer: safeReferrer(),
    cookie_expires: CONSENT_SETTINGS.validityDays * 24 * 60 * 60,
    cookie_update: false,
  });
  initializedId = id;
  return true;
}

export function trackGooglePageView(path: string) {
  if (!initializeGoogleAnalytics()) return;
  const page = {
    page_location: pageLocation(path),
    page_title: safePagePath(path) === "/aviso-de-privacidad" ? "Aviso de privacidad | pomelo404" : "pomelo404",
    page_referrer: safeReferrer(),
  };
  // Actualiza contexto de los eventos posteriores sin generar una visita duplicada.
  window.gtag?.("set", page);
  window.gtag?.("event", "page_view", { ...page, send_to: CONSENT_SETTINGS.googleAnalyticsId });
}

export function trackWhatsAppClick(source: WhatsAppSource) {
  if (!SOURCES.has(source) || !initializeGoogleAnalytics()) return;
  window.gtag?.("event", "whatsapp_click", {
    source, send_to: CONSENT_SETTINGS.googleAnalyticsId,
    page_location: pageLocation(window.location.pathname),
  });
}

export function trackGoogleProject(action: "open" | "close" | "visit", projectId: "forma-libre" | "vision-planet" = "forma-libre") {
  if (!["forma-libre", "vision-planet"].includes(projectId)) return;
  if (!["open", "close", "visit"].includes(action) || !initializeGoogleAnalytics()) return;
  window.gtag?.("event", `project_${action}`, {
    project_id: projectId, send_to: CONSENT_SETTINGS.googleAnalyticsId,
    page_location: pageLocation(window.location.pathname),
  });
}
