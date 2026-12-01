import { track as vercelTrack } from "@vercel/analytics";
import { getConsent } from "@/lib/privacy-consent";
import { CONSENT_SETTINGS } from "@/data/privacy-options";
import { trackGoogleProject } from "@/lib/google-analytics";

/** No encola eventos anteriores al consentimiento ni incluye campos del cotizador. */
export function track(name: string, data: { project: string }) {
  if (getConsent() !== "accepted") return;
  if (CONSENT_SETTINGS.vercelAnalytics) vercelTrack(name, data);
  // Sólo se exporta el ID público del proyecto, nunca un campo escrito por visitantes.
  if (data.project !== "Forma Libre") return;
  if (name === "Project opened") trackGoogleProject("open");
  if (name === "Project closed") trackGoogleProject("close");
  if (name === "Project external visit") trackGoogleProject("visit");
}
