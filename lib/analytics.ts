import { track as vercelTrack } from "@vercel/analytics";
import { getConsent } from "@/lib/privacy-consent";
import { CONSENT_SETTINGS } from "@/data/privacy-options";
import { trackGoogleProject } from "@/lib/google-analytics";

/** No encola eventos anteriores al consentimiento ni incluye campos del cotizador. */
export function track(name: string, data: { project: string }) {
  if (getConsent() !== "accepted") return;
  if (CONSENT_SETTINGS.vercelAnalytics) vercelTrack(name, data);
  // Sólo se exporta el ID público del proyecto, nunca un campo escrito por visitantes.
  const projectId = data.project === "Forma Libre" ? "forma-libre"
    : data.project === "Vision Planet" ? "vision-planet" : null;
  if (!projectId) return;
  if (name === "Project opened") trackGoogleProject("open", projectId);
  if (name === "Project closed") trackGoogleProject("close", projectId);
  if (name === "Project external visit") trackGoogleProject("visit", projectId);
}
