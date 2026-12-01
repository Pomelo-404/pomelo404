"use client";

import { useEffect } from "react";
import { getConsent, subscribeConsent } from "@/lib/privacy-consent";
import { readThemePreference, removeThemePreference, saveThemePreference } from "@/lib/preference-storage";

/** Mantiene el tema en todas las rutas sin leer almacenamiento antes de aceptar. */
export default function ThemeSync() {
  useEffect(() => {
    const root = document.documentElement;
    const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
    const restoreThemeAfterConsent = () => {
      if (getConsent() !== "accepted") return;
      const manualTheme = root.getAttribute("data-theme");
      if (manualTheme === "light" || manualTheme === "dark") {
        saveThemePreference(manualTheme);
      } else {
        const savedTheme = readThemePreference();
        if (savedTheme) root.setAttribute("data-theme", savedTheme);
      }
    };
    restoreThemeAfterConsent();
    const unsubscribe = subscribeConsent(restoreThemeAfterConsent);
    const followSystemTheme = () => {
      root.removeAttribute("data-theme");
      removeThemePreference();
    };
    systemTheme.addEventListener("change", followSystemTheme);
    return () => {
      systemTheme.removeEventListener("change", followSystemTheme);
      unsubscribe();
    };
  }, []);

  return null;
}
