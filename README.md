# pomelo404 · proyecto actual

Next.js con App Router, desplegado por el usuario en Vercel.

- Runtime: Node.js 26.x, fijado en `package.json` para Vercel y en `.nvmrc` para desarrollo local (`nvm use` si usas nvm). Las actualizaciones menores y parches quedan permitidos dentro de la versión 26.
- Verificación del 02-12-2026: compilación de producción de Next.js y 19 pruebas de precios, privacidad y proyectos correctas con Node.js 26.10.0; sin despliegue a Vercel.
- Desarrollo: `pnpm dev`.
- Compilación: `pnpm build`.
- Pruebas de precios y privacidad: `pnpm test:privacy`.
- Precios e IVA: `data/pricing.ts`.
- Aviso y campos legales pendientes: `data/privacy.ts`.
- Preparación legal y Google Analytics opcional: `README-PRIVACY.md`.

El cotizador inicia en Landing, 1 página, sin extras y entrega normal:
$6,500 de subtotal + $1,040 de IVA = $7,540 MXN de total estimado.
El cálculo y el mensaje de WhatsApp comparten el mismo desglose.

La analítica no se carga hasta aceptar. GA4 necesita además `NEXT_PUBLIC_GA_ID`;
no configurar eventos que envíen datos personales o enlaces wa.me completos.
La versión ligera fue retirada; las antiguas URLs redirigen a la portada.

El aviso sigue siendo un borrador hasta completar datos y revisar las prácticas.
No se realiza ningún despliegue automático desde este proyecto.
