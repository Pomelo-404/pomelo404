import { track as vercelTrack } from "@vercel/analytics";
import { getConsent } from "@/lib/privacy-consent";

/** No encola eventos anteriores al consentimiento ni incluye campos del cotizador. */
export function track(name: string, data: { project: string }) {
  if (getConsent() === "accepted") vercelTrack(name, data);
}
