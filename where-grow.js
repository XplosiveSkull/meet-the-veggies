'use strict';

// Four shuffled rounds contrast vegetables growing in soil with those above it.
function whereGrowGame($,lib,say,onSpeak,onDone){
 const ROUNDS=4,SOIL=[0,1,3,7,9,12,17],ABOVE=[2,4,5,6,8,10,11,13,14,15,16,18,19,20,21,22,23,24,25,26,27];
 const dialog=$('where-grow'),play=$('where-play'),score=$('where-score');
 const picture=$('where-picture'),choices=[...$('where-choices').querySelectorAll('.where-choice')];
 let round=0,correct=0,picked=false,turn=[],lastResult=null,timer;
 const fill=(text,values)=>String(text??'').replace(/\{(\w+)\}/g,(_,key)=>values[key]??'');
 function shuffle(list){
  for(let i=list.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));
   [list[i],list[j]]=[list[j],list[i]];
  }
  return list;
 }
 function pictureOf(id){
  veggieArt.paintInto(picture,id,'inside');
  picture.setAttribute('aria-label',lib[id].name[lang]);
 }
 function paintChoices(){
  const w=say();
  for(const button of choices){
   const label=button.dataset.place==='soil'?w.whereSoil:w.whereAbove;
   button.querySelector('span').textContent=label;
   button.setAttribute('aria-label',label);
  }
 }
 function paintStars(count){
  const row=$('where-stars');
  row.replaceChildren();
  for(let i=0;i<ROUNDS;i++){
   const star=document.createElement('span');
   star.className=i<count?'star on':'star';
   star.innerHTML='<svg><use href="#star"></use></svg>';
   row.append(star);
  }
 }
 function roundText(){
  const item=turn[round],w=say();
  $('where-progress').textContent=fill(w.quizRound,{n:round+1,total:ROUNDS});
  $('where-ask').textContent=fill(w.whereAsk,{name:lib[item.id].name[lang]});
  pictureOf(item.id);
 }
 function showRound(){
  picked=false;lastResult=null;
  roundText();paintChoices();paintStars(correct);
  $('where-said').textContent='';
  for(const button of choices){
   button.disabled=false;
   button.classList.remove('is-right','is-wrong');
   button.setAttribute('aria-pressed','false');
  }
 }
 function feedback(result){
  const w=say(),item=result.item;
  const place=item.place==='soil'?w.whereSoilPhrase:w.whereAbovePhrase;
  return fill(result.right?w.whereRight:w.whereWrong,{name:lib[item.id].name[lang],place});
 }
 function answer(button){
  if(picked)return;
  picked=true;
  const item=turn[round],right=button.dataset.place===item.place;
  if(right)correct++;
  for(const choice of choices)choice.disabled=true;
  button.setAttribute('aria-pressed','true');
  button.classList.add(right?'is-right':'is-wrong');
  if(!right)choices.find(choice=>choice.dataset.place===item.place)?.classList.add('is-right');
  lastResult={right,item};
  const said=feedback(lastResult);
  $('where-said').textContent=said;
  onSpeak?.(said,lang);
  paintStars(correct);
  clearTimeout(timer);
  timer=setTimeout(()=>{
   if(round===ROUNDS-1)finish();
   else{round++;showRound()}
  },right?1150:1750);
 }
 function finish(){
  if(!dialog.open||!score.hidden)return;
  const w=say();
  play.hidden=true;score.hidden=false;
  $('where-score-value').textContent=fill(w.quizScore,{n:correct,total:ROUNDS});
  $('where-again').textContent=w.whereAgain;
  onDone?.();
  $('where-again').focus({preventScroll:true});
 }
 function start(){
  clearTimeout(timer);
  round=correct=0;picked=false;lastResult=null;
  const soil=shuffle([...SOIL]).slice(0,2).map(id=>({id,place:'soil'}));
  const above=shuffle([...ABOVE]).slice(0,2).map(id=>({id,place:'above'}));
  turn=shuffle([...soil,...above]);
  play.hidden=false;score.hidden=true;
  showRound();
 }
 function relabel(){
  const w=say();
  $('where-title').textContent=w.whereTitle;
  $('where-close').setAttribute('aria-label',w.close);
  $('where-choices').setAttribute('aria-label',w.whereChoices);
  $('where-again').textContent=w.whereAgain;
  paintChoices();
  if(!dialog.open)return;
  if(score.hidden){
   roundText();
   if(lastResult)$('where-said').textContent=feedback(lastResult);
  }else $('where-score-value').textContent=fill(w.quizScore,{n:correct,total:ROUNDS});
 }
 $('where-open').onclick=()=>{
  if($('garden').open)$('garden').close();
  if($('shelf').open)$('shelf').close();
  relabel();dialog.showModal();start();
  $('where-close').focus({preventScroll:true});
 };
 $('where-close').onclick=()=>dialog.close();
 $('where-again').onclick=start;
 choices.forEach(button=>button.onclick=()=>answer(button));
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 dialog.onclose=()=>{clearTimeout(timer);onSpeak?.(null)};
 relabel();
 return {start,relabel};
}
