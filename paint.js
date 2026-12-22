'use strict';

// A finger-colouring sheet: the chosen vegetable printed in palest grey, six
// paint colours, an eraser and a clear, and a yellow done button.
function paintSheet($,lib,say,onDone,getVeg){
 const COLOURS=['orange','red','green','yellow','purple','pink'];
 const HEX={orange:'#e8862a',red:'#c43a2c',green:'#5d9331',yellow:'#e8bf28',purple:'#7a4b9b',pink:'#e2809f'};
 // The printed inside sheet covers twelve friends; the later ones bring their
 // own painted plate, which is printed through the same path.
 const CELLS=4,ROWS=3;
 const picture=$('paint-picture'),ink=$('paint-ink');
 const paper=picture.getContext('2d'),strokes=ink.getContext('2d');
 let colour=HEX.orange,erasing=false,drawing=false,last=null,veg=0,W=0,H=0,sheet;

 function size(){
  const dpr=Math.min(3,Math.max(2,devicePixelRatio||2));
  const w=Math.round(ink.clientWidth*dpr),h=Math.round(ink.clientHeight*dpr);
  if(!w||!h||(w===W&&h===H))return false;
  W=picture.width=ink.width=w;H=picture.height=ink.height=h;
  return true;
 }
 // The vegetable sits in the upper two thirds, drawn as a pale grey print so
 // the paint on top reads as the child's own colouring.
 function print(){
  paper.clearRect(0,0,W,H);
  if(!W)return;
  const own=veg>=veggieArt.PRINTED&&veggieArt.plate(veg,'inside');
  const source=own||(sheet?.naturalWidth?sheet:null);
  if(!source)return;
  const sw=source.naturalWidth||source.width,sh=source.naturalHeight||source.height;
  const cellW=sw/CELLS,cellH=sh/ROWS;
  const sx=own?0:(veg%CELLS)*cellW,sy=own?0:Math.floor(veg/CELLS)*cellH;
  // The greyed outline fills the upper two thirds of the sheet.
  const high=H*2/3;
  const box=Math.min(W*.96/cellW,high/cellH);
  const w=cellW*box,h=cellH*box;
  paper.drawImage(source,sx,sy,own?sw:cellW,own?sh:cellH,(W-w)/2,(high-h)/2,w,h);
  paper.restore();
 }
 function resize(){
  if(!size())return;
  print();
 }
 new ResizeObserver(resize).observe(ink);

 function brushWidth(){return Math.max(10,W*.045)}
 function point(e){
  const r=ink.getBoundingClientRect();
  return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height];
 }
 function stroke(from,to){
  strokes.save();
  strokes.lineCap=strokes.lineJoin='round';
  strokes.lineWidth=brushWidth();
  strokes.globalCompositeOperation=erasing?'destination-out':'source-over';
  strokes.strokeStyle=colour;
  strokes.beginPath();
  strokes.moveTo(from[0],from[1]);
  strokes.quadraticCurveTo(from[0],from[1],(from[0]+to[0])/2,(from[1]+to[1])/2);
  strokes.lineTo(to[0],to[1]);
  strokes.stroke();
  // A dot so a single tap still leaves a mark.
  strokes.beginPath();
  strokes.arc(to[0],to[1],strokes.lineWidth/2,0,Math.PI*2);
  strokes.fillStyle=colour;
  if(!erasing)strokes.fill();
  strokes.restore();
 }
 ink.addEventListener('pointerdown',e=>{
  if(e.button>0)return;
  try{ink.setPointerCapture?.(e.pointerId)}catch{}
  drawing=true;last=point(e);
  stroke(last,last);
  e.preventDefault();
 });
 ink.addEventListener('pointermove',e=>{
  if(!drawing)return;
  const next=point(e);
  stroke(last,next);last=next;
  e.preventDefault();
 });
 function stop(){
  drawing=false;last=null;
 }
 ink.addEventListener('pointerup',stop);
 ink.addEventListener('pointercancel',stop);
 ink.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')stop()});

 function choose(name){
  const w=say();
  colour=HEX[name];erasing=false;
  for(const b of $('paint-colours').children){
   b.setAttribute('aria-pressed',String(b.dataset.colour===name));
  }
  $('paint-erase').setAttribute('aria-pressed','false');
  ink.setAttribute('aria-label',w.paintHint.replace('{name}',lib[veg].name[lang])+', '+w.paintColours[name]);
 }
 function setErase(on){
  erasing=on;
  $('paint-erase').setAttribute('aria-pressed',String(on));
  if(on)for(const b of $('paint-colours').children)b.setAttribute('aria-pressed','false');
 }
 function clearInk(){
  strokes.clearRect(0,0,W,H);
 }

 function build(){
  const w=say(),row=$('paint-colours');
  row.replaceChildren();
  for(const name of COLOURS){
   const b=document.createElement('button');
   b.type='button';
   b.className='paint-swatch';
   b.dataset.colour=name;
   b.style.setProperty('--paint',HEX[name]);
   b.setAttribute('aria-label',w.paintColours[name]);
   b.setAttribute('aria-pressed',String(HEX[name]===colour));
   b.onclick=()=>choose(name);
   row.append(b);
  }
  const erase=$('paint-erase');
  erase.setAttribute('aria-label',w.paintEraser);
  erase.onclick=()=>setErase(!erasing);
  const clear=$('paint-clear');
  clear.setAttribute('aria-label',w.paintClear);
  clear.onclick=clearInk;
  $('paint-done').textContent=w.paintDone;
  $('paint-close').setAttribute('aria-label',w.close);
 }
 function relabel(){
  const w=say();
  $('paint-title').textContent=w.paintTitle;
  $('paint-open').querySelector('span').textContent=w.paintOpen;
  $('paint-open').setAttribute('aria-label',w.paintOpen);
  build();
  ink.setAttribute('aria-label',w.paintHint.replace('{name}',lib[veg].name[lang]));
 }
 function open(){
  veg=Math.max(0,Math.min(lib.length-1,Number(getVeg?.())||0));
  if($('garden').open)$('garden').close();
  if($('shelf').open)$('shelf').close();
  relabel();
  $('paint').showModal();
  resize();
  print();
  clearInk();
  if(!ink.width)requestAnimationFrame(resize);
  $('paint-close').focus({preventScroll:true});
 }
 $('paint-open').onclick=open;
 $('paint-close').onclick=()=>$('paint').close();
 $('paint').onclick=e=>{if(e.target===$('paint'))$('paint').close()};
 // Finishing records the sheet, whether or not the paper was scribbled on.
 $('paint-done').onclick=()=>{
  onDone?.();
  $('paint').close();
 };
 relabel();
 return {
  relabel,
  load(img){sheet=img;print()},
  get open(){return $('paint').open}
 };
}