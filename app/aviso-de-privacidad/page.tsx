import type { Metadata } from "next";
import Link from "next/link";
import PrivacyPreferencesButton from "@/components/PrivacyPreferencesButton";
import { PRIVACY_SETTINGS as privacy } from "@/data/privacy";
import { CONSENT_SETTINGS } from "@/data/privacy-options";

export const metadata: Metadata = {
  title: "Aviso de privacidad",
  description: "Información sobre datos personales, contacto, cotizaciones y preferencias de analítica en pomelo404.",
  alternates: { canonical: "/aviso-de-privacidad" },
  robots: { index: !privacy.isDraft, follow: true },
};

export default function PrivacyPage() {
  return (
    <main className="legal-page section-shell">
      <header>
        <p>Última actualización: {privacy.updatedAt}</p>
        <h1>Aviso de <em>privacidad.</em></h1>
      </header>

      <section>
        <h2>Quién es responsable</h2>
        <p><strong>Responsable:</strong> {privacy.responsible}, que opera con el nombre comercial pomelo404.</p>
        <p><strong>Domicilio:</strong> {privacy.address}.</p>
        <p><strong>Privacidad y derechos ARCO:</strong> <a href={`mailto:${privacy.email}`}>{privacy.email}</a>. La persona responsable del negocio atiende este canal.</p>
      </section>
      <section>
        <h2>Qué datos recibimos y por qué</h2>
        <p>Tratamos los datos que decidas compartir por WhatsApp o correo: nombre, teléfono, correo electrónico, nombre y sitio de tu proyecto, alcance solicitado y contenido de tus mensajes. Un nombre comercial o una dirección web también pueden identificar a una persona.</p>
        <p>Los usamos para responder consultas, preparar cotizaciones, aclarar el alcance, dar seguimiento a tu solicitud y, si contratas, gestionar la relación de servicios. Este aviso se refiere al sitio y al contacto inicial; cualquier tratamiento adicional debe informarse cuando corresponda.</p>
        <p>No solicitamos datos sensibles, contraseñas, documentos de identidad ni datos bancarios en el cotizador. Evita incluirlos en los campos o en un mensaje de consulta. Una solicitud ARCO puede requerir acreditar identidad mediante un medio proporcional y seguro, que acordaremos contigo.</p>
      </section>
      <section>
        <h2>Cómo funciona el cotizador</h2>
        <p>El cálculo se realiza en tu navegador. No guardamos sus campos en una base de datos propia del sitio ni los enviamos a un servidor de cotizaciones. Al pulsar el botón de WhatsApp se abre ese servicio con un mensaje prellenado en la dirección del enlace: WhatsApp puede recibir ese contenido al abrirse, incluso antes de que confirmes su envío. Puedes revisarlo y decidir si lo envías.</p>
        <p>Las conversaciones que nos envías quedan en WhatsApp y, si eliges el correo, en el buzón correspondiente. También pueden existir copias en dispositivos vinculados y respaldos, según su configuración. El uso de una aplicación externa no elimina nuestra responsabilidad sobre los datos que recibimos.</p>
      </section>
      <section>
        <h2>Servicios que intervienen</h2>
        <ul>
          <li><strong>Vercel:</strong> aloja el sitio y procesa solicitudes técnicas, incluidos registros necesarios para su funcionamiento y seguridad. Con tu aceptación también utilizamos Web Analytics y Speed Insights para estadísticas de uso y rendimiento. <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">Privacidad de Vercel</a>.</li>
          <li><strong>WhatsApp:</strong> permite iniciar y mantener las conversaciones que tú eliges enviar. Procesa información conforme a sus propias condiciones. <a href="https://www.whatsapp.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">Privacidad de WhatsApp</a>.</li>
          <li><strong>Correo electrónico:</strong> {privacy.emailProvider}. Se utiliza sólo si eliges ese canal o si es necesario para atender tu solicitud.</li>
          <li><strong>Google Analytics 4:</strong> únicamente cuando esté configurado y hayas aceptado analítica, registra navegación para entender el uso del sitio. La integración no está destinada a publicidad personalizada. <a href="https://policies.google.com/technologies/partner-sites?hl=es" target="_blank" rel="noopener noreferrer">Cómo utiliza Google la información</a>.</li>
        </ul>
        <p>Estos servicios pueden procesar información fuera de México. Debe distinguirse el tratamiento por proveedores que actúan por cuenta de pomelo404 del que realizan bajo sus propias condiciones. No vendemos tu información. Cuando una transferencia requiera consentimiento y no aplique una excepción legal, lo solicitaremos antes de realizarla.</p>
        <p>El portafolio puede abrir Forma Libre y Vision Planet dentro de una vista embebida, sólo cuando solicitas explorar cada proyecto. Al cargarla, ese sitio recibe solicitudes desde tu navegador y puede utilizar sus propias tecnologías. No es parte del cotizador de pomelo404; evita ingresar datos personales o comprar desde la vista de demostración sin revisar el aviso del sitio de destino.</p>
      </section>
      <section>
        <h2>Almacenamiento local y analítica opcional</h2>
        <p>Utilizamos un registro local necesario para recordar si aceptaste o rechazaste analítica, con la versión de las opciones, la fecha de tu decisión y su vencimiento a los {CONSENT_SETTINGS.validityDays} días. Este registro se consulta al regresar y no contiene datos de contacto ni del cotizador. Sólo volveremos a preguntar cuando venza, cambien las opciones o elimines ese registro. Si el navegador impide guardarlo, la decisión sólo dura durante la visita.</p>
        <p>Esta preferencia de privacidad es la única excepción de almacenamiento antes de aceptar. El tema puede cambiarse sin aceptar, pero sólo con una aceptación vigente permitimos leer o guardar esa preferencia en el navegador. Rechazar analítica no limita las funciones del sitio.</p>
        <p>Las herramientas opcionales de analítica y rendimiento permanecen bloqueadas hasta que aceptes. Rechazarlas no impide cotizar ni contactar. Google Analytics puede utilizar cookies como las que comienzan con <code>_ga</code>; Vercel documenta estadísticas agregadas sin cookies de terceros. Los registros técnicos del alojamiento no dependen de esta preferencia.</p>
        <p>Puedes cambiar tu decisión a continuación. Si revocas una aceptación, guardaremos el rechazo, intentaremos eliminar el tema persistido y las cookies de Google Analytics accesibles desde este dominio, y recargaremos para retirar los scripts cargados. La revocación no borra retroactivamente los datos ya tratados; puedes solicitar su atención por correo. También puedes eliminar el registro de privacidad desde la configuración del navegador; en ese caso te preguntaremos de nuevo.</p>
        <PrivacyPreferencesButton />
      </section>
      <section>
        <h2>Publicidad y usos adicionales</h2>
        <p>No utilizaremos una consulta o cotización como autorización para suscribirte a campañas publicitarias. Si en el futuro ofrecemos comunicaciones promocionales, pediremos una autorización independiente y un medio sencillo para retirarla.</p>
      </section>
      <section>
        <h2>Conservación y protección</h2>
        <p>Como política propuesta, las consultas que no deriven en contratación se revisarán para eliminar o anonimizar sus datos al transcurrir {privacy.prospectRetentionMonths} meses desde la última interacción, salvo que solicites continuar o exista una causa legal de conservación. Los expedientes de clientes se conservarán durante la relación y los plazos legales aplicables. Esta política debe aplicarse también a dispositivos vinculados y respaldos bajo nuestro control.</p>
        <p>Limitamos el acceso a quienes necesitan atenderte y debemos mantener medidas de seguridad en WhatsApp, correo, dispositivos y respaldos. Ningún servicio ofrece seguridad absoluta. Si ocurre una vulneración que afecte significativamente tus derechos, te informaremos conforme a la ley.</p>
      </section>
      <section>
        <h2>Tus derechos y cómo ejercerlos</h2>
        <p>Puedes solicitar acceso, rectificación, cancelación u oposición al tratamiento de tus datos (derechos ARCO), limitar su uso o divulgación y revocar tu consentimiento cuando proceda. Escribe a <a href={`mailto:${privacy.email}`}>{privacy.email}</a> con el asunto “Privacidad / ARCO”, tu nombre, un medio de respuesta y una descripción de lo que solicitas. Coordinaremos la acreditación de identidad necesaria sin pedir datos excesivos.</p>
        <p>Responderemos la determinación dentro del plazo legal de veinte días y, de resultar procedente, la haremos efectiva dentro de los quince días siguientes a su comunicación, con las ampliaciones o excepciones que legalmente correspondan. La cancelación puede requerir un periodo de bloqueo cuando debamos conservar información para atender responsabilidades legales.</p>
      </section>
      <section>
        <h2>Cambios a este aviso</h2>
        <p>Publicaremos las actualizaciones en esta misma página con su fecha. Si cambia el tratamiento de manera que requiera una nueva información o consentimiento, lo solicitaremos antes de aplicar ese cambio.</p>
      </section>
      <div className="legal-contact-links"><Link href="/">Volver al sitio</Link><a href={`mailto:${privacy.email}`}>Contactar sobre privacidad</a></div>
    </main>
  );
}
