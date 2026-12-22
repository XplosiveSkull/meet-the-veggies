'use strict';

// Count the peas: four shuffled rounds of one to four peas, four big number
// buttons, a star for each right answer and a score line at the end.
function peaCount($,lib,say,onSpeak,onDone){
 const ROUNDS=4,PEA=[10]; // The pea pod's cell in the 4 × 3 watercolour sheet.
 let round=0,correct=0,picked=false,turn=[],timer;
 const fill=(text,values)=>String(text??'').replace(/\{(\w+)\}/g,(_,key)=>values[key]??'');
 const dialog=$('peas'),numbers=$('pea-numbers');

 function peas(count){
  const row=$('pea-row');
  row.replaceChildren();
  for(let i=0;i<count;i++){
   const pea=document.createElement('span');
   pea.className='pea';
   pea.style.setProperty('--i',i);
   row.append(pea);
  }
 }
 function stars(count){
  const el=$('pea-stars');
  el.replaceChildren();
  for(let i=0;i<ROUNDS;i++){
   const s=document.createElement('span');
   s.className=i<count?'star on':'star';
   s.innerHTML='<svg><use href="#star"></use></svg>';
   el.append(s);
  }
 }
 // The number buttons are always one to four, in the open language's words.
 function paintNumbers(){
  numbers.replaceChildren();
  for(let n=1;n<=ROUNDS;n++){
   const b=document.createElement('button');
   b.className='pea-number';
   b.type='button';
   b.textContent=String(n);
   b.setAttribute('aria-label',say().countWords[n]);
   b.dataset.count=String(n);
   b.onclick=()=>answer(n,b);
   numbers.append(b);
  }
 }
 function showRound(){
  picked=false;
  const w=say();
  $('pea-ask').textContent=w.peaAsk;
  $('pea-said').textContent='';
  peas(turn[round]);
  stars(correct);
  paintNumbers();
  for(const b of numbers.children)b.disabled=false;
 }
 function answer(n,button){
  if(picked)return;
  picked=true;
  const w=say(),right=n===turn[round],spoken=w.countWords[turn[round]];
  button.setAttribute('aria-pressed','true');
  button.classList.add(right?'right':'wrong');
  if(right)correct++;
  onSpeak?.(fill(right?w.peaRight:w.peaWrong,{n:spoken}),lang);
  $('pea-said').textContent=fill(right?w.peaRight:w.peaWrong,{n:spoken});
  stars(correct);
  for(const b of numbers.children)b.disabled=true;
  clearTimeout(timer);
  timer=setTimeout(()=>{
   if(round===ROUNDS-1)finish();
   else{round++;showRound()}
  },right?1150:1750);
 }
 function finish(){
  const w=say();
  $('peas-play').hidden=true;
  $('peas-score').hidden=false;
  $('peas-score-value').textContent=fill(w.quizScore,{n:correct,total:ROUNDS});
  $('peas-again').textContent=w.peaAgain;
  onDone?.();
  $('peas-again').focus({preventScroll:true});
 }
 function start(){
  clearTimeout(timer);
  round=correct=0;
  turn=[1,2,3,4].sort(()=>Math.random()-.5);
  $('peas-play').hidden=false;
  $('peas-score').hidden=true;
  showRound();
 }
 // A language change rewrites the open card without restarting the round.
 function relabel(){
  const w=say();
  $('peas-title').textContent=w.peaTitle;
  $('peas-close').setAttribute('aria-label',w.close);
  if(!dialog.open)return;
  if($('peas-score').hidden){
   $('pea-ask').textContent=w.peaAsk;
   paintNumbers();
  }else finish();
 }

 $('pea-open').onclick=()=>{
  if($('garden').open)$('garden').close();
  if($('shelf').open)$('shelf').close();
  dialog.showModal();
  start();
  $('peas-close').focus({preventScroll:true});
 };
 $('peas-again').onclick=start;
 $('peas-close').onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 dialog.onclose=()=>{clearTimeout(timer);onSpeak?.(null)};
 return {start,relabel};
}