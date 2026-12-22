'use strict';

// The garden's sticker page: twenty-eight painted pots stand on two paper
// shelves. A pot holds the friend whose discovery stamp has been earned, and
// the child can pick a sticker up and set it down on another pot. The pots
// still empty are not locked: tapping one opens that friend's page.
function gardenPots($,lib,say,hasStamp,onPick){
 const KEY='veggies-pots';
 const dialog=$('pots'),shelves=$('pots-shelves');
 const fill=(text,values)=>String(text??'').replace(/\{(\w+)\}/g,(_,key)=>values[key]??'');
 const order=()=>Array.from({length:lib.length},(_,i)=>i);
 let slots=load(),pots=[],picked=-1,drag=null,flying=null,suppress=false;

 // The arrangement is a list of the vegetable standing on each pot, so a saved
 // list must be a complete set of the friends with none missing or repeated.
 function load(){
  let saved=null;
  try{saved=JSON.parse(localStorage.getItem(KEY)||'null')}catch{return order()}
  if(!Array.isArray(saved)||saved.length>lib.length)return order();
  const seen=new Set();
  for(const n of saved){
   if(!Number.isInteger(n)||n<0||n>=lib.length||seen.has(n))return order();
   seen.add(n);
  }
  return (()=>{const migrated=[...saved,...order().filter(n=>!seen.has(n))];if(migrated.length!==saved.length){try{localStorage.setItem(KEY,JSON.stringify(migrated))}catch{}}return migrated})();
 }
 function store(){try{localStorage.setItem(KEY,JSON.stringify(slots))}catch{}}

 function build(){
  shelves.replaceChildren();
  pots=[];
  for(let start=0;start<lib.length;start+=10){
   const board=document.createElement('div');
   board.className='pots-shelf';
   for(let j=0;j<10&&start+j<lib.length;j++){
    const slot=start+j;
    const b=document.createElement('button');
    b.type='button';b.className='pot';b.dataset.slot=String(slot);
    b.innerHTML='<span class="pot-sticker" aria-hidden="true"></span>'+
      '<span class="pot-rim" aria-hidden="true"></span><span class="pot-body" aria-hidden="true"></span>';
    b.onclick=()=>{
     if(suppress){suppress=false;return}
     tap(slot);
    };
    pots.push(b);board.append(b);
   }
   shelves.append(board);
  }
 }
 function paint(){
  const w=say();
  pots.forEach((el,slot)=>{
   const id=slots[slot],sticker=el.querySelector('.pot-sticker'),got=hasStamp(id);
   const name=lib[id]?lib[id].name[lang]:'';
   el.classList.toggle('empty',!got);
   el.classList.toggle('picked',picked===slot);
   el.setAttribute('aria-pressed',String(picked===slot));
   el.setAttribute('aria-label',fill(got?w.potsMove:w.potsOpenVeg,{name}));
   if(got)veggieArt.paintInto(sticker,id,'inside');
   else sticker.style.backgroundImage='none';
  });
 }
 function swap(a,b){
  if(a<0||b<0||a===b)return;
  [slots[a],slots[b]]=[slots[b],slots[a]];
  picked=-1;store();paint();
 }
 // A tap either picks a sticker up, sets one down, or opens a friend's page
 // when that pot is still empty.
 function tap(slot){
  const id=slots[slot];
  if(picked>=0){
   if(picked===slot)picked=-1;
   else{swap(picked,slot);return}
   paint();return;
  }
  if(!hasStamp(id)){
   dialog.close();
   onPick(id);
   return;
  }
  picked=slot;
  paint();
 }
 function slotAt(x,y){
  const pot=document.elementFromPoint(x,y)?.closest?.('.pot');
  return pot?Number(pot.dataset.slot):-1;
 }
 function startFlying(slot,e){
  const source=pots[slot].querySelector('.pot-sticker');
  flying=document.createElement('div');
  flying.className='pot-flying';
  flying.style.backgroundImage=source.style.backgroundImage;
  document.body.append(flying);
  pots.forEach(p=>p.classList.remove('over'));
  pots[slot].classList.add('dragging');
  moveFlying(e);
 }
 function moveFlying(e){
  if(!flying)return;
  const size=Math.max(44,Math.min(96,Math.round(innerWidth*.16)));
  flying.style.width=flying.style.height=size+'px';
  flying.style.left=(e.clientX-size/2)+'px';
  flying.style.top=(e.clientY-size*.68)+'px';
  const over=slotAt(e.clientX,e.clientY);
  pots.forEach(p=>p.classList.remove('over'));
  if(over>=0&&over!==(drag?.slot??-1))pots[over].classList.add('over');
 }
 function endFlying(){
  flying?.remove();flying=null;
  pots.forEach(p=>p.classList.remove('dragging','over'));
 }

 shelves.addEventListener('pointerdown',e=>{
  const pot=e.target.closest?.('.pot');
  if(!pot||e.button>0)return;
  suppress=false;
  drag={slot:Number(pot.dataset.slot),x:e.clientX,y:e.clientY,moved:false};
  try{pot.setPointerCapture?.(e.pointerId)}catch{}
 });
 shelves.addEventListener('pointermove',e=>{
  if(!drag)return;
  if(!drag.moved){
   if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<10)return;
   if(!hasStamp(slots[drag.slot])){drag=null;return}
   drag.moved=true;
   startFlying(drag.slot,e);
  }
  moveFlying(e);
 });
 shelves.addEventListener('pointerup',e=>{
  if(!drag)return;
  const {slot,moved}=drag;
  drag=null;
  endFlying();
  if(!moved)return;
  suppress=true;
  const to=slotAt(e.clientX,e.clientY);
  if(to>=0&&to!==slot)swap(slot,to);
 });
 shelves.addEventListener('pointercancel',()=>{drag=null;endFlying()});

 function relabel(){
  const w=say();
  $('pots-title').textContent=w.potsTitle;
  $('pots-hint').textContent=w.potsHint;
  $('pots-clear').textContent=w.potsClear;
  $('pots-close').setAttribute('aria-label',w.close);
  $('pots-open').querySelector('span').textContent=w.potsOpen;
  $('pots-open').setAttribute('aria-label',w.potsOpen);
  $('pots-shelves').setAttribute('aria-label',w.potsTitle);
  paint();
 }
 function open(){
  if($('garden').open)$('garden').close();
  if($('shelf').open)$('shelf').close();
  picked=-1;
  relabel();
  dialog.showModal();
  $('pots-close').focus({preventScroll:true});
 }

 $('pots-open').onclick=open;
 $('pots-close').onclick=()=>dialog.close();
 $('pots-clear').onclick=()=>{
  slots=order();picked=-1;store();paint();
 };
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 dialog.onclose=()=>{drag=null;endFlying()};

 build();
 return {open,relabel};
}
