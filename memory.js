'use strict';

// Six pairs of vegetable pictures; matched cards stay face up until the game ends.
function veggieMemory($,lib,say,onSpeak,onDone){
 const PAIRS=6;
 const dialog=$('memory-match'),play=$('memory-play'),score=$('memory-score'),grid=$('memory-grid');
 let cards=[],openCard=-1,matched=new Set(),locked=false,finished=false,timer;
 const fill=(text,values)=>String(text??'').replace(/\{(\w+)\}/g,(_,key)=>values[key]??'');
 function shuffle(list){
  for(let i=list.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));
   [list[i],list[j]]=[list[j],list[i]];
  }
  return list;
 }
 function labelCard(card){
  const visible=card.button.classList.contains('is-up');
  card.button.setAttribute('aria-label',visible?lib[card.id].name[lang]:say().memoryHidden);
  card.button.setAttribute('aria-pressed',String(visible));
 }
 function paintStars(){
  const row=$('memory-stars');
  row.replaceChildren();
  for(let i=0;i<PAIRS;i++){
   const star=document.createElement('span');
   star.className=i<matched.size/2?'star on':'star';
   star.innerHTML='<svg><use href="#star"></use></svg>';
   row.append(star);
  }
 }
 function paintPicture(el,id){
  veggieArt.paintInto(el,id,'inside');
 }
 function makeCard(id,index){
  const button=document.createElement('button');
  button.type='button';button.className='memory-card';
  button.setAttribute('aria-label',say().memoryHidden);button.setAttribute('aria-pressed','false');
  button.innerHTML='<span class="memory-card-inner"><span class="memory-card-back" aria-hidden="true"><svg><use href="#sprout"></use></svg></span><span class="memory-card-face" aria-hidden="true"><span class="memory-picture art"></span></span></span>';
  paintPicture(button.querySelector('.memory-picture'),id);
  const card={id,button,index};
  button.onclick=()=>flip(card);
  return card;
 }
 function flip(card){
  if(locked||matched.has(card.index)||card.index===openCard)return;
  card.button.classList.add('is-up');labelCard(card);
  if(openCard<0){openCard=card.index;return}
  const first=cards[openCard];openCard=-1;
  if(first.id===card.id){
   matched.add(first.index);matched.add(card.index);
   first.button.classList.add('is-matched');card.button.classList.add('is-matched');
   paintStars();
   onSpeak?.(lib[card.id].name[lang],lang);
   if(matched.size===PAIRS*2){
    locked=true;
    timer=setTimeout(finish,650);
   }
   return;
  }
  locked=true;
  timer=setTimeout(()=>{
   first.button.classList.remove('is-up');card.button.classList.remove('is-up');
   labelCard(first);labelCard(card);locked=false;
  },850);
 }
 function deal(){
  const vegetables=shuffle(Array.from({length:lib.length},(_,i)=>i)).slice(0,PAIRS);
  const ids=shuffle(vegetables.flatMap(id=>[id,id]));
  cards=ids.map((id,index)=>makeCard(id,index));
  grid.replaceChildren(...cards.map(card=>card.button));
 }
 function finish(){
  if(finished)return;
  finished=true;
  play.hidden=true;score.hidden=false;
  $('memory-score-value').textContent=fill(say().memoryScore,{n:PAIRS});
  $('memory-again').textContent=say().memoryAgain;
  onDone?.();
  $('memory-again').focus({preventScroll:true});
 }
 function start(){
  clearTimeout(timer);
  openCard=-1;matched=new Set();locked=finished=false;
  play.hidden=false;score.hidden=true;
  deal();paintStars();
 }
 function relabel(){
  const w=say();
  $('memory-title').textContent=w.memoryTitle;
  grid.setAttribute('aria-label',w.memoryBoard);
  $('memory-close').setAttribute('aria-label',w.close);
  $('memory-again').textContent=w.memoryAgain;
  for(const card of cards)labelCard(card);
  if(!score.hidden)$('memory-score-value').textContent=fill(w.memoryScore,{n:PAIRS});
 }
 $('memory-open').onclick=()=>{
  if($('garden').open)$('garden').close();
  if($('shelf').open)$('shelf').close();
  dialog.showModal();start();
  $('memory-close').focus({preventScroll:true});
 };
 $('memory-again').onclick=start;
 $('memory-close').onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 dialog.onclose=()=>{clearTimeout(timer);onSpeak?.(null)};
 return {start,relabel};
}
