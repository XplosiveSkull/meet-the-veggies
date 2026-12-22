'use strict';

// Two children, one pod. The first hides one to four peas, the second guesses
// how many, and then they swap. Eight turns, a star for each right guess, and
// the peas are only shown once the guess has been made.
function peaGuess($,lib,say,onSpeak,onDone){
 const TURNS=8;
 const dialog=$('guess'),numbers=$('guess-numbers');
 const fill=(text,values)=>String(text??'').replace(/\{(\w+)\}/g,(_,key)=>values[key]??'');
 let turn=0,correct=0,hiding=0,phase='hide',picked=false,onNumber=null,timer;
 const name=i=>say().guessFriend[i];
 const hider=()=>turn%2,guesser=()=>(turn+1)%2;

 function peas(count){
  const row=$('guess-row');
  row.replaceChildren();
  for(let i=0;i<count;i++){
   const pea=document.createElement('span');
   pea.className='pea';
   pea.style.setProperty('--i',i);
   row.append(pea);
  }
 }
 function stars(){
  const row=$('guess-stars');
  row.replaceChildren();
  for(let i=0;i<TURNS;i++){
   const s=document.createElement('span');
   s.className=i<correct?'star on':'star';
   s.innerHTML='<svg><use href="#star"></use></svg>';
   row.append(s);
  }
 }
 // The number buttons are always one to four, in the open language's words.
 function paintNumbers(){
  numbers.replaceChildren();
  for(let n=1;n<=4;n++){
   const b=document.createElement('button');
   b.className='pea-number';b.type='button';
   b.textContent=String(n);
   b.setAttribute('aria-label',say().countWords[n]);
   b.dataset.count=String(n);
   b.onclick=()=>onNumber?.(n);
   numbers.append(b);
  }
 }
 function lock(){
  for(const b of numbers.children)b.disabled=true;
 }
 // The painted name card says who is holding the pod this turn.
 function card(){
  const w=say(),who=phase==='hide'?hider():guesser();
  $('guess-turn').textContent=fill(phase==='hide'?w.guessHide:w.guessGuess,{name:name(who)});
 }
 function showTurn(){
  picked=false;
  const w=say();
  card();
  $('guess-said').textContent='';
  peas(0);
  stars();
  if(phase==='hide'){
   $('guess-ask').textContent=w.guessHideAsk;
   onNumber=hide;
  }else{
   $('guess-ask').textContent=w.guessAsk;
   onNumber=answer;
  }
  paintNumbers();
  for(const b of numbers.children)b.disabled=false;
 }
 function hide(n){
  if(picked||phase!=='hide')return;
  picked=true;
  hiding=n;
  lock();
  // The pod takes the peas and the guessing half of the game begins.
  phase='guess';
  clearTimeout(timer);
  timer=setTimeout(showTurn,420);
 }
 function answer(n){
  if(picked||phase!=='guess')return;
  picked=true;
  const w=say(),right=n===hiding;
  if(right)correct++;
  peas(hiding);
  stars();
  const said=fill(right?w.guessRight:w.guessWrong,{n:w.countWords[hiding]});
  $('guess-said').textContent=said;
  onSpeak?.(said,lang);
  lock();
  clearTimeout(timer);
  timer=setTimeout(()=>{
   if(turn>=TURNS-1)finish();
   else{turn++;phase='hide';showTurn()}
  },right?1250:1900);
 }
 function finish(){
  const w=say();
  $('guess-play').hidden=true;
  $('guess-score').hidden=false;
  $('guess-score-value').textContent=fill(w.quizScore,{n:correct,total:TURNS});
  $('guess-again').textContent=w.guessAgain;
  onDone?.();
  $('guess-again').focus({preventScroll:true});
 }
 function start(){
  clearTimeout(timer);
  turn=correct=hiding=0;phase='hide';picked=false;
  $('guess-play').hidden=false;
  $('guess-score').hidden=true;
  showTurn();
 }
 // A language change rewrites the open card without restarting the turn.
 function relabel(){
  const w=say();
  $('guess-title').textContent=w.guessTitle;
  $('guess-close').setAttribute('aria-label',w.close);
  $('guess-open').querySelector('span').textContent=w.guessOpen;
  $('guess-open').setAttribute('aria-label',w.guessOpen);
  $('guess-again').textContent=w.guessAgain;
  if(!dialog.open)return;
  if($('guess-score').hidden){
   card();
   $('guess-ask').textContent=phase==='hide'?w.guessHideAsk:w.guessAsk;
   paintNumbers();
   for(const b of numbers.children)b.disabled=picked;
  }else $('guess-score-value').textContent=fill(w.quizScore,{n:correct,total:TURNS});
 }

 $('guess-pod').style.backgroundImage='url(art/inside.png)';
 $('guess-open').onclick=()=>{
  if($('garden').open)$('garden').close();
  if($('shelf').open)$('shelf').close();
  dialog.showModal();
  start();
  $('guess-close').focus({preventScroll:true});
 };
 $('guess-again').onclick=start;
 $('guess-close').onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 dialog.onclose=()=>{clearTimeout(timer);onSpeak?.(null)};
 relabel();
 return {start,relabel};
}
