import Link from "next/link";
import ArrowIcon from "@/components/ArrowIcon";
import Iso from "@/components/Iso";
import PrivacyPreferencesButton from "@/components/PrivacyPreferencesButton";

/** Footer único: identidad y controles legales disponibles en todas las páginas. */
export default function SiteFooter() {
  return (
    <footer className="site-footer section-shell">
      <Link className="logo" href="/#inicio">pomelo<span>404</span><Iso variant="pixel" size={22} /></Link>
      <p>Webs frescas, sin partes amargas.</p>
      <div>
        <span>© {new Date().getFullYear()} pomelo404</span>
        <Link href="/aviso-de-privacidad">Aviso de privacidad</Link>
        <PrivacyPreferencesButton />
        <a href="#page-top">Volver arriba <ArrowIcon direction="up" /></a>
      </div>
    </footer>
  );
}
