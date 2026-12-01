import { getConsent } from "@/lib/privacy-consent";

/** Toda lectura/escritura de preferencias requiere aceptación en esta visita. */
export function readThemePreference(): "light" | "dark" | null {
  if (getConsent() !== "accepted") return null;
  try {
    const value = localStorage.getItem("theme");
    return value === "light" || value === "dark" ? value : null;
  } catch { return null; }
}

export function saveThemePreference(theme: "light" | "dark") {
  if (getConsent() !== "accepted") return;
  try { localStorage.setItem("theme", theme); } catch { /* Tema sólo en memoria. */ }
}

export function removeThemePreference() {
  if (getConsent() !== "accepted") return;
  try { localStorage.removeItem("theme"); } catch { /* Tema sólo en memoria. */ }
}
