# SelphyBooth

**Crea composiciones fotográficas para Canon SELPHY desde el navegador.**

Editor web independiente para preparar recuerdos en papel, inspirado en la necesidad real de componer fotos con una CP1300 desde el ordenador. No es una aplicación oficial de Canon ni un controlador de impresora.

## MVP

- 27 plantillas, incluidas composiciones verticales y horizontales mixtas y una cuadrícula personalizable (hasta 16 huecos).
- Añade varias fotos, asigna y reordena los encuadres; ajusta zoom, giro, posición, separación, margen y fondo.
- Postal de 148 × 100 mm y tarjeta de 86 × 54 mm, en horizontal o vertical.
- Exporta JPG/PNG con dimensiones de papel a 300 ppp o abre el diálogo de impresión del sistema.
- Compensación del recorte sin bordes en cada eje, guardada por formato y orientación. Carta de calibración generada en el dispositivo.

Las fotos se decodifican y componen en el navegador: no se almacenan ni se suben a un servidor. No hay cuenta ni base de datos. Recargar la página elimina la sesión de fotos; solo la calibración se conserva en el navegador.

## Ejecutar localmente

```bash
npm ci
npm run dev
# http://localhost:3000
npm test
npm run typecheck
npm run build
```

Para imprimir, comprueba el papel/cartucho, la escala y el modo sin bordes en el diálogo de tu sistema. Usa primero la carta de calibración, mide qué marcas se pierden y aumenta únicamente la compensación del eje correspondiente; la compensación añade un margen alrededor del área útil sin estirar la fotografía. La configuración exacta depende del driver y de la unidad. La web no puede enviar un trabajo directamente a la impresora ni garantizar el área imprimible. HEIC/HEIF solo funciona si el navegador puede decodificar el archivo. Usa JPG/PNG si falla.

## Arquitectura

Aplicación Next.js generada con la fábrica `ivan0013/ideas/templates/mvp`. Conserva el motor Canvas del último prototipo HTML, separado en `public/editor.js`; la página monta el marcado estático y la hoja de estilos. Se mantienen los hooks de observabilidad de la plantilla. No se provisiona Neon porque no se necesita persistencia de servidor.

Contexto de producto: [PRODUCT.md](PRODUCT.md). Sistema visual: [DESIGN.md](DESIGN.md). Instrucciones de agentes y lanzamiento: [AGENTS.md](AGENTS.md).

## Diseño de producto: Impeccable por defecto

