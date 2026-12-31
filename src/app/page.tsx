import Script from 'next/script';

// The proven local editor markup is static; user images and names are added
// only by the browser runtime. This keeps the original Canvas workflow intact.
const editorMarkup = `
<header>
  <div class="brandmark" aria-hidden="true"></div><div class="brand">SelphyBooth</div><div class="model">Composiciones para Canon SELPHY</div>
  <div class="header-spacer"></div><span class="offline" title="Las fotos se procesan en tu navegador">Fotos en tu dispositivo</span>
  <div class="head-actions"><button id="downloadPng" title="Descargar composición PNG, 300 ppp">PNG</button><button id="downloadJpg" title="Descargar composición JPG, 300 ppp">Descargar JPG</button><button class="primary" id="printBtn">Imprimir</button></div>
</header>
<main class="workspace">
  <aside class="sidebar left">
    <section class="section">
      <div class="section-title">Tus fotografías <span class="muted" id="photoCount">0</span></div>
      <input aria-label="Seleccionar fotografías" id="fileInput" type="file" accept="image/*,.heic,.heif" multiple class="sr-only">
      <button class="drop" id="upload" style="width:100%;font-weight:400"><span class="upload-icon" aria-hidden="true">+</span><strong>Añadir fotos</strong><span class="muted">o arrastra aquí tus imágenes</span></button>
      <div id="emptyPhotos" class="empty-msg">Tus imágenes aparecerán aquí.</div>
      <div id="photoList" class="photo-list" role="group" aria-label="Fotografías importadas"></div>
      <div class="small-actions"><button class="tiny" id="fillBtn" title="Repartir las fotos por orden (repite si faltan)">Rellenar</button><button class="tiny" id="shuffleBtn" title="Repartir en orden aleatorio (repite si faltan)">Mezclar</button><button class="tiny quiet danger" id="clearBtn">Vaciar</button></div>
    </section>
    <section class="section">
      <div class="section-title">Composición <span class="muted" id="presetCount"></span></div>
      <div class="layout-filters" role="group" aria-label="Filtrar plantillas"><button data-filter="all" class="active">Todas</button><button data-filter="grid">Cuadrículas</button><button data-filter="mixed">Mixtas</button></div>
      <div class="layout-grid" id="layouts"></div>
      <p class="preset-help">V = vertical · H = horizontal. Las plantillas mixtas ajustan la orientación automáticamente.</p>
      <div class="custom-grid" id="customControls" hidden>
        <label><span class="field-label">Columnas</span><select id="customCols" class="control-select"><option>1</option><option selected>2</option><option>3</option><option>4</option></select></label>
        <label><span class="field-label">Filas</span><select id="customRows" class="control-select"><option>1</option><option selected>2</option><option>3</option><option>4</option></select></label>
      </div>
    </section>
  </aside>
  <section class="stage">
    <div class="stage-top"><div><h1 class="stage-title">Tu composición</h1><div class="muted" id="stageSubtitle">4 fotos · Postal horizontal</div></div><div class="stage-badge">300 ppp</div></div>
    <div class="board">
      <div class="paper-wrap" id="paperWrap">
        <div class="dimline"><span class="dimension" id="horizontalDim">148 mm</span></div>
        <div class="paper" id="paper"><canvas id="canvas" width="1748" height="1181" role="img" aria-label="Vista previa de la composición. Pulsa una foto para seleccionarla y arrastra para ajustar el encuadre."></canvas></div>
        <span class="dimension" id="sizeLabel">148 × 100 mm · 1748 × 1181 px</span>
      </div>
      <button id="stageUpload" class="primary stage-upload">Añadir fotos</button>
      <div class="canvas-tip" id="canvasTip">Añade imágenes para empezar. Puedes arrastrarlas a cualquier hueco.</div>
    </div>
    <div class="stage-foot"><span id="fillStatus" aria-live="polite"><strong>0 de 4</strong> espacios ocupados</span><span id="outputName">Papel postal · KP/RP-108</span></div>
  </section>
  <aside class="sidebar right">
    <section class="section">
      <div class="section-title">Papel y márgenes</div>
      <label class="field-label" for="paperSize">Formato de papel</label>
      <select class="control-select" id="paperSize"><option value="P">Postal (148 × 100 mm)</option><option value="C">Tarjeta (86 × 54 mm)</option></select>
      <div class="sub" style="margin:12px 0 5px">Orientación</div>
      <div class="orientation"><button id="landscape" class="active">Horizontal</button><button id="portrait">Vertical</button></div>
      <details class="calibration" id="calibration"><summary>Calibrar recorte de impresión</summary><div class="range-row"><label class="range-label" for="compX">Compensar izquierda/derecha <output id="compXVal">0 mm</output></label><input id="compX" type="range" min="0" max="8" step=".5" value="0"></div>
      <div class="range-row"><label class="range-label" for="compY">Compensar arriba/abajo <output id="compYVal">0 mm</output></label><input id="compY" type="range" min="0" max="8" step=".5" value="0"><p class="muted" style="font-size:12px;margin:6px 0 0">Milímetros por lado. Si tu impresora recorta, aumenta solo el eje afectado. Se guarda un ajuste por formato y orientación.</p></div><div class="button-row"><button id="calibrationCard">Descargar carta de prueba</button><button id="resetCalibration">Restablecer</button></div></details>
      <div class="range-row"><label class="range-label" for="margin">Margen exterior <output id="marginVal">2 mm</output></label><input id="margin" type="range" min="0" max="10" step=".5" value="2"></div>
      <div class="range-row"><label class="range-label" for="gap">Separación <output id="gapVal">2 mm</output></label><input id="gap" type="range" min="0" max="10" step=".5" value="2"></div>
      <div class="color-row"><span>Fondo</span><div class="color-palette" role="group" aria-label="Color de fondo"><button class="swatch active" aria-pressed="true" data-color="#ffffff" aria-label="Fondo blanco" title="Blanco" style="background:#fff"></button><button class="swatch" aria-pressed="false" data-color="#141414" aria-label="Fondo negro" title="Negro" style="background:#141414"></button><button class="swatch" aria-pressed="false" data-color="#eae1d2" aria-label="Fondo crema" title="Crema" style="background:#eae1d2"></button><input type="color" class="custom-color" id="background" value="#ffffff" title="Color personalizado" aria-label="Color de fondo personalizado"></div></div>
    </section>
    <section class="section">
      <div class="section-title">Ajustar fotografía <span class="muted" id="slotNumber">1 / 4</span></div>
      <label class="field-label" for="slotSelect">Hueco que quieres ajustar</label><select class="control-select" id="slotSelect"></select>
      <div class="photo-meta"><img id="selectedImg" class="mini-preview" alt="" hidden><div id="selectedPlaceholder" class="mini-preview"></div><div class="photo-meta-text"><strong id="selectedName">Hueco vacío</strong><span id="selectedInfo" class="muted">Selecciona una imagen</span></div></div>
      <div class="photo-controls" id="photoControls" aria-disabled="true">
        <label class="field-label">Encuadre</label>
        <div class="fit-switch"><button id="cover" class="active">Rellenar</button><button id="contain">Encajar</button></div>
        <div class="range-row"><label class="range-label" for="zoom">Zoom <output id="zoomVal">100%</output></label><input id="zoom" type="range" min="1" max="4" step=".02" value="1"></div>
        <div class="range-row"><label class="range-label" for="panX">Posición horizontal <output id="panXVal">0</output></label><input id="panX" type="range" min="-1" max="1" step=".02" value="0"></div>
        <div class="range-row"><label class="range-label" for="panY">Posición vertical <output id="panYVal">0</output></label><input id="panY" type="range" min="-1" max="1" step=".02" value="0"></div>
        <div class="button-row"><button id="rotate" title="Girar 90 grados">Girar ↻</button><button id="resetCrop">Centrar</button><button id="removeSlot" class="danger">Quitar</button></div>
      </div>
      <div class="button-row"><button id="duplicateSlot" title="Copiar esta foto en otro hueco libre">Duplicar foto</button></div>
    </section>
    <section class="section">
      <div class="print-note"><strong>Antes de imprimir</strong>Selecciona la SELPHY, su tamaño de papel y la escala al 100 %; desactiva cabeceras y pies. El modo sin bordes puede recortar los extremos. Compensa solo los lados afectados. Si usas impresión con bordes, vuelve a calibrar. SelphyBooth no controla el driver de impresión.</div>
    </section>
  </aside>
</main>
<div id="notice" class="notice" role="status" hidden></div>
<div class="print-page" id="printPage"><img id="printImage" alt="Composición lista para imprimir"></div>
`;

export default function Home() {
  return (
    <>
      <style id="print-size">{'@page{size:148mm 100mm;margin:0}'}</style>
      <div id="editor" dangerouslySetInnerHTML={{ __html: editorMarkup }} />
      <noscript>Activa JavaScript para preparar tus composiciones en SelphyBooth.</noscript>
      <Script src="/editor.js" strategy="afterInteractive" />
    </>
  );
}
