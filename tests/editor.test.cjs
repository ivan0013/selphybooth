const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function harness() {
  const script=fs.readFileSync(require('node:path').join(__dirname,'../public/editor.js'),'utf8');
  function node() {
    return { style:{},dataset:{},children:[],get options(){return this.children},classList:{add(){},remove(){},toggle(){}},addEventListener(){},setAttribute(){},removeAttribute(){},append(...a){this.children.push(...a)},replaceChildren(){this.children=[]},remove(){},click(){},hidden:false };
  }
  function canvas() {
    const n=node();
    const context=new Proxy({}, {get(target,key){return target[key]??(()=>{})},set(target,key,value){target[key]=value;return true}});
    n.getContext=()=>context;
    return n;
  }
  const main=canvas(), ids=new Map(),storage=new Map();
  const document={getElementById(id){if(id==='canvas')return main;if(!ids.has(id))ids.set(id,node());return ids.get(id)},createElement(tag){return tag==='canvas'?canvas():node()},querySelectorAll(){return[]},addEventListener(){},body:node()};
  const context=vm.createContext({document,window:{addEventListener(){}},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},Blob,URL,setTimeout,clearTimeout,console,Date,Math});
  vm.runInContext(script.replace(/\}\)\(\);\s*$/,';globalThis.test={state,dims,spec,ensureSlots,rects,refresh,renderedCanvas,withDpi,fresh,fill,presets,countLayout,layoutRects,setOrientation,saveCalibration,loadCalibration};})();'),context);
  return {t:context.test,main,storage};
}
test('all 27 templates, both orientations and both paper formats remain within the sheet with no overlaps',()=>{
 const {t,main}=harness();
 assert.equal(t.presets.length,27);
 assert.deepEqual([main.width,main.height],[1748,1181]);
 for(const paper of ['P','C'])for(const orientation of ['landscape','portrait'])for(const preset of t.presets){
  Object.assign(t.state,{paper,orientation,preset:preset.id,margin:10,gap:10,compX:8,compY:8,customCols:4,customRows:4});t.ensureSlots();
  const {w,h}=t.dims(),W=Math.round(w*300/25.4),H=Math.round(h*300/25.4),bounds=t.rects(W,H);
  assert.equal(bounds.length,t.countLayout(t.spec()));
  for(const r of bounds)assert(r.w>0&&r.h>0&&r.x>=0&&r.y>=0&&r.x+r.w<=W+.01&&r.y+r.h<=H+.01,preset.id);
  for(let i=0;i<bounds.length;i++)for(let j=i+1;j<bounds.length;j++){
    const a=bounds[i],b=bounds[j];
    assert(!(Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>.01&&Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)>.01),preset.id);
  }
  const out=t.renderedCanvas();assert.deepEqual([out.width,out.height],[W,H]);
 }
});
test('mixed layouts preserve requested portrait/landscape frame ratios',()=>{
 const {t}=harness();
 const expected={'three-vvh':[false,false,true],'three-hvv':[true,false,false],'three-vhh':[false,true,true],'three-hhv':[true,true,false],'four-vvhh':[false,false,true,true],'four-hhvv':[true,true,false,false],'five-vvvhh':[false,false,false,true,true],'five-hhvvv':[true,true,false,false,false],'six-mixed':[true,true,false,false,false,false]};
 for(const [id,orientations] of Object.entries(expected)){
  const p=t.presets.find(x=>x.id===id);Object.assign(t.state,{preset:id,orientation:p.orientation});t.ensureSlots();const {w,h}=t.dims();
  assert.deepEqual(Array.from(t.rects(w,h),r=>r.w>r.h),orientations,id);
 }
});
test('calibration profiles are separate, safe and never scale the photo surface across both axes',()=>{
 const {t,storage}=harness();
 assert.equal(t.state.compX,0);assert.equal(t.state.compY,0);
 Object.assign(t.state,{preset:'single',margin:0,gap:0,compX:3,compY:0});t.ensureSlots();t.saveCalibration();
 const r=t.rects(148,100)[0];assert.deepEqual([r.x,r.y,r.w,r.h],[3,0,142,100]);
 t.setOrientation('portrait');assert.deepEqual([t.state.compX,t.state.compY],[0,0]);
 Object.assign(t.state,{compX:1,compY:4});t.saveCalibration();t.setOrientation('landscape');assert.deepEqual([t.state.compX,t.state.compY],[3,0]);
 t.setOrientation('portrait');assert.deepEqual([t.state.compX,t.state.compY],[1,4]);
 t.state.paper='C';t.loadCalibration();assert.deepEqual([t.state.compX,t.state.compY],[0,0]);
 storage.set('selphybooth:calibration:v1:C:portrait','{"x":900,"y":"secret"}');t.loadCalibration();assert.deepEqual([t.state.compX,t.state.compY],[8,0]);
});
test('PNG and JPEG metadata identify 300 ppi',async()=>{
 const {t}=harness();
 const jpeg=new Blob([Uint8Array.from([255,216,255,217])],{type:'image/jpeg'});
 const j=new Uint8Array(await (await t.withDpi(jpeg,'image/jpeg')).arrayBuffer());
 assert.equal(j[13],1);assert.equal(j[14]*256+j[15],300);assert.equal(j[16]*256+j[17],300);
 const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aA18AAAAASUVORK5CYII=','base64');
 const p=Buffer.from(await (await t.withDpi(new Blob([png],{type:'image/png'}),'image/png')).arrayBuffer());
 const i=p.indexOf('pHYs');assert(i>0);assert.equal(p.readUInt32BE(i+4),11811);assert.equal(p.readUInt32BE(i+8),11811);assert.equal(p[i+12],1);
});
