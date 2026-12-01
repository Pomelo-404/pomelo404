import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import vm from "node:vm";
import { test } from "node:test";

const require = createRequire(import.meta.url);
const ts = require("typescript");

// Ejecuta los módulos puros TS sin añadir dependencias de pruebas al proyecto.
function loadModule(path, imports = {}, globals = {}) {
  const source = readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  const module = { exports: {} };
  vm.runInNewContext(outputText, {
    module, exports: module.exports,
    require: (name) => {
      if (!(name in imports)) throw new Error(`Import no simulado: ${name}`);
      return imports[name];
    },
    ...globals,
  });
  return module.exports;
}

const pricing = loadModule("data/pricing.ts");
const quote = loadModule("lib/quotation.ts", { "@/data/pricing": pricing });
const base = { projectName: "", websiteUrl: "", projectType: "landing", pages: 1, timeline: "normal", selectedAddOns: [] };

test("landing inicial: $6,500 + $1,040 = $7,540; rango con impuestos", () => {
  const estimate = quote.calculateEstimate(base);
  assert.equal(estimate, 6500);
  assert.equal(quote.calculateQuoteTotals(estimate).tax, 1040);
  assert.equal(quote.calculateQuoteTotals(estimate).total, 7540);
  const range = quote.calculateTotalRange(estimate);
  assert.equal(range.min, 6786);
  assert.equal(range.max, 8294);
});

test("WhatsApp usa el mismo total y el aviso; el sitio actual sólo va en rediseño", () => {
  const input = { ...base, projectType: "redesign", projectName: "Café & diseño", websiteUrl: "https://ejemplo.com" };
  const subtotal = quote.calculateEstimate(input);
  const text = new URL(quote.createWhatsAppUrl(input, subtotal)).searchParams.get("text");
  assert.ok(text.includes("Sitio actual: https://ejemplo.com"));
  assert.ok(text.includes(`Total estimado con IVA: ${quote.formatMoney(quote.calculateQuoteTotals(subtotal).total)} MXN`));
  assert.ok(text.includes("https://www.pomelo404.com/aviso-de-privacidad"));
  const landingText = new URL(quote.createWhatsAppUrl({ ...base, websiteUrl: input.websiteUrl }, 6500)).searchParams.get("text");
  assert.ok(!landingText.includes("Sitio actual:"));
});

test("todos los tipos y extras producen totales e IVA consistentes", () => {
  for (const project of pricing.PROJECT_TYPES) {
    for (const pages of [1, 5, 20]) {
      for (const selectedAddOns of [[], pricing.ADD_ONS.map((item) => item.id)]) {
        const subtotal = quote.calculateEstimate({ ...base, projectType: project.id, pages, selectedAddOns });
        const result = quote.calculateQuoteTotals(subtotal);
        assert.ok(subtotal > 0);
        assert.equal(result.total, Math.round(subtotal * 116) / 100);
        if (project.id === "landing" && (pages > 1 || selectedAddOns.length)) assert.ok(subtotal >= 8000);
      }
    }
  }
});

function consentEnvironment(blocked = false) {
  const store = new Map();
  const storageCalls = [];
  let reloads = 0;
  const location = { hostname: "www.pomelo404.com", reload() { reloads += 1; } };
  const window = new EventTarget();
  window.location = location;
  const localStorage = {
    getItem(key) { storageCalls.push(["get", key]); if (blocked) throw new Error("blocked"); return store.get(key) ?? null; },
    setItem(key, value) { storageCalls.push(["set", key]); if (blocked) throw new Error("blocked"); store.set(key, value); },
    removeItem(key) { storageCalls.push(["remove", key]); store.delete(key); },
  };
  const consent = loadModule("lib/privacy-consent.ts", {}, {
    window, location, localStorage, Event,
    document: { cookie: "_ga=sample; _ga_TEST=sample" },
    process: { env: { NEXT_PUBLIC_GA_ID: "G-TEST" } },
  });
  const preferences = loadModule("lib/preference-storage.ts", { "@/lib/privacy-consent": consent }, { localStorage });
  return { consent, preferences, store, storageCalls, window, reloads: () => reloads };
}

test("inicio y rechazo: cero accesos al almacenamiento local", () => {
  const { consent, preferences, store, storageCalls } = consentEnvironment();
  // Ni siquiera una aceptación de una versión anterior se lee antes de aceptar.
  store.set(consent.CONSENT_KEY, JSON.stringify({ version: 1, analytics: true }));
  store.set("theme", "dark");
  assert.equal(consent.getConsent(), "unset");
  preferences.readThemePreference();
  preferences.saveThemePreference("light");
  preferences.removeThemePreference();
  consent.saveConsent(false);
  assert.equal(consent.getConsent(), "rejected");
  preferences.readThemePreference();
  preferences.saveThemePreference("dark");
  preferences.removeThemePreference();
  assert.equal(storageCalls.length, 0);
  assert.equal(store.get("theme"), "dark");
});

test("tema persistente sólo tras aceptar; decisión de privacidad nunca se guarda", () => {
  const { consent, preferences, store, storageCalls } = consentEnvironment();
  consent.saveConsent(true);
  assert.equal(storageCalls.length, 0);
  preferences.saveThemePreference("dark");
  assert.equal(preferences.readThemePreference(), "dark");
  assert.equal(store.has(consent.CONSENT_KEY), false);
  assert.deepEqual(storageCalls, [["set", "theme"], ["get", "theme"]]);
});

test("aceptar y revocar bloquea Google inmediatamente y retira scripts recargando", () => {
  const env = consentEnvironment();
  env.consent.saveConsent(true);
  assert.equal(env.consent.getConsent(), "accepted");
  assert.equal(env.window["ga-disable-G-TEST"], false);
  env.consent.saveConsent(false);
  assert.equal(env.window["ga-disable-G-TEST"], true);
  assert.equal(env.consent.getConsent(), "rejected");
  assert.equal(env.reloads(), 1);
  const afterCleanup = env.storageCalls.length;
  env.preferences.readThemePreference();
  env.preferences.saveThemePreference("light");
  env.preferences.removeThemePreference();
  assert.equal(env.storageCalls.length, afterCleanup);
});

test("almacenamiento bloqueado: rechazar funciona en memoria sin romper la visita", () => {
  const { consent } = consentEnvironment(true);
  consent.saveConsent(false);
  assert.equal(consent.getConsent(), "rejected");
});

test("sin consentimiento no se encolan eventos personalizados", () => {
  const env = consentEnvironment();
  const calls = [];
  const analytics = loadModule("lib/analytics.ts", {
    "@vercel/analytics": { track: (...args) => calls.push(args) },
    "@/lib/privacy-consent": env.consent,
  });
  analytics.track("Project opened", { project: "Forma Libre" });
  assert.equal(calls.length, 0);
  env.consent.saveConsent(true);
  analytics.track("Project opened", { project: "Forma Libre" });
  assert.equal(calls.length, 1);
  env.consent.saveConsent(false);
  analytics.track("Project opened", { project: "Forma Libre" });
  assert.equal(calls.length, 1);
});
