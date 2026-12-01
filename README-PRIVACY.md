# Privacidad y cotizaciones · revisión 30-11-2026

## Antes de publicar

1. Completar `responsible`, `address` y `emailProvider` en `data/privacy.ts`.
   Los espacios pendientes aparecen intencionalmente en el aviso y textos breves.
2. Revisar con asesoría jurídica el texto y los contratos con Vercel, WhatsApp,
   proveedor de correo y Google (si se activa). La clasificación entre encargados
   y transferencias depende del servicio contratado; no basta enlazar sus políticas.
3. Adoptar y aplicar el plazo propuesto de seis meses para prospectos sin contrato,
   o ajustar `prospectRetentionMonths`. Revisar chats, dispositivos vinculados,
   correo, exportaciones y respaldos. No hay borrado automático de WhatsApp.
4. Designar a quien atiende ARCO en `hola@pomelo404.com`; verificar ese buzón.
   Habilitar doble factor, restringir dispositivos y asegurar respaldos.
5. Tras validar todos los campos y procedimientos, cambiar `isDraft` a `false`.
   El borrador tiene advertencia visible y no se indexa. No acredita cumplimiento.

## Analítica y consentimiento

- El control global es `components/PrivacyConsent.tsx`.
- Vercel Analytics, Speed Insights y GA4 no se montan sin aceptar analítica.
- La preferencia se guarda como `pomelo-privacy-v1` en localStorage, con fecha y
  versión. Si no se puede guardar, sólo dura en la pestaña. No guarda campos del
  cotizador. El registro local no sustituye un sistema auditable de consentimientos
  si las operaciones futuras lo requieren.
- Aceptar y rechazar tienen la misma prominencia. El footer permite cambiar la
  decisión. Al revocar se bloquean eventos, se intentan quitar las cookies de GA
  del origen y se recarga para eliminar scripts ya descargados.
- El hosting y los servicios externos que el visitante abre pueden procesar
  solicitudes técnicas fuera del control de este selector. No se afirma que
  rechazar analítica impida todos los tratamientos técnicos.
- Los eventos de proyecto pasan por `lib/analytics.ts`; no llaman a Vercel antes
  de aceptar. Vercel recibe URLs sin query ni hash por `beforeSend`.

## Google Analytics (opcional, no activado sin ID)

1. Crear propiedad y flujo web GA4 para el dominio principal.
2. En la medición mejorada del flujo, desactivar clics salientes e interacciones
   con formularios: los enlaces wa.me contienen texto de cotización y no deben
   enviarse como `link_url`. No configurar eventos que recopilen campos,
   teléfonos, correos, mensajes ni URLs aportadas por prospectos.
3. Revisar retención, Google Signals y vínculos publicitarios en el panel.
   Esta integración deniega almacenamiento y personalización publicitaria.
4. Copiar `.env.example` a `.env.local` e introducir `NEXT_PUBLIC_GA_ID=G-...`.
   Configurar la misma variable en Vercel sólo en producción y volver a desplegar.
   No se cambia Vercel desde esta tarea y no se añade una dependencia nueva.
5. En una ventana limpia, comprobar en Red: ninguna solicitud a Google Analytics,
   Vercel Analytics o Speed Insights antes de aceptar o después de rechazar;
   aceptar activa las herramientas; revocar deja de enviarlas tras recargar.
   Los bloqueadores pueden impedirlas incluso al aceptar.

## Datos y conservación

El cotizador sólo calcula en memoria. El enlace a WhatsApp incorpora el mensaje
prellenado en su URL; abrirlo ya transmite contenido a ese servicio, aunque el
usuario todavía no pulse Enviar. Los mensajes recibidos se conservan en WhatsApp
y en correo cuando se usa ese canal. No se creó un CRM ni una base propia.

El portafolio carga formalibre.mx al abrir su modal. Su contenido y tratamientos
son del sitio remoto: siguen pendientes la revisión específica del iframe y
las condiciones generales del servicio (paso 4 de la revisión original).

## Precios

`data/pricing.ts` centraliza precios e IVA (16% configurable). La landing base
normal sin extras conserva $6,500 de subtotal, $1,040 de IVA y $7,540 de total.
`lib/quotation.ts` comparte cálculo de subtotal, impuesto, total y rango con UI
y WhatsApp. El rango visible también incluye IVA. No se agregó ningún cobro.

## Referencias revisadas

- LFPDPPP vigente: https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf
- LFPC vigente: https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPC.pdf
- Privacidad y controles de Google: https://developers.google.com/tag-platform/security/concepts/privacy
- Vercel: https://vercel.com/docs/analytics/privacy-policy

El aviso es un punto de partida operativo y debe coincidir con las prácticas reales.