La fábrica intenta instalar la **skill oficial [Impeccable](https://impeccable.style/)** dentro de cada nuevo MVP para Codex y GitHub Copilot. Requiere que el generador tenga npm/red disponibles; si falla o se generó copiando la plantilla a mano, ejecuta dentro del MVP:

```bash
npm run design:install
# Comprueba el resultado antes de continuar (Codex: .agents/skills/impeccable)
npm run design:check
```

En el agente: `/impeccable init` (Codex: `$impeccable` con `init`) crea contexto real de producto en `PRODUCT.md`. Usa `shape`/diseño antes de construir pantallas, y `critique`, `audit` y `polish` antes de publicar. Define el aspecto visual en torno al problema real; **no copies la landing ni el CSS iniciales como diseño definitivo**. Revisa el resultado renderizado en móvil y escritorio y elimina copy/estadísticas ficticias. Consulta el checklist en `AGENTS.md` y la [guía de la fábrica](https://github.com/ivan0013/ideas/blob/main/docs/mvp-design.md).

En generación desatendida, el instalador omite los hooks de diseño para evitar prompts. Para activarlos, ejecuta `npm run design:install`, después `/impeccable hooks on`, y acepta la aprobación en tu agente (Codex: `/hooks`). No asumir que los hooks están habilitados solo porque la skill existe.

## Observabilidad estándar: PostHog por defecto

**PostHog Error Tracking ya está integrado** en este MVP para el navegador y los errores de peticiones Next.js en Node.js: no hay que instalar el SDK. Configurar las dos variables de PostHog es un paso estándar antes del lanzamiento. Si falta `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` o `NEXT_PUBLIC_POSTHOG_HOST`, la aplicación sigue funcionando pero no envía errores a PostHog. La captura está desactivada durante el desarrollo. Vercel conserva sus propios logs de ejecución independientemente de PostHog.

1. Usa el **proyecto PostHog compartido** entre los MVPs (créalo en [PostHog](https://posthog.com/) si todavía no existe). Obtén allí el project token público y el host de ingesta de esa misma región.
2. Copia su **project token público** y su host de ingesta (EU o US, según dónde creases el proyecto) a `.env.local` y a las variables de entorno del proyecto Vercel:

   ```env
   NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN=phc_...
   NEXT_PUBLIC_POSTHOG_HOST=https://eu.i.posthog.com
   ```

3. Reconstruye y despliega la app después de añadir las variables (Next.js integra `NEXT_PUBLIC_*` durante el build). Las excepciones no controladas del navegador y los errores de peticiones Next.js en Node.js se enviarán a PostHog. Los eventos incluyen `mvp_slug=selphybooth` para filtrar cada aplicación si todos los MVPs comparten proyecto.
4. Comprueba en un despliegue de prueba un error no sensible y busca `mvp_slug=selphybooth` en PostHog. Elimina el error artificial antes del lanzamiento. Conecta el plugin **PostHog** a ChatGPT y consulta, por ejemplo: «¿Qué errores nuevos tuvo el MVP selphybooth esta semana?». También puedes inspeccionar los logs recientes de Vercel desde ChatGPT.

El checklist operativo del proyecto está en [`AGENTS.md`](AGENTS.md). Si las variables no están presentes, la app funciona, pero no se debe declarar que su observabilidad esté activa. Para los MVPs generados desde la fábrica, existe además la guía [`docs/mvp-observability.md`](https://github.com/ivan0013/ideas/blob/main/docs/mvp-observability.md) en el repositorio matriz.

**Privacidad y límites:** por defecto deshabilitamos la captura de clics, páginas vistas, grabaciones de sesión y persistencia de cookies del SDK en el navegador; el objetivo de esta integración inicial es capturar errores. Si activas analítica o sesiones, incorpora las medidas de privacidad y consentimiento que correspondan. No incluyas datos personales, tokens ni contenido sensible en los mensajes de error. `NEXT_PUBLIC_*` es visible en el navegador: usa exclusivamente el *project token*, nunca una clave privada. El hook del servidor solo se activa en runtime Node.js; si usas Edge, consulta los logs de Vercel o adapta el hook. Las trazas podrían necesitar source maps para mostrar líneas originales.

## Deployment

1. This app has its own existing GitHub repository: `ivan0013/selphybooth`.
2. Push validated changes to the repository.
3. Import into Vercel (Framework: Next.js; root directory `.`).
4. **Configure PostHog project token and regional host in Vercel for this MVP before building/deploying**; see Observabilidad and `AGENTS.md` above.
5. Configure `DATABASE_URL` as a server-side secret only if using Neon.
6. Run migrations through CI or a carefully authorized process **before** deploying code that requires them.
7. Update `ideas/projects/projects.json` with the deployed URL, repo, status and description.

## Security and limits

- Do not place credentials in `NEXT_PUBLIC_*` variables.
- Database operations must stay server-side; authenticated access is **not** included by default. Add Neon Auth and authorization/RLS policies before storing personal data.
- `GET /api/health` intentionally does not reveal database configuration.
- Vercel Hobby is intended for personal, noncommercial use. Verify free-tier quotas before deployment.

## Estado y validación del MVP

- Build de producción, TypeScript y pruebas automatizadas (27 plantillas, ambos formatos y orientaciones, geometría, perfiles de calibración y metadatos de exportación): verificados localmente.
- Prueba de navegador Chromium a 1440 × 940 y 390 × 844: carga de imágenes sintéticas, selección de plantilla y hueco, giro, zoom, cambio de orientación y persistencia de calibración, descarga de JPG/PNG y carta de prueba, preparación del diálogo de impresión; sin errores de ejecución ni peticiones de terceros con observabilidad sin configurar. No hay fotos de Iván en el repositorio.
- Revisión visual: papel siempre visible en escritorio con paneles desplazables; importación inmediata y controles apilados en móvil. Comprobada la navegación y los estados vacíos mediante navegador; todavía no se ha hecho una auditoría de accesibilidad exhaustiva. El detector Impeccable identifica los dos `img` de vista previa e impresión sin `src` al arrancar: se ocultan hasta que el navegador genera una imagen y no son recursos rotos.
- Impeccable instalado para Codex y GitHub Copilot; hooks de aprobación local no activados. Revisión avanzada y calibración con una impresora física pendientes.
- Antes de publicar: configurar el proyecto **compartido** de PostHog y validar un error no sensible en preview, verificar Vercel y completar el checklist de `AGENTS.md`. El catálogo permanece en `building`, sin URL pública hasta completar esas comprobaciones.
