'use strict';

// A name-the-vegetable quiz on the paper page of the shelf dialog.
// Ten rounds: a painted vegetable, three names, one star per correct tap.
function nameQuiz($,lib,say,onSpeak,onCorrect){
  const ROUNDS=10;
  let round=0,correct=0,picked=false,turn=[],timer;
  const pick=()=>{
   const answer=turn[round];
   const wrong=[];
   while(wrong.length<2){
    const n=Math.floor(Math.random()*lib.length);
    if(n!==answer&&!wrong.includes(n))wrong.push(n);
   }
   return [answer,...wrong].sort(()=>Math.random()-.5);
  };
  function paintPicture(el,id){
   // The painted sheets for the first friends, their own plates for the rest.
   veggieArt.paintInto(el,id,'inside');
  }
  function stars(el,count,total){
   el.replaceChildren();
   for(let i=0;i<total;i++){
    const s=document.createElement('span');
    s.className=i<count?'star on':'star';
    s.innerHTML='<svg><use href="#star"></use></svg>';
    el.append(s);
   }
  }
  function speakRound(){
   const word=lib[turn[round]].name[lang];
   onSpeak(word,lang);
  }
  // Fill {name}, {n} and {total} in a phrase from the word list.
  const fill=(text,values)=>text.replace(/\{(\w+)\}/g,(_,key)=>values[key]??'');
  const dialog=$('quiz'),choices=$('quiz-choices');
  function showRound(){
   picked=false;
   $('quiz-said').textContent='';
   $('quiz-progress').textContent=fill(say().quizRound,{n:round+1,total:ROUNDS});
   paintPicture($('quiz-picture'),turn[round]);
   stars($('quiz-stars'),correct,ROUNDS);
   choices.replaceChildren();
   for(const id of pick()){
    const b=document.createElement('button');
    b.className='quiz-choice';
    b.textContent=lib[id].name[lang];
    b.setAttribute('aria-label',lib[id].name[lang]);
    b.onclick=()=>answer(id,b);
    choices.append(b);
   }
  }
  function answer(id,button){
   if(picked)return;
   picked=true;
   const right=id===turn[round];
   button.setAttribute('aria-pressed','true');
   button.classList.add(right?'right':'wrong');
   if(right){correct++;onCorrect?.(turn[round]);}
   // The correct name is always read out, so a wrong tap still teaches it.
   const name=lib[turn[round]].name[lang];
   onSpeak(name,lang);
   $('quiz-said').textContent=fill(right?say().quizRight:say().quizWrong,{name});
   stars($('quiz-stars'),correct,ROUNDS);
   for(const b of choices.children)b.disabled=true;
   clearTimeout(timer);
   timer=setTimeout(()=>{
    if(round===ROUNDS-1)finish();
    else{round++;showRound()}
   },right?1250:1900);
  }
  function finish(){
   $('quiz-play').hidden=true;
   $('quiz-score').hidden=false;
   const w=say();
   $('quiz-score-title').textContent=w.quizDone;
   $('quiz-score-value').textContent=fill(w.quizScore,{n:correct,total:ROUNDS});
   stars($('quiz-score-stars'),correct,ROUNDS);
   $('quiz-score-said').textContent=fill(w.quizScoreSaid,{n:correct,total:ROUNDS});
   $('quiz-again').textContent=w.quizAgain;
   onSpeak(fill(w.quizScoreSaid,{n:correct,total:ROUNDS}),lang);
   $('quiz-again').focus({preventScroll:true});
  }
  function start(){
   clearTimeout(timer);
   round=correct=0;
   turn=Array.from({length:lib.length},(_,i)=>i);
   for(let i=turn.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [turn[i],turn[j]]=[turn[j],turn[i]];
   }
   turn=turn.slice(0,ROUNDS);
   $('quiz-play').hidden=false;
   $('quiz-score').hidden=true;
   showRound();
  }
  // Changing the language mid-quiz rewrites the card in place.
  function relabel(){
   if(dialog.open&&$('quiz-score').hidden)showRound();
   else if(dialog.open)finish();
  }
  $('quiz-open').onclick=()=>{
   $('shelf').close();
   dialog.showModal();
   start();
   speakRound();
  };
  $('quiz-again').onclick=()=>{start();speakRound()};
  $('quiz-close').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
  dialog.onclose=()=>{clearTimeout(timer);onSpeak(null)};
  return {start,relabel};
}