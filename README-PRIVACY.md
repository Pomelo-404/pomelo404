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
  Mientras `isDraft` sea true no se indexa. El usuario retiró la advertencia visual;
  ello no completa automáticamente los campos ni acredita cumplimiento.

## Analítica y consentimiento

- El control global es `components/PrivacyConsent.tsx`.
- Vercel Analytics, Speed Insights y GA4 no se montan sin aceptar analítica.
- Excepción necesaria: `pomelo-privacy` en localStorage recuerda aceptación y
  rechazo durante 180 días, sin renovar el plazo al navegar o recargar. Contiene
  versión, firma de opciones, decisión, fecha y vencimiento; no contiene campos
  del cotizador. Es el único registro consultado sin una aceptación previa.
- `data/privacy-options.ts` define el plazo y las herramientas. Si cambian las
  herramientas, el ID de GA4, la duración o la versión de las finalidades, cambia
  la firma y la decisión anterior deja de autorizar analítica. Para nuevas
  finalidades/categorías debe incrementarse `version`. No modificar los datos
  legales del responsable para cambiar estas opciones.
- Sólo después de aceptar, `lib/preference-storage.ts` permite leer o guardar el
  tema. Sin aceptar, el control funciona en memoria y el sistema sigue funcionando.
  No se guardan datos del cotizador. Si el navegador bloquea almacenamiento, la
  decisión funciona en memoria durante la visita y puede preguntarse al recargar.
- Aceptar y rechazar tienen la misma prominencia. El footer permite cambiar la
  decisión. Al revocar una aceptación se guarda el rechazo, se bloquean eventos,
  se intentan quitar tema, preferencias antiguas y cookies de GA del origen, y se
  recarga para eliminar scripts ya descargados sin borrar la decisión de rechazo.
  El vencimiento se comprueba también con la página abierta y al recuperar foco.
  Los cambios de decisión se sincronizan entre pestañas; eliminar el registro,
  su corrupción, su vencimiento o una nueva firma requieren volver a preguntar.
- El hosting y los servicios externos que el visitante abre pueden procesar
  solicitudes técnicas fuera del control de este selector. No se afirma que
  rechazar analítica impida todos los tratamientos técnicos.
- Los eventos de proyecto pasan por `lib/analytics.ts`; no llaman a Vercel antes
  de aceptar. Vercel recibe URLs sin query ni hash por `beforeSend`.

## Google Analytics (opcional, no activado sin ID)

ID configurado localmente: `G-HFVWVWKY0M`. Es un identificador público, no una
contraseña. `.env.local` está ignorado y no se incluye en los ZIP; `.env.example`
conserva el valor para reproducir la configuración. La recepción en Google aún
debe comprobarse en Tiempo real después del despliegue.

1. Crear propiedad y flujo web GA4 para el dominio principal.
2. Desactivar la medición mejorada del flujo: las visitas y clics se envían
   manualmente desde el código. Esto evita visitas duplicadas por cambios de
   historial y clics salientes que incluyan enlaces wa.me con texto privado.
   No configurar eventos que recopilen campos,
   teléfonos, correos, mensajes ni URLs aportadas por prospectos.
3. Revisar retención, Google Signals y vínculos publicitarios en el panel.
   Esta integración deniega almacenamiento y personalización publicitaria.
4. En otra copia local, copiar `.env.example` a `.env.local`.
   En Vercel, usar `NEXT_PUBLIC_GA_ID=G-HFVWVWKY0M`.
   Configurar la misma variable en Vercel sólo en producción y volver a desplegar.
   No se cambia Vercel desde esta tarea y no se añade una dependencia nueva.
5. En una ventana limpia, comprobar en Red: ninguna solicitud a Google Analytics,
   Vercel Analytics o Speed Insights antes de aceptar o después de rechazar;
   aceptar activa las herramientas; revocar deja de enviarlas tras recargar.
   Los bloqueadores pueden impedirlas incluso al aceptar.

### Eventos implementados

`components/GoogleAnalytics.tsx` mide navegación App Router sin contar como
otra página los cambios de ancla. `lib/google-analytics.ts` inicializa una sola
etiqueta y sólo acepta rutas públicas y parámetros conocidos.

- `page_view`: portada y aviso de privacidad, sin query ni hash.
- `whatsapp_click`: `source` con valores `quote`, `services` o `contact`.
- `project_open`, `project_close`, `project_visit`: IDs públicos `forma-libre` o `vision-planet`.

Un clic en WhatsApp mide intención de contacto; no confirma que se haya enviado
el mensaje, que exista una venta ni que deba registrarse `generate_lead`.
Los eventos de proyectos existentes en Vercel se conservan. No se añadieron
dependencias ni se usa Google Tag Manager. No pegar una segunda etiqueta en layout.

Para verificar: usa Tiempo real o DebugView con el depurador de Google después
de desplegar con tu ID real. No se puede verificar recepción en una propiedad
sin un ID y acceso a sus reportes. En GA4 registra `source` y `project_id` como
dimensiones personalizadas de evento si quieres utilizarlas en reportes propios.
Mantén revisados los destinos enlazados de la etiqueta y no habilites publicidad
ni recopilación de datos proporcionados por usuarios sin revisar consentimiento.

## Datos y conservación

El cotizador sólo calcula en memoria. El enlace a WhatsApp incorpora el mensaje
prellenado en su URL; abrirlo ya transmite contenido a ese servicio, aunque el
usuario todavía no pulse Enviar. Los mensajes recibidos se conservan en WhatsApp
y en correo cuando se usa ese canal. No se creó un CRM ni una base propia.

El portafolio carga formalibre.mx o vision-planet-pink.vercel.app al abrir el modal
del proyecto correspondiente. Su contenido y tratamientos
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
