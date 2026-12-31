# Validación de lanzamiento — 31/12/2026

## Producto y alcance

MVP del editor Canon SELPHY: importación local, 27 plantillas, ajuste de encuadre, exportación a 300 ppp y carta de calibración. No se usa base de datos. No se han enviado fotos personales para comprobarlo.

## Verificación técnica y diseño

- TypeScript, cuatro pruebas automatizadas y build de producción: correctos.
- Chromium a 320, 390, 768, 1024 y 1440 px: sin desbordamiento horizontal ni errores JavaScript, 27 plantillas.
- Chromium a 1440 × 940 y 390 × 844: importación de imágenes sintéticas, plantilla mixta, selección de huecos, giro, zoom, perfiles de calibración, JPG/PNG, carta de prueba y preparación de impresión. Correcto.
- Revisión tipo critique: editor centrado en la tarea principal; plantillas reconocibles y parámetros avanzados de calibración plegados. La densidad de controles es intencionada; en pantallas pequeñas se apilan y requieren desplazamiento. Los controles de ajuste son alternativa al arrastre.
- Auditoría axe-core (WCAG 2 A/AA y 2.1 A/AA) en estado vacío y ocupado, a 390 y 1440 px: sin infracciones detectadas tras corregir semántica del grupo de fotos, contraste y tamaños de interacción. No equivale a certificar conformidad WCAG completa.
- Polish: etiquetas de estado del color de fondo, controles táctiles de al menos 30 px para muestras y calibración, texto de ayuda y estado vacío de mayor contraste.
- Impeccable `design:check`: escaneo de TSX sin hallazgos; HTML de producción señala solamente los dos `img` que nacen sin `src` y permanecen ocultos hasta que el runtime genera una imagen. Son intencionados. No pudo resolver la ruta de CSS desde el HTML local; se complementó con axe y revisión renderizada.
- Hooks de aprobación de Impeccable no habilitados; no se ha probado lector de pantalla, Safari real, dispositivos físicos ni impresión física.

## Observabilidad y despliegue

- Proyecto Vercel independiente, vinculado a `ivan0013/selphybooth`, rama de producción `main`.
- PostHog compartido de Ideas, proyecto ID 314244, región EU; token público y host configurados en Vercel para producción, preview y desarrollo. No figuran valores reales en Git.
- Error de prueba no sensible generado exclusivamente en una rama preview: la excepción aparece en logs de Vercel y en [PostHog Error Tracking](https://eu.posthog.com/project/314244/error-tracking/01a2cd48-74d3-78b0-acf0-e52e6c54378a). Se recuperó el evento filtrando por `mvp_slug=selphybooth`. Retirada la ruta temporal de la rama de prueba: no ha entrado en main.
- Se preservan los hooks originales de instrumentación. Solo captura de excepciones, sin visitas, autocapture, perfiles identificados ni replay por defecto. Los futuros eventos propios de producto usarán prefijo `selphybooth_` y propiedad `mvp_slug=selphybooth`, previa revisión de privacidad y consentimiento.
- Verificación de servidor realizada; la captura real de errores del navegador y la subida de source maps no se han probado por separado. Los errores minificados pueden necesitar símbolos.
- La validación física específica de impresora, papel, driver y escala sigue pendiente; la compensación de bordes se calibra por formato y orientación.
