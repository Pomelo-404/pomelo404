"use client";

import type { ReactNode } from "react";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { trackWhatsAppClick, type WhatsAppSource } from "@/lib/google-analytics";

/** Un único estilo de WhatsApp para cotizador, servicios y contacto. */
export default function WhatsAppButton({
  href,
  children,
  className = "",
  source = "contact",
}: {
  href: string;
  children: ReactNode;
  className?: string;
  source?: WhatsAppSource;
}) {
  return (
    <a
      className={`button button-light button-whatsapp ${className}`.trim()}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackWhatsAppClick(source)}
    >
      {children}
      <span aria-hidden="true"><WhatsAppIcon /></span>
    </a>
  );
}
