(()=>{
'use strict';
const $=id=>document.getElementById(id);
// A layout is a tree of horizontal and vertical splits. This allows
// unequal frames and spanning rows/columns without imposing a fixed grid.
const X=(...children)=>({axis:'x',children});
const Y=(...children)=>({axis:'y',children});
const W=(axis,weights,...children)=>({axis,weights,children});
const G=(cols,rows)=>Y(...Array.from({length:rows},()=>X(...Array(cols).fill(null))));
const presets=[
 {id:'single',name:'Una foto',category:'grid',cols:1,rows:1},
 {id:'two',name:'Dos fotos',category:'grid',cols:2,rows:1},
 {id:'tworows',name:'Dos apiladas',category:'grid',cols:1,rows:2},
 {id:'four',name:'Cuatro fotos',category:'grid',cols:2,rows:2},
 {id:'three-vvh',name:'2 V + 1 H',category:'mixed',orientation:'portrait',tree:W('y',[.60,.40],X(null,null),null),desc:'Dos verticales arriba y una horizontal debajo'},
 {id:'three-hvv',name:'1 H + 2 V',category:'mixed',orientation:'portrait',tree:W('y',[.40,.60],null,X(null,null)),desc:'Una horizontal arriba y dos verticales debajo'},
 {id:'three-vhh',name:'1 V + 2 H',category:'mixed',orientation:'landscape',tree:W('x',[.36,.64],null,Y(null,null)),desc:'Una vertical a la izquierda y dos horizontales a la derecha'},
 {id:'three-hhv',name:'2 H + 1 V',category:'mixed',orientation:'landscape',tree:W('x',[.64,.36],Y(null,null),null),desc:'Dos horizontales a la izquierda y una vertical a la derecha'},
 {id:'threecols',name:'Tres verticales',category:'grid',orientation:'landscape',cols:3,rows:1},
 {id:'threerows',name:'Tres horizontales',category:'grid',orientation:'portrait',cols:1,rows:3},
 {id:'four-vvhh',name:'2 V + 2 H',category:'mixed',orientation:'landscape',tree:W('x',[.53,.47],X(null,null),Y(null,null)),desc:'Dos verticales a la izquierda y dos horizontales a la derecha'},
 {id:'four-hhvv',name:'2 H + 2 V',category:'mixed',orientation:'landscape',tree:W('x',[.47,.53],Y(null,null),X(null,null)),desc:'Dos horizontales a la izquierda y dos verticales a la derecha'},
 {id:'hero-three',name:'Una grande + 3',category:'mixed',orientation:'landscape',tree:W('x',[.64,.36],null,Y(null,null,null)),desc:'Una foto protagonista y tres pequeñas apiladas'},
 {id:'pano-three',name:'Panorámica + 3',category:'mixed',orientation:'portrait',tree:W('y',[.42,.58],null,X(null,null,null)),desc:'Una horizontal grande sobre tres verticales'},
 {id:'five-vvvhh',name:'3 V + 2 H',category:'mixed',orientation:'landscape',tree:W('y',[.62,.38],X(null,null,null),X(null,null)),desc:'Tres verticales arriba y dos horizontales debajo'},
 {id:'five-hhvvv',name:'2 H + 3 V',category:'mixed',orientation:'landscape',tree:W('y',[.38,.62],X(null,null),X(null,null,null)),desc:'Dos horizontales arriba y tres verticales debajo'},
 {id:'hero-four',name:'Una grande + 4',category:'mixed',orientation:'landscape',tree:W('x',[.57,.43],null,G(2,2)),desc:'Una foto grande junto a una cuadrícula de cuatro'},
 {id:'center-four',name:'Centro + 4',category:'mixed',orientation:'landscape',tree:W('x',[.34,.32,.34],Y(null,null),null,Y(null,null)),desc:'Una foto vertical central y cuatro laterales'},
 {id:'pano-four',name:'Panorámica + 4',category:'mixed',orientation:'portrait',tree:W('y',[.38,.62],null,G(2,2)),desc:'Una foto horizontal grande sobre cuatro fotos'},
 {id:'six-mixed',name:'2 H + 4 V',category:'mixed',orientation:'landscape',tree:W('x',[.54,.46],Y(null,null),G(2,2)),desc:'Dos horizontales y cuatro verticales'},
 {id:'six',name:'Seis fotos',category:'grid',cols:3,rows:2},
 {id:'hero-six',name:'Una grande + 6',category:'mixed',orientation:'landscape',tree:W('x',[.52,.48],null,G(3,2)),desc:'Una protagonista y seis fotos en mosaico'},
 {id:'eight',name:'Ocho fotos',category:'grid',cols:4,rows:2},
 {id:'nine',name:'Nueve fotos',category:'grid',cols:3,rows:3},
 {id:'twelve',name:'Doce fotos',category:'grid',cols:4,rows:3},
 {id:'strip',name:'Fotomatón',category:'grid',orientation:'portrait',cols:2,rows:3},
 {id:'custom',name:'Personalizada',category:'grid',cols:2,rows:2}
];
const paperFormats={P:{width:148,height:100,name:'Postal',note:'Papel postal · KP/RP-108'},C:{width:86,height:54,name:'Tarjeta',note:'Papel tarjeta · cassette específico'}};
const state={assets:[],slots:[],preset:'four',layoutFilter:'all',customCols:2,customRows:2,orientation:'landscape',paper:'P',compX:0,compY:0,margin:2,gap:2,bg:'#ffffff',selected:0};
let assetSeq=0,noticeTimer,dragAsset=null,dragSlot=null,gesture=null,printUrl=null;
const canvas=$('canvas'), ctx=canvas.getContext('2d');
const pxPerMm=300/25.4;
function dims(){const p=paperFormats[state.paper];return state.orientation==='landscape'?{w:p.width,h:p.height}:{w:p.height,h:p.width}}
function presetSpec(p){return p.id==='custom'?{...p,cols:state.customCols,rows:state.customRows}:p}
function spec(){return presetSpec(presets.find(p=>p.id===state.preset))}
function treeFor(p){return p.tree||G(p.cols,p.rows)}
function countCells(tree){return tree===null?1:tree.children.reduce((sum,c)=>sum+countCells(c),0)}
function countLayout(p){return countCells(treeFor(p))}
function fresh(id=null){return {id,fit:'cover',zoom:1,x:0,y:0,rotation:0}}
function activeAsset(slot){return slot&&slot.id!=null?state.assets.find(a=>a.id===slot.id):null}
function safe(n,min,max){return Math.max(min,Math.min(max,n))}
function mm(value){return Number(value).toLocaleString('es-ES',{maximumFractionDigits:1})+' mm'}
function notify(message){$('notice').textContent=message;$('notice').hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').hidden=true,3500)}
function ensureSlots(fillNew=false){const n=countLayout(spec());let used=new Set(state.slots.slice(0,n).map(s=>s.id));state.slots.length=Math.min(state.slots.length,n);while(state.slots.length<n){const a=fillNew?state.assets.find(x=>!used.has(x.id)):null;state.slots.push(fresh(a?.id??null));if(a)used.add(a.id)}state.selected=safe(state.selected,0,n-1)}
function layoutRects(layout,wm,hm,requestedMargin,requestedGap){
 const out=[],tree=treeFor(layout);
 const margin=Math.max(0,Math.min(requestedMargin,(wm-1)/2,(hm-1)/2));
 function walk(node,x,y,w,h){
  if(node===null){out.push({x,y,w,h});return}
  const children=node.children,weights=node.weights||children.map(()=>1),total=weights.reduce((a,b)=>a+b,0),n=children.length;
  const horizontal=node.axis==='x',span=horizontal?w:h;
  // Limit spacing locally so no frame can become negative or overlap,
  // even on the smaller card format with large preset margins.
  const gap=n>1?Math.max(0,Math.min(requestedGap,span/(n-1)*.86)):0;
  const available=span-gap*(n-1);let cursor=horizontal?x:y;
  children.forEach((child,i)=>{const size=available*weights[i]/total;walk(child,horizontal?cursor:x,horizontal?y:cursor,horizontal?size:w,horizontal?h:size);cursor+=size+gap})
 }
 walk(tree,margin,margin,wm-2*margin,hm-2*margin);return out;
}
// Separate calibration for each paper and orientation. No photos or filenames
// are written to storage; disabled storage must not break the editor.
function calibrationKey(){return 'selphybooth:calibration:v1:'+state.paper+':'+state.orientation}
function validComp(n){return typeof n==='number'&&Number.isFinite(n)?safe(n,0,8):0}
function loadCalibration(){state.compX=0;state.compY=0;try{const p=JSON.parse(localStorage.getItem(calibrationKey())||'null');if(p){state.compX=validComp(p.x);state.compY=validComp(p.y)}}catch{}}
function saveCalibration(){try{localStorage.setItem(calibrationKey(),JSON.stringify({x:state.compX,y:state.compY}))}catch{}}
function setOrientation(orientation){if(state.orientation!==orientation){state.orientation=orientation;loadCalibration()}}
function rects(w,h){
 const {w:wm,h:hm}=dims(),cx=Math.max(0,Math.min(state.compX,(wm-1)/2)),cy=Math.max(0,Math.min(state.compY,(hm-1)/2));
 return layoutRects(spec(),wm-2*cx,hm-2*cy,state.margin,state.gap).map(r=>({x:(cx+r.x)*w/wm,y:(cy+r.y)*h/hm,w:r.w*w/wm,h:r.h*h/hm}))
}
function photoGeom(asset,s,r){const turned=s.rotation%180!==0;const iw=turned?asset.img.naturalHeight:asset.img.naturalWidth,ih=turned?asset.img.naturalWidth:asset.img.naturalHeight;const base=s.fit==='contain'?Math.min(r.w/iw,r.h/ih):Math.max(r.w/iw,r.h/ih);const scale=base*s.zoom,dw=iw*scale,dh=ih*scale;return {scale,ox:Math.max(0,(dw-r.w)/2),oy:Math.max(0,(dh-r.h)/2)}}
function paintPhoto(c,asset,s,r){
 const g=photoGeom(asset,s,r);c.save();c.beginPath();c.rect(r.x,r.y,r.w,r.h);c.clip();c.translate(r.x+r.w/2+s.x*g.ox,r.y+r.h/2+s.y*g.oy);c.rotate(s.rotation*Math.PI/180);c.drawImage(asset.img,-asset.img.naturalWidth*g.scale/2,-asset.img.naturalHeight*g.scale/2,asset.img.naturalWidth*g.scale,asset.img.naturalHeight*g.scale);c.restore();
}
function render(c,w,h,preview=false){
 c.save();c.clearRect(0,0,w,h);c.fillStyle=state.bg;c.fillRect(0,0,w,h);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 const rect=rects(w,h);
 rect.forEach((r,i)=>{
  const s=state.slots[i],a=activeAsset(s);if(a)paintPhoto(c,a,s,r);
  else if(preview){
   const dark=state.bg.toLowerCase()==='#141414';c.fillStyle=dark?'#333733':'#eef0eb';c.fillRect(r.x,r.y,r.w,r.h);
   const scale=w/1480,gr=Math.min(r.w,r.h),font=Math.min(23*scale,gr*.11);c.fillStyle=dark?'#aab5a8':'#8c9788';c.font='500 '+font+'px system-ui';c.textAlign='center';c.textBaseline='middle';
   const cx=r.x+r.w/2,cy=r.y+r.h/2;
   c.strokeStyle=dark?'#aab5a8':'#a3aea0';c.lineWidth=2*scale;const icon=Math.min(24*scale,gr*.13);c.beginPath();c.moveTo(cx-icon*.5,cy-icon*.65);c.lineTo(cx+icon*.5,cy-icon*.65);c.moveTo(cx,cy-icon*1.15);c.lineTo(cx,cy-icon*.15);c.stroke();
   if(gr>110*scale)c.fillText('Añadir foto',cx,cy+font*.7);
  }
  if(preview&&i===state.selected){const line=Math.max(2,w/430);c.strokeStyle='#50845e';c.lineWidth=line;c.strokeRect(r.x+line/2,r.y+line/2,Math.max(0,r.w-line),Math.max(0,r.h-line));const radius=w/112,centerX=r.x+radius+line,centerY=r.y+radius+line;if(r.w>radius*3&&r.h>radius*3){c.fillStyle='#315c48';c.beginPath();c.arc(centerX,centerY,radius,0,Math.PI*2);c.fill();c.fillStyle='white';c.font='600 '+radius+'px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(String(i+1),centerX,centerY+radius*.05)}}
 });
 c.restore();
}
function updateCanvas(){const {w,h}=dims(),pw=Math.round(w*pxPerMm),ph=Math.round(h*pxPerMm);if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph}render(ctx,pw,ph,true);const maxWidth=state.orientation==='portrait'?'min(100%, 440px)':'740px';$('paperWrap').style.maxWidth=maxWidth;$('paperWrap').style.setProperty?.('--fit-width','calc('+100*w/h+'dvh - '+265*w/h+'px)');$('horizontalDim').textContent=w+' mm';$('sizeLabel').textContent=w+' × '+h+' mm · '+pw+' × '+ph+' px'+((state.compX||state.compY)?' · Comp. '+mm(state.compX)+' H / '+mm(state.compY)+' V':'');$('stageSubtitle').textContent=spec().name+' · '+state.slots.length+(state.slots.length===1?' foto':' fotos')+' · '+paperFormats[state.paper].name+' '+(state.orientation==='landscape'?'horizontal':'vertical');$('fillStatus').innerHTML='<strong>'+state.slots.filter(s=>activeAsset(s)).length+' de '+state.slots.length+'</strong> espacios ocupados';$('outputName').textContent=paperFormats[state.paper].note;$('canvasTip').textContent=state.assets.length?'Pulsa un hueco para seleccionarlo. Arrastra para encuadrar. Doble clic para cargar otra foto.':'Añade imágenes para empezar. Puedes arrastrarlas a cualquier hueco.';canvas.classList.toggle('has-photo',!!activeAsset(state.slots[state.selected]));const has=state.slots.some(s=>activeAsset(s));['downloadPng','downloadJpg','printBtn'].forEach(id=>$(id).disabled=!has)}
function updateLayoutButtons(resetScroll=false){
 const list=$('layouts'),previousScroll=resetScroll?0:list.scrollTop||0;
 list.replaceChildren();
 const filtered=presets.filter(p=>state.layoutFilter==='all'||p.category===state.layoutFilter);
 $('presetCount').textContent=filtered.length+' plantillas';
 document.querySelectorAll('.layout-filters button').forEach(button=>{const active=button.dataset.filter===state.layoutFilter;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active))});
 filtered.forEach(raw=>{
  const p=presetSpec(raw),b=document.createElement('button');b.className='layout'+(state.preset===p.id?' active':'');b.type='button';b.dataset.layout=p.id;b.title=p.desc||p.name;b.setAttribute('aria-pressed',String(state.preset===p.id));
  const mini=document.createElement('div');mini.className='layout-mini';
  const thumbnail=document.createElement('div');thumbnail.className='mini-paper';
  const orientation=state.preset===p.id?state.orientation:(p.orientation||state.orientation),format=paperFormats[state.paper];
  const pw=orientation==='portrait'?format.height:format.width,ph=orientation==='portrait'?format.width:format.height;
  thumbnail.style.aspectRatio=pw+' / '+ph;
  const minSide=Math.min(pw,ph);
  layoutRects(p,pw,ph,minSide*.045,minSide*.035).forEach(r=>{
   const cell=document.createElement('i');cell.style.left=(100*r.x/pw)+'%';cell.style.top=(100*r.y/ph)+'%';cell.style.width=(100*r.w/pw)+'%';cell.style.height=(100*r.h/ph)+'%';thumbnail.append(cell);
  });
  mini.append(thumbnail);
  const label=document.createElement('span');label.textContent=p.name;b.append(mini,label);
  b.addEventListener('click',()=>{state.preset=p.id;if(p.orientation)setOrientation(p.orientation);ensureSlots(true);refresh()});
  list.append(b)
 });
 list.scrollTop=previousScroll;
 $('customControls').hidden=state.preset!=='custom';$('customControls').style.display=state.preset==='custom'?'grid':'none'
}
function updatePhotoList(){
 $('stageUpload').hidden=!!state.assets.length;
 $('photoCount').textContent=state.assets.length;$('emptyPhotos').hidden=!!state.assets.length;
 const list=$('photoList');list.replaceChildren();let selected=state.slots[state.selected]?.id;
 state.assets.forEach(a=>{const b=document.createElement('button');b.type='button';b.className='thumb'+(state.slots.some(s=>s.id===a.id)?' assigned':'')+(selected===a.id?' selected':'');b.title=a.name+' — pulsa para colocar en el hueco seleccionado';b.draggable=true;b.dataset.asset=a.id;const img=document.createElement('img');img.src=a.url;img.alt=a.name;b.append(img);b.addEventListener('click',()=>place(a.id,state.selected));b.addEventListener('dragstart',e=>{dragAsset=a.id;e.dataTransfer.setData('text/plain','asset:'+a.id);e.dataTransfer.effectAllowed='copy'});b.addEventListener('dragend',()=>{dragAsset=null;$('paper').classList.remove('drag-target')});list.append(b)});
 ['fillBtn','shuffleBtn','clearBtn'].forEach(id=>$(id).disabled=!state.assets.length)
}
function updateControls(){
 const selector=$('slotSelect');
 if(selector.options.length!==state.slots.length){selector.replaceChildren();state.slots.forEach((_,i)=>{const option=document.createElement('option');option.value=String(i);option.textContent='Hueco '+(i+1);selector.append(option)})}
 selector.value=String(state.selected);
 const s=state.slots[state.selected],a=activeAsset(s);$('slotNumber').textContent=(state.selected+1)+' / '+state.slots.length;
 $('selectedName').textContent=a?a.name:'Hueco vacío';$('selectedInfo').textContent=a?a.img.naturalWidth+' × '+a.img.naturalHeight+' px':'Selecciona una imagen';$('selectedImg').hidden=!a;$('selectedPlaceholder').hidden=!!a;if(a)$('selectedImg').src=a.url;else $('selectedImg').removeAttribute('src');$('photoControls').setAttribute('aria-disabled',String(!a));
 ['cover','contain','zoom','panX','panY','rotate','resetCrop','removeSlot'].forEach(id=>$(id).disabled=!a);$('duplicateSlot').disabled=!a||!state.slots.some(t=>!t.id);
 $('cover').classList.toggle('active',s.fit==='cover');$('contain').classList.toggle('active',s.fit==='contain');$('zoom').value=s.zoom;$('zoomVal').value=Math.round(s.zoom*100)+'%';$('panX').value=s.x;$('panY').value=s.y;$('panXVal').value=Math.round(s.x*100);$('panYVal').value=Math.round(s.y*100);
 $('landscape').setAttribute('aria-pressed',String(state.orientation==='landscape'));$('portrait').setAttribute('aria-pressed',String(state.orientation==='portrait'));$('cover').setAttribute('aria-pressed',String(s.fit==='cover'));$('contain').setAttribute('aria-pressed',String(s.fit==='contain'));$('landscape').classList.toggle('active',state.orientation==='landscape');$('portrait').classList.toggle('active',state.orientation==='portrait');$('compXVal').value=mm(state.compX);$('compX').value=state.compX;$('compYVal').value=mm(state.compY);$('compY').value=state.compY;$('marginVal').value=mm(state.margin);$('gapVal').value=mm(state.gap);$('margin').value=state.margin;$('gap').value=state.gap;$('background').value=state.bg;document.querySelectorAll('.swatch').forEach(b=>{const selected=b.dataset.color===state.bg;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected))});
}
function refresh(){updateLayoutButtons();updatePhotoList();updateControls();updateCanvas()}
function select(i){if(i<0||i>=state.slots.length)return;state.selected=i;updateControls();updatePhotoList();updateCanvas()}
function place(id,i){if(!state.assets.some(a=>a.id===id)||i<0)return;state.slots[i]=fresh(id);state.selected=i;refresh()}
function fill(ids){state.slots=Array.from({length:state.slots.length},(_,i)=>fresh(ids[i%ids.length]??null));state.selected=0;refresh()}
function clearAssets(){if(!state.assets.length)return;if(!confirm('¿Quitar todas las fotografías y vaciar la composición?'))return;for(const a of state.assets)URL.revokeObjectURL(a.url);state.assets=[];state.slots=state.slots.map(()=>fresh());state.selected=0;refresh()}
async function importFiles(files,target=null){
 const accepted=[];let failed=0;
 for(const f of files){if(!f.type.startsWith('image/')&&!/\.(jpe?g|png|webp|gif|bmp|avif|heic|heif|tiff?)$/i.test(f.name)){failed++;continue}const url=URL.createObjectURL(f);const img=new Image();try{img.src=url;await img.decode();if(!img.naturalWidth)throw Error('Imagen vacía');const a={id:++assetSeq,name:f.name,url,img};state.assets.push(a);accepted.push(a.id)}catch(err){URL.revokeObjectURL(url);failed++}}
 if(accepted.length){const used=accepted.slice();if(target!==null&&state.slots[target]){state.slots[target]=fresh(used.shift());state.selected=target}for(const id of used){let n=state.slots.findIndex(s=>!s.id);if(n<0)break;state.slots[n]=fresh(id)}}
 refresh();if(failed)notify(accepted.length+' importadas · '+failed+' no compatibles. Convierte HEIC/RAW a JPG si es necesario.');else if(accepted.length)notify(accepted.length===1?'Fotografía añadida':accepted.length+' fotografías añadidas')
}
function getPoint(e){const b=canvas.getBoundingClientRect();return {x:(e.clientX-b.left)*canvas.width/b.width,y:(e.clientY-b.top)*canvas.height/b.height}}
function hit(p){return rects(canvas.width,canvas.height).findIndex(r=>p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h)}
canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;const p=getPoint(e),i=hit(p);if(i<0)return;select(i);const s=state.slots[i],a=activeAsset(s);if(!a)return;gesture={i,p,x:s.x,y:s.y,g:photoGeom(a,s,rects(canvas.width,canvas.height)[i]),moved:false};canvas.setPointerCapture(e.pointerId);canvas.classList.add('dragging')});
canvas.addEventListener('pointermove',e=>{if(!gesture)return;const p=getPoint(e),s=state.slots[gesture.i],dx=p.x-gesture.p.x,dy=p.y-gesture.p.y;gesture.moved=gesture.moved||Math.abs(dx)+Math.abs(dy)>4;if(gesture.g.ox>0)s.x=safe(gesture.x+dx/gesture.g.ox,-1,1);if(gesture.g.oy>0)s.y=safe(gesture.y+dy/gesture.g.oy,-1,1);updateControls();updateCanvas()});
function finishGesture(){gesture=null;canvas.classList.remove('dragging')}canvas.addEventListener('pointerup',finishGesture);canvas.addEventListener('pointercancel',finishGesture);canvas.addEventListener('lostpointercapture',finishGesture);
canvas.addEventListener('dblclick',e=>{const i=hit(getPoint(e));if(i<0)return;select(i);$('fileInput').dataset.target=String(i);$('fileInput').click()});
canvas.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;const i=hit(getPoint(e));if(i<0||!activeAsset(state.slots[i]))return;e.preventDefault();state.selected=i;state.slots[i].zoom=safe(state.slots[i].zoom*(e.deltaY>0?.94:1.06),1,4);updateControls();updateCanvas()},{passive:false});
$('paper').addEventListener('dragover',e=>{e.preventDefault();e.dataTransfer.dropEffect='copy';$('paper').classList.add('drag-target')});$('paper').addEventListener('dragleave',()=> $('paper').classList.remove('drag-target'));$('paper').addEventListener('drop',e=>{e.preventDefault();$('paper').classList.remove('drag-target');let i=hit(getPoint(e));if(i<0)i=state.selected;const data=e.dataTransfer.getData('text/plain');if(e.dataTransfer.files.length){importFiles([...e.dataTransfer.files],i)}else if(data.startsWith('asset:'))place(Number(data.slice(6)),i);else if(dragAsset!==null)place(dragAsset,i);dragAsset=null});
$('upload').onclick=()=>{$('fileInput').dataset.target='';$('fileInput').click()};
$('fileInput').addEventListener('change',e=>{const t=e.target.dataset.target;const files=[...e.target.files];e.target.value='';e.target.dataset.target='';if(files.length)importFiles(files,t!==undefined&&t!==''?Number(t):null)});
$('upload').addEventListener('dragover',e=>{e.preventDefault();$('upload').classList.add('over')});$('upload').addEventListener('dragleave',()=> $('upload').classList.remove('over'));$('upload').addEventListener('drop',e=>{e.preventDefault();$('upload').classList.remove('over');if(e.dataTransfer.files.length)importFiles([...e.dataTransfer.files])});
window.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault()});window.addEventListener('drop',e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault()});
$('fillBtn').onclick=()=>{fill(state.assets.map(a=>a.id));notify('Fotos repartidas por orden')};
$('shuffleBtn').onclick=()=>{const ids=state.assets.map(a=>a.id);for(let i=ids.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}fill(ids)};
$('clearBtn').onclick=clearAssets;
$('customCols').onchange=e=>{state.customCols=Number(e.target.value);ensureSlots(true);refresh()};$('customRows').onchange=e=>{state.customRows=Number(e.target.value);ensureSlots(true);refresh()};
document.querySelectorAll('.layout-filters button').forEach(b=>b.onclick=()=>{state.layoutFilter=b.dataset.filter;updateLayoutButtons(true)});
$('slotSelect').onchange=e=>select(Number(e.target.value));
$('stageUpload').onclick=()=>$('upload').click();
$('paperSize').onchange=e=>{state.paper=e.target.value;loadCalibration();refresh()};
$('landscape').onclick=()=>{setOrientation('landscape');refresh()};$('portrait').onclick=()=>{setOrientation('portrait');refresh()};
['margin','gap','compX','compY'].forEach(id=>$(id).oninput=e=>{state[id]=Number(e.target.value);if(id==='compX'||id==='compY')saveCalibration();updateControls();updateCanvas()});
document.querySelectorAll('.swatch').forEach(b=>b.onclick=()=>{state.bg=b.dataset.color;updateControls();updateCanvas()});$('background').oninput=e=>{state.bg=e.target.value;updateControls();updateCanvas()};
['cover','contain'].forEach(id=>$(id).onclick=()=>{state.slots[state.selected].fit=id;updateControls();updateCanvas()});
['zoom','panX','panY'].forEach((id,i)=>$(id).oninput=e=>{state.slots[state.selected][['zoom','x','y'][i]]=Number(e.target.value);updateControls();updateCanvas()});
$('rotate').onclick=()=>{const s=state.slots[state.selected];s.rotation=(s.rotation+90)%360;s.x=0;s.y=0;updateControls();updateCanvas()};
$('resetCrop').onclick=()=>{const s=state.slots[state.selected];s.zoom=1;s.x=0;s.y=0;updateControls();updateCanvas()};
$('removeSlot').onclick=()=>{state.slots[state.selected]=fresh();refresh()};
$('duplicateSlot').onclick=()=>{const i=state.slots.findIndex(s=>!s.id);if(i<0)return;state.slots[i]={...state.slots[state.selected]};select(i)};
document.addEventListener('keydown',e=>{if(['INPUT','SELECT','TEXTAREA','BUTTON'].includes(document.activeElement.tagName))return;const s=state.slots[state.selected];if(!activeAsset(s))return;const d=e.shiftKey?.15:.04;if(e.key==='ArrowLeft')s.x=safe(s.x-d,-1,1);else if(e.key==='ArrowRight')s.x=safe(s.x+d,-1,1);else if(e.key==='ArrowUp')s.y=safe(s.y-d,-1,1);else if(e.key==='ArrowDown')s.y=safe(s.y+d,-1,1);else return;e.preventDefault();updateControls();updateCanvas()});
function renderedCanvas(){const out=document.createElement('canvas'),{w,h}=dims();out.width=Math.round(w*pxPerMm);out.height=Math.round(h*pxPerMm);render(out.getContext('2d'),out.width,out.height,false);return out}
function asBlob(c,type,quality){return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('No se pudo generar la imagen')),type,quality))}
function crc32(bytes){let crc=-1;for(const b of bytes){crc^=b;for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}return(crc^-1)>>>0}
async function withDpi(blob,type){
 const bytes=new Uint8Array(await blob.arrayBuffer());
 if(type==='image/png'){
  const chunk=new Uint8Array(21),view=new DataView(chunk.buffer);view.setUint32(0,9);chunk.set([112,72,89,115],4);view.setUint32(8,11811);view.setUint32(12,11811);chunk[16]=1;view.setUint32(17,crc32(chunk.subarray(4,17)));
  const parts=[bytes.slice(0,8)];let pos=8,found=false;
  while(pos+12<=bytes.length){const len=new DataView(bytes.buffer,bytes.byteOffset+pos,4).getUint32(0);const end=pos+12+len;if(end>bytes.length)break;const tag=String.fromCharCode(...bytes.slice(pos+4,pos+8));if(tag==='IHDR'){parts.push(bytes.slice(pos,end));parts.push(chunk);found=true}else if(tag!=='pHYs')parts.push(bytes.slice(pos,end));pos=end}
  return found?new Blob(parts,{type}):blob;
 }
 if(type==='image/jpeg'){
  let p=2;
  while(p+4<bytes.length&&bytes[p]===255){const marker=bytes[p+1];if(marker===0xda||marker===0xd9)break;const length=bytes[p+2]*256+bytes[p+3];if(length<2||p+2+length>bytes.length)break;if(marker===0xe0&&length>=16&&String.fromCharCode(...bytes.slice(p+4,p+9))==='JFIF\0'){bytes[p+11]=1;bytes[p+12]=1;bytes[p+13]=44;bytes[p+14]=1;bytes[p+15]=44;return new Blob([bytes],{type})}p+=2+length}
  const app0=new Uint8Array([255,224,0,16,74,70,73,70,0,1,1,1,1,44,1,44,0,0]);return new Blob([bytes.slice(0,2),app0,bytes.slice(2)],{type});
 }
 return blob;
}
async function exportImage(type){try{const out=renderedCanvas();const blob=await withDpi(await asBlob(out,type,.98),type);const link=document.createElement('a');const url=URL.createObjectURL(blob);link.href=url;link.download='selphybooth-'+state.paper.toLowerCase()+'-'+state.preset+'-'+new Date().toISOString().slice(0,10)+(type==='image/png'?'.png':'.jpg');document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);notify('Composición exportada a 300 ppp')}catch(e){notify('No se pudo exportar la composición. Vuelve a intentarlo.')}}
$('downloadPng').onclick=()=>exportImage('image/png');$('downloadJpg').onclick=()=>exportImage('image/jpeg');
$('printBtn').onclick=async()=>{try{const out=renderedCanvas(),{w,h}=dims();if(printUrl)URL.revokeObjectURL(printUrl);printUrl=URL.createObjectURL(await asBlob(out,'image/png'));const image=$('printImage');image.src=printUrl;image.style.width=w+'mm';image.style.height=h+'mm';$('printPage').style.width=w+'mm';$('printPage').style.height=h+'mm';$('print-size').textContent='@page{size:'+w+'mm '+h+'mm;margin:0}';await image.decode();window.print()}catch(e){notify('No se pudo preparar la impresión. Descarga el JPG e imprímelo desde tu sistema.')}};
$('resetCalibration').onclick=()=>{state.compX=0;state.compY=0;saveCalibration();updateControls();updateCanvas();notify('Calibración restablecida')};
$('calibrationCard').onclick=async()=>{
 try {
  const {w,h}=dims(),out=document.createElement('canvas');out.width=Math.round(w*pxPerMm);out.height=Math.round(h*pxPerMm);
  const c=out.getContext('2d');c.scale(out.width/w,out.height/h);c.fillStyle='#fff';c.fillRect(0,0,w,h);
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#222';
  c.font='bold 4px sans-serif';c.fillText('SelphyBooth · calibración',w/2,h/2-8);
  c.font='2.7px sans-serif';c.fillText(w+' × '+h+' mm · 300 ppp',w/2,h/2-2);
  c.fillText('Imprime sin bordes al 100 %',w/2,h/2+3);
  c.fillText('Mide qué marcas se pierden',w/2,h/2+8);
  for(let d=1;d<=8;d++){c.strokeStyle=d%2?'#555':'#111';c.lineWidth=.2;c.strokeRect(d,d,w-2*d,h-2*d);
   c.font='2px sans-serif';c.fillStyle='#111';const m=10+d*3;for(const [x,y] of [[m,d+.65],[m,h-d-.65],[d+.65,m],[w-d-.65,m]])c.fillText(String(d),x,y);}
  const blob=await withDpi(await asBlob(out,'image/jpeg',.98),'image/jpeg'),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='selphybooth-calibracion-'+w+'x'+h+'.jpg';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
  notify('Carta de calibración descargada');
 } catch {notify('No se pudo crear la carta de prueba.')}
};
loadCalibration();ensureSlots();refresh();
})();
