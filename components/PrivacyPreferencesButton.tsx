"use client";

import { PREFERENCES_EVENT } from "@/lib/privacy-consent";

export default function PrivacyPreferencesButton() {
  return (
    <button className="privacy-preferences-button" type="button" onClick={() => {
      window.dispatchEvent(new Event(PREFERENCES_EVENT));
    }}>
      Preferencias de privacidad
    </button>
  );
}
