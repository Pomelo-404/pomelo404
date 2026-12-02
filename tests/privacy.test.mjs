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
const privacyOptions = loadModule("data/privacy-options.ts", {}, { process: { env: { NEXT_PUBLIC_GA_ID: "G-TEST" } } });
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

function consentEnvironment(blocked = false, options = {}) {
  const store = options.store ?? new Map();
  const storageCalls = [];
  const timers = new Map();
  let now = 1_800_000_000_000;
  let nextTimer = 0;
  class FakeDate extends Date { static now() { return now; } }
  let reloads = 0;
  const location = { hostname: "www.pomelo404.com", reload() { reloads += 1; } };
  const window = new EventTarget();
  window.location = location;
  const localStorage = {
    getItem(key) { storageCalls.push(["get", key]); if (blocked) throw new Error("blocked"); return store.get(key) ?? null; },
    setItem(key, value) { storageCalls.push(["set", key]); if (blocked) throw new Error("blocked"); store.set(key, value); },
    removeItem(key) { storageCalls.push(["remove", key]); store.delete(key); },
  };
  const document = new EventTarget();
  document.cookie = "_ga=sample; _ga_TEST=sample";
  const consent = loadModule("lib/privacy-consent.ts", { "@/data/privacy-options": options.config ?? privacyOptions }, {
    window, location, localStorage, Event,
    document, Date: FakeDate,
    setTimeout(callback, delay) { timers.set(++nextTimer, { callback, at: now + delay }); return nextTimer; },
    clearTimeout(id) { timers.delete(id); },
    process: { env: { NEXT_PUBLIC_GA_ID: "G-TEST" } },
  });
  const preferences = loadModule("lib/preference-storage.ts", { "@/lib/privacy-consent": consent }, { localStorage });
  return {
    consent, preferences, store, storageCalls, window, reloads: () => reloads,
    advance(ms) {
      now += ms;
      for (const [id, timer] of Array.from(timers)) {
        if (timer.at <= now) { timers.delete(id); timer.callback(); }
      }
    },
  };
}

test("inicio y rechazo: sólo acceden al registro necesario, nunca al tema", () => {
  const { consent, preferences, store, storageCalls } = consentEnvironment();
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
  assert.ok(storageCalls.every(([, key]) => key === consent.CONSENT_KEY));
  assert.equal(JSON.parse(store.get(consent.CONSENT_KEY)).analytics, false);
  assert.equal(store.get("theme"), "dark");
});

