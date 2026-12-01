import Link from "next/link";
import { PRIVACY_SETTINGS } from "@/data/privacy";

/** Aviso simplificado visible antes de salir hacia WhatsApp o correo. */
export default function PrivacyNotice() {
  return (
    <div className="privacy-notice">
      <p>
        Responsable: {PRIVACY_SETTINGS.responsible}. Domicilio: {PRIVACY_SETTINGS.address}.
        Usamos tus datos de contacto y la información de tu proyecto para atender
        tu solicitud, preparar una cotización y dar seguimiento. No los usamos
        para publicidad sin una autorización independiente.
      </p>
      <p>
        Puedes limitar su uso o solicitar tus derechos ARCO en{" "}
        <a href={`mailto:${PRIVACY_SETTINGS.email}`}>{PRIVACY_SETTINGS.email}</a>.
        {" "}Al abrir WhatsApp, el mensaje se comparte con ese servicio;
        tú decides si lo envías. <Link href="/aviso-de-privacidad">Consulta el aviso integral</Link>.
      </p>
    </div>
  );
}
