# Compatibilidad visual de pomelo404

Base cotejada: `master` en `9443c7cfd3a0c67ffd6e320e0f1e2811dadcff4c`.

## Niveles de soporte

- Navegadores modernos: experiencia completa, temas, animaciones, cotizador y carrusel.
- Firefox: el `range` usa pista, progreso y pulgar específicos de Gecko para conservar sus medidas.
- Samsung Internet: no se usa `color-mix()`; los tonos derivados son valores sRGB fijos y el esquema claro/oscuro se declara explícitamente.
- Navegadores sin `aspect-ratio` o CSS Grid: composición simplificada y legible mediante `@supports`.
- Internet Explorer 10/11: presentación estática de una columna. Next.js 16 no garantiza hidratación, por lo que el menú, el tema, el cotizador y el carrusel pueden no ser interactivos.

## Una sola versión

Se retiró la versión ligera el 30 de noviembre de 2026, incluidos su cotizador y
testimonios provisionales. Las antiguas URLs `/legacy` y `/legacy/*` redirigen a `/`.
No hay redirecciones automáticas para visitantes sin módulos o sin JavaScript.
El contenido renderizado en servidor sigue disponible; el cotizador, carruseles,
tema manual y preferencias interactivas necesitan un navegador compatible.
Sin JavaScript no se cargan herramientas de analítica.

## Prueba recomendada

Comparar cada navegador usando el mismo tema del sistema, brillo y modo de pantalla. En Samsung Internet conviene desactivar temporalmente el modo oscuro forzado para distinguir la paleta del sitio de la transformación aplicada por el navegador o el dispositivo.
