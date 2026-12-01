"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ArrowIcon from "@/components/ArrowIcon";
import Iso from "@/components/Iso";
import ThemeToggle from "@/components/ThemeToggle";
import { SHOW_REVIEWS } from "@/data/site";

/** Navegación compartida; desde páginas interiores apunta a secciones de inicio. */
export default function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuToggleRef = useRef<HTMLButtonElement>(null);
  const mobileMenuRef = useRef<HTMLElement>(null);
  const sectionHref = (section: string) => pathname === "/" ? `#${section}` : `/#${section}`;
  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    if (!menuOpen) return;
    const closeFromOutside = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (mobileMenuRef.current?.contains(target) || menuToggleRef.current?.contains(target)) return;
      setMenuOpen(false);
    };
    const closeWithKeyboard = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      menuToggleRef.current?.focus({ preventScroll: true });
    };
    document.addEventListener("pointerdown", closeFromOutside);
    document.addEventListener("keydown", closeWithKeyboard);
    return () => {
      document.removeEventListener("pointerdown", closeFromOutside);
      document.removeEventListener("keydown", closeWithKeyboard);
    };
  }, [menuOpen]);

  return (
    <header className="site-nav">
      <Link className="logo" href={sectionHref("inicio")} onClick={closeMenu} aria-label="pomelo404, inicio">pomelo<span>404</span><Iso variant="pixel" size={22} /></Link>
      <button type="button" ref={menuToggleRef} className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls="nav-links">
        {menuOpen ? "Cerrar" : "Menú"}<span aria-hidden="true">{menuOpen ? "×" : "+"}</span>
      </button>
      <nav ref={mobileMenuRef} id="nav-links" className={menuOpen ? "nav-links is-open" : "nav-links"} aria-label="Navegación principal">
        <Link href={sectionHref("que-hacemos")} onClick={closeMenu}>Qué hacemos</Link>
        <Link href={sectionHref("proyectos")} onClick={closeMenu}>Proyectos</Link>
        {SHOW_REVIEWS && <Link href={sectionHref("reviews")} onClick={closeMenu}>Reviews</Link>}
        <Link href={sectionHref("cotizador")} onClick={closeMenu}>Cotizador</Link>
        <Link href={sectionHref("alcance")} onClick={closeMenu}>Qué incluye</Link>
        <Link href={sectionHref("contacto")} onClick={closeMenu}>Contacto</Link>
        <Link href={sectionHref("cotizador")} className="nav-cta" onClick={closeMenu}>Cotiza ahora <span><ArrowIcon direction="up-right" /></span></Link>
        <div className="theme-controls"><ThemeToggle /></div>
      </nav>
    </header>
  );
}
