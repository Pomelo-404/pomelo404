import {
  ADD_ONS,
  EXPRESS_MULTIPLIER,
  PRICING_SETTINGS,
  PROJECT_TYPES,
  type AddOn,
  type ProjectType,
  type Timeline,
} from "@/data/pricing";

// Placeholder: reemplazar por el número de WhatsApp Business con código de país.
export const WHATSAPP_NUMBER = "523330276670";

export const formatMoney = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  maximumFractionDigits: 0,
}).format;

export type QuoteInput = {
  projectName: string;
  websiteUrl: string;
  projectType: ProjectType;
  pages: number;
  timeline: Timeline;
  selectedAddOns: AddOn[];
};

export function calculateEstimate({
  projectType,
  pages,
  timeline,
  selectedAddOns,
}: QuoteInput) {
  // La lógica toma sus montos desde data/pricing.ts; no dejar precios fijos aquí.
  const project = PROJECT_TYPES.find((type) => type.id === projectType);
  const base = project?.base ?? 0;
  const pagesCost =
    Math.max(0, pages - 1) * (project?.pricePerExtraPage ?? 0);
  const extrasCost = ADD_ONS.filter((item) =>
    selectedAddOns.includes(item.id),
  ).reduce((sum, item) => sum + item.price, 0);
  const hasAdditionalScope = pages > PRICING_SETTINGS.pages.min || selectedAddOns.length > 0;
  const landingMinimum = projectType === "landing" && hasAdditionalScope
    ? PRICING_SETTINGS.landing.minimumWithAdditionalScope
    : 0;
  const multiplier = timeline === "express" ? EXPRESS_MULTIPLIER : 1;

  // Una landing sola puede iniciar en $6,500; con cualquier ampliación parte de $8,000.
  const subtotal = Math.max(base + pagesCost + extrasCost, landingMinimum);
  // Conserva el precio base exacto de una landing sencilla, sin redondearlo a $7,000.
  if (projectType === "landing" && !hasAdditionalScope && timeline === "normal") {
    return subtotal;
  }
  return (
    Math.round((subtotal * multiplier) / PRICING_SETTINGS.pages.rounding) *
    PRICING_SETTINGS.pages.rounding
  );
}

/** El cotizador y WhatsApp comparten la misma base, IVA y total en centavos. */
export function calculateQuoteTotals(subtotal: number) {
  const tax = Math.round(subtotal * PRICING_SETTINGS.taxRate * 100) / 100;
  return { subtotal, tax, total: Math.round((subtotal + tax) * 100) / 100 };
}

export function calculateTotalRange(subtotal: number) {
  return {
    min: calculateQuoteTotals(subtotal * (1 - PRICING_SETTINGS.estimateRangePercent)).total,
    max: calculateQuoteTotals(subtotal * (1 + PRICING_SETTINGS.estimateRangePercent)).total,
  };
}

export function createWhatsAppUrl(input: QuoteInput, estimate: number) {
  // Reutiliza las etiquetas de data/pricing.ts para que el mensaje refleje la UI.
  const project =
    PROJECT_TYPES.find((item) => item.id === input.projectType)?.label ??
    "Sitio web";
  const extras =
    ADD_ONS.filter((item) => input.selectedAddOns.includes(item.id))
      .map((item) => item.label)
      .join(", ") || "Sin extras";

  const projectName = input.projectName.trim();
  const websiteUrl = input.websiteUrl.trim();
  const totals = calculateQuoteTotals(estimate);
  const range = calculateTotalRange(estimate);
  const message = [
    "¡Hola!",
    "Acabo de completar el cotizador y quiero platicar de mi proyecto.",
    "",
    projectName ? `Nombre: ${projectName}` : null,
    `Proyecto: ${project}`,
    input.projectType === "redesign" && websiteUrl
      ? `Sitio actual: ${websiteUrl}`
      : null,
    `Páginas: ${input.pages}`,
    `Extras: ${extras}`,
    `Entrega: ${input.timeline === "express" ? "Express" : "6–8 semanas"}`,
    `Subtotal estimado: ${formatMoney(totals.subtotal)} MXN`,
    `IVA (${Math.round(PRICING_SETTINGS.taxRate * 100)}%): ${formatMoney(totals.tax)} MXN`,
    `Total estimado con IVA: ${formatMoney(totals.total)} MXN`,
    `Rango probable con IVA: ${formatMoney(range.min)} – ${formatMoney(range.max)} MXN`,
    "",
    "Me gustaría conocer los siguientes pasos.",
    "Aviso de privacidad: https://www.pomelo404.com/aviso-de-privacidad",
  ]
    .filter((line): line is string => line !== null)
    .join("\n");

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
