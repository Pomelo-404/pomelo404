/**
 * OPCIONES DEL CONSENTIMIENTO · independientes de los datos legales del responsable.
 * Cambia version si cambian las finalidades o categorías de datos.
 * Cambiar herramientas o el ID de GA4 invalida automáticamente la decisión anterior.
 */
const configuredGaId = process.env.NEXT_PUBLIC_GA_ID ?? "";
export const CONSENT_SETTINGS = {
  version: 2,
  validityDays: 180,
  vercelAnalytics: true,
  speedInsights: true,
  googleAnalyticsId: /^G-[A-Z0-9]+$/.test(configuredGaId) ? configuredGaId : "",
} as const;

export const CONSENT_OPTIONS_SIGNATURE = JSON.stringify(CONSENT_SETTINGS);