test("tema persistente sólo con aceptación vigente", () => {
  const { consent, preferences, store, storageCalls } = consentEnvironment();
  consent.saveConsent(true);
  preferences.saveThemePreference("dark");
  assert.equal(preferences.readThemePreference(), "dark");
  assert.equal(store.has(consent.CONSENT_KEY), true);
  assert.deepEqual(storageCalls.filter(([, key]) => key === "theme"), [["set", "theme"], ["get", "theme"]]);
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
  const afterCleanup = env.storageCalls.filter(([, key]) => key !== env.consent.CONSENT_KEY).length;
  env.preferences.readThemePreference();
  env.preferences.saveThemePreference("light");
  env.preferences.removeThemePreference();
  assert.equal(env.storageCalls.filter(([, key]) => key !== env.consent.CONSENT_KEY).length, afterCleanup);
  const reload = consentEnvironment(false, { store: env.store });
  assert.equal(reload.consent.getConsent(), "rejected");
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
    "@/data/privacy-options": privacyOptions,
    "@/lib/google-analytics": { trackGoogleProject() {} },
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

test("aceptación y rechazo sobreviven a recargar sin renovar el plazo", () => {
  for (const accepted of [false, true]) {
    const first = consentEnvironment();
    first.consent.saveConsent(accepted);
    const saved = first.store.get(first.consent.CONSENT_KEY);
    const second = consentEnvironment(false, { store: first.store });
    assert.equal(second.consent.getConsent(), accepted ? "accepted" : "rejected");
    second.advance(10 * 24 * 60 * 60 * 1000);
    assert.equal(second.consent.getConsent(), accepted ? "accepted" : "rejected");
    assert.equal(second.store.get(second.consent.CONSENT_KEY), saved);
  }
});

test("vencimiento exacto a 180 días vuelve a preguntar en ambos casos", () => {
  const validity = privacyOptions.CONSENT_SETTINGS.validityDays * 24 * 60 * 60 * 1000;
  for (const accepted of [false, true]) {
    const env = consentEnvironment();
    env.consent.saveConsent(accepted);
    env.advance(validity - 1);
    assert.notEqual(env.consent.getConsent(), "unset");
    env.advance(1);
    assert.equal(env.consent.getConsent(), "unset");
  }
});

test("versión, herramientas o ID de GA distintos invalidan la decisión", () => {
  for (const accepted of [false, true]) {
    const env = consentEnvironment();
    env.consent.saveConsent(accepted);
    for (const signature of ["nueva-version", "nuevo-id-google", "nueva-herramienta"]) {
      const updated = consentEnvironment(false, { store: env.store, config: { ...privacyOptions, CONSENT_OPTIONS_SIGNATURE: signature } });
      assert.equal(updated.consent.getConsent(), "unset");
    }
  }
});

test("datos corruptos, incompletos o fechas futuras no autorizan analítica", () => {
  const env = consentEnvironment();
  for (const invalid of ["{", "null", "{}", '{"analytics":true}']) {
    env.store.set(env.consent.CONSENT_KEY, invalid);
    assert.equal(env.consent.getConsent(), "unset");
  }
  env.consent.saveConsent(true);
  const record = JSON.parse(env.store.get(env.consent.CONSENT_KEY));
  env.store.set(env.consent.CONSENT_KEY, "{corrupto");
  assert.equal(env.consent.getConsent(), "unset");
  record.decidedAt += 1000;
  record.expiresAt += 1000;
  env.store.set(env.consent.CONSENT_KEY, JSON.stringify(record));
  assert.equal(env.consent.getConsent(), "unset");
});

test("con la página abierta, el vencimiento notifica y retira analítica", () => {
  const env = consentEnvironment();
  env.consent.saveConsent(true);
  let updates = 0;
  const unsubscribe = env.consent.subscribeConsent(() => { updates += 1; });
  env.advance(privacyOptions.CONSENT_SETTINGS.validityDays * 24 * 60 * 60 * 1000);
  assert.equal(env.consent.getConsent(), "unset");
  assert.ok(updates > 0);
  assert.equal(env.reloads(), 1);
  unsubscribe();
});

test("rechazar en otra pestaña retira analítica sin olvidar el rechazo", () => {
  const first = consentEnvironment();
  first.consent.saveConsent(true);
  const unsubscribe = first.consent.subscribeConsent(() => {});
  const other = consentEnvironment(false, { store: first.store });
  other.consent.saveConsent(false);
  const event = new Event("storage");
  Object.defineProperty(event, "key", { value: first.consent.CONSENT_KEY });
  first.window.dispatchEvent(event);
  assert.equal(first.consent.getConsent(), "rejected");
  assert.equal(first.reloads(), 1);
  unsubscribe();
});

function googleEnvironment(config = privacyOptions) {
  const env = consentEnvironment(false, { config });
  const events = [];
  env.window.location.origin = "https://www.pomelo404.com";
  env.window.location.pathname = "/";
  env.window.gtag = (...args) => events.push(args);
  const google = loadModule("lib/google-analytics.ts", {
    "@/data/privacy-options": config,
    "@/lib/privacy-consent": env.consent,
  }, {
    window: env.window,
    document: { referrer: "https://buscador.example/buscar?email=privado@example.com" },
    URL,
  });
  return { ...env, google, events };
}

test("GA4 no configura ni encola eventos sin consentimiento o sin ID", () => {
  const env = googleEnvironment();
  env.google.trackGooglePageView("/");
  env.google.trackWhatsAppClick("quote");
  assert.equal(env.events.length, 0);
  env.consent.saveConsent(false);
  env.google.trackGoogleProject("open");
  assert.equal(env.events.length, 0);
  const disabled = googleEnvironment({ ...privacyOptions, CONSENT_SETTINGS: { ...privacyOptions.CONSENT_SETTINGS, googleAnalyticsId: "" } });
  disabled.consent.saveConsent(true);
  disabled.google.trackGooglePageView("/");
  assert.equal(disabled.events.length, 0);
});

test("GA4 se inicializa una vez y usa visitas manuales sin query ni hash", () => {
  const env = googleEnvironment();
  env.consent.saveConsent(true);
  env.google.trackGooglePageView("/?email=privado@example.com#secreto");
  env.google.trackGooglePageView("/aviso-de-privacidad");
  const configs = env.events.filter(([command]) => command === "config");
  assert.equal(configs.length, 1);
  assert.equal(configs[0][2].send_page_view, false);
  assert.equal(configs[0][2].allow_google_signals, false);
  const pages = env.events.filter(([command, name]) => command === "event" && name === "page_view");
  assert.equal(pages.length, 2);
  assert.equal(pages[0][2].page_location, "https://www.pomelo404.com/");
  assert.equal(pages[1][2].page_location, "https://www.pomelo404.com/aviso-de-privacidad");
  assert.equal(pages[0][2].page_referrer, "https://buscador.example");
  assert.ok(!JSON.stringify(env.events).includes("privado@example.com"));
  assert.equal(env.google.safePagePath("/posible-dato-personal"), "/other");
});

test("GA4 mide intención de contacto con parámetros fijos, no URLs o mensajes", () => {
  const env = googleEnvironment();
  env.consent.saveConsent(true);
  env.google.trackWhatsAppClick("quote");
  env.google.trackWhatsAppClick("services");
  env.google.trackWhatsAppClick("contact");
  env.google.trackWhatsAppClick("https://wa.me/?text=privado");
  env.google.trackGoogleProject("open");
  const clicks = env.events.filter(([command, name]) => command === "event" && name === "whatsapp_click");
  assert.equal(clicks.length, 3);
  assert.deepEqual(clicks.map(([, , data]) => data.source), ["quote", "services", "contact"]);
  assert.ok(!JSON.stringify(env.events).includes("wa.me"));
  const before = env.events.length;
  env.consent.saveConsent(false);
  env.google.trackWhatsAppClick("contact");
  assert.equal(env.events.length, before);
});

test("Vision Planet está publicado y Forma Libre conserva su portada y detalle", () => {
  const { projects } = loadModule("data/projects.ts");
  const vision = projects.find((project) => project.slug === "vision-planet");
  const forma = projects.find((project) => project.slug === "forma-libre");
  assert.equal(vision.href, "https://vision-planet-pink.vercel.app/");
  assert.equal(vision.copy, "Catálogo de lentes con atención por WhatsApp.");
  assert.equal(vision.image, "/projects/vision-planet-capture.jpg");
  assert.equal(vision.mark, "✦");
  assert.equal(forma.cover, "/projects/forma-libre/cover.webp");
  assert.ok(forma.detail.includes("compra de archivos editables"));
  assert.equal(new Set(projects.map((project) => project.slug)).size, projects.length);
});

test("GA4 distingue Vision Planet de Forma Libre sin aceptar IDs arbitrarios", () => {
  const env = googleEnvironment();
  env.consent.saveConsent(true);
  env.google.trackGoogleProject("open", "vision-planet");
  env.google.trackGoogleProject("open", "forma-libre");
  env.google.trackGoogleProject("open", "un-dato-privado");
  const opened = env.events.filter(([command, name]) => command === "event" && name === "project_open");
  assert.deepEqual(opened.map(([, , data]) => data.project_id), ["vision-planet", "forma-libre"]);
});
