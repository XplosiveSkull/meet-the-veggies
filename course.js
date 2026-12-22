'use strict';

// The learning journey: the twenty friends laid out as a course of four units.
// Every friend is one lesson, and every lesson is four steps the book already
// offers — hear the story, look inside, dance together and say the name.
// Ticking them is remembered on the device; nothing in the course is locked.
function learningCourse($,lib,say,onSpeak,hooks){
 const PER_UNIT=5;
 const STEPS=['listen','inside','dance','name'];
 // Where a friend grows, for the review's growing question.
 const SOIL=[0,1,3,7,9,12,17,20,21,22],VINE=[8,10,19,23];
 const dialog=$('course'),mapView=$('course-map-view'),lessonView=$('course-lesson-view'),reviewView=$('course-review-view'),certView=$('course-cert-view');
 const fill=(text,values)=>String(text??'').replace(/\{(\w+)\}/g,(_,key)=>values[key]??'');
 const units=Math.ceil(lib.length/PER_UNIT);
 let lessonId=0,locked=false,timer=0;
 let review={unit:0,round:0,right:0,clean:true,turn:[],picked:false};
 // A friend whose name was answered wrong in a lesson check waits in a small
 // row at the top of the map until named right. Only the device remembers it.
 const MISSED_KEY='veggies-missed';
 const missed=loadMissed();
 function loadMissed(){
  try{
   const saved=JSON.parse(localStorage.getItem(MISSED_KEY)||'[]');
   return Array.isArray(saved)?[...new Set(saved.filter(id=>Number.isInteger(id)&&id>=0&&id<lib.length))]:[];
  }catch{return []}
 }
 function storeMissed(){try{localStorage.setItem(MISSED_KEY,JSON.stringify(missed))}catch{}}
 function missName(id){
  if(!missed.includes(id)){missed.push(id);storeMissed()}
 }
 function nameRight(id){
  const k=missed.indexOf(id);
  if(k>=0){missed.splice(k,1);storeMissed()}
 }

 function stepLabel(key){
  const w=say();
  return key==='listen'?w.courseStepListen:key==='inside'?w.courseStepInside:
   key==='dance'?w.courseStepDance:w.courseStepName;
 }
 function doneCount(){
  let n=0;
  for(let i=0;i<lib.length;i++)if(hooks.steps(i).done)n++;
  return n;
 }
 // The next lesson that is not finished yet, walking forward from `from` and
 // wrapping around the course. -1 means every lesson is done.
 function nextLesson(from=-1){
  for(let k=1;k<=lib.length;k++){
   const i=(from+k+lib.length)%lib.length;
   if(!hooks.steps(i).done)return i;
  }
  return -1;
 }
 function lessonRow(i){
  const w=say(),s=hooks.steps(i),item=lib[i];
  const b=document.createElement('button');
  b.type='button';b.className='course-lesson'+(s.done?' done':'');
  const num=document.createElement('span');
  num.className='course-num';num.textContent=i+1;
  const pic=document.createElement('span');
  pic.className='course-thumb';pic.setAttribute('aria-hidden','true');
  veggieArt.paintInto(pic,i,'inside');
  const name=document.createElement('span');
  name.className='course-lesson-name';name.textContent=item.name[lang];
  b.append(num,pic,name);
  if(s.done){
   const star=document.createElement('span');
   star.className='course-star';star.setAttribute('aria-hidden','true');
   star.innerHTML='<svg><use href="#star"></use></svg>';
   b.append(star);
  }else{
   const dots=document.createElement('span');
   dots.className='course-dots';dots.setAttribute('aria-hidden','true');
   for(const key of STEPS){
    const dot=document.createElement('i');
    if(s[key])dot.className='on';
    dots.append(dot);
   }
   b.append(dots);
  }
  b.setAttribute('aria-label',fill(w.courseRow,{n:i+1,name:item.name[lang]})+(s.done?' · '+w.courseStepDone:''));
  b.onclick=()=>openLesson(i);
  return b;
 }
 // Names answered wrong wait in a row at the top of the map. Tapping one opens
 // that lesson's name check again; naming it right takes the friend off the row.
 function paintAgain(){
  const w=say(),box=$('course-again'),row=$('course-again-row');
  box.hidden=!missed.length;
  $('course-again-title').textContent=w.againTitle;
  row.replaceChildren();
  for(const id of missed){
   const b=document.createElement('button'),pic=document.createElement('span'),name=document.createElement('span');
   b.type='button';b.className='course-again-friend';
   b.setAttribute('aria-label',fill(w.againRow,{name:lib[id].name[lang]}));
   pic.className='course-again-pic';pic.setAttribute('aria-hidden','true');
   veggieArt.paintInto(pic,id,'inside');
   name.className='course-again-name';name.textContent=lib[id].name[lang];
   b.append(pic,name);
   b.onclick=()=>{openLesson(id);showCheck();};
   row.append(b);
  }
 }
 function paintMap(){
  const w=say();
  $('course-count').textContent=fill(w.courseCount,{n:doneCount(),total:lib.length});
  paintAgain();
  const box=$('course-units');
  box.replaceChildren();
  for(let u=0;u<units;u++){
   const start=u*PER_UNIT,end=Math.min(lib.length,start+PER_UNIT);
   const unit=document.createElement('section');
   unit.className='course-unit';
   const head=document.createElement('h3');
   head.className='course-unit-head';
   const name=document.createElement('span');
   name.className='course-unit-name';name.textContent=w.courseUnits[u]||'';
   let got=0;
   for(let i=start;i<end;i++)if(hooks.steps(i).done)got++;
   const tally=document.createElement('span');
   tally.className='course-unit-count';tally.textContent=got+' / '+(end-start);
   if(got===end-start)unit.classList.add('done');
   head.append(name,tally);
   if(hooks.hasRosette?.(u)){
    const rosette=document.createElement('span');
    rosette.className='course-rosette';rosette.setAttribute('aria-hidden','true');
    rosette.innerHTML='<svg><use href="#rosette"></use></svg>';
    head.append(rosette);
   }
   // The unit's review opens once all five of its lessons are finished.
   if(got===end-start&&start<end){
    const reviewBtn=document.createElement('button');
    reviewBtn.type='button';reviewBtn.className='course-review';
    reviewBtn.textContent=w.reviewOpen;
    reviewBtn.setAttribute('aria-label',w.reviewOpen+' · '+(w.courseUnits[u]||''));
    reviewBtn.onclick=()=>openReview(u);
    head.append(reviewBtn);
   }
   unit.append(head);
   const list=document.createElement('div');
   list.className='course-lessons';
   for(let i=start;i<end;i++)list.append(lessonRow(i));
   unit.append(list);box.append(unit);
  }
  const next=nextLesson(-1);
  $('course-continue').hidden=next<0;
  $('course-continue').onclick=()=>{if(next>=0)openLesson(next)};
  $('course-cheer').hidden=next>=0;
  $('course-cheer').textContent=w.courseAllDone;
  // The certificate is offered once every lesson is finished.
  const complete=next<0;
  $('cert-open').hidden=!complete;
  $('cert-open-label').textContent=w.certOpen;
  $('cert-open').setAttribute('aria-label',w.certOpen);
 }
 // The cream paper certificate: the day, the child's own name, a garland of the
 // twenty painted friends and a gold seal.
 function certDate(){
  const stamp=hooks.certificate?.()?.date||Date.now();
  const d=new Date(stamp);
  return d.toLocaleDateString(lang==='ta'?'ta-IN':'en-GB',{day:'numeric',month:'long',year:'numeric'});
 }
 function paintCertificate(){
  const w=say(),saved=hooks.certificate?.()||null;
  $('cert-kicker').textContent=w.certKicker;
  $('cert-title').textContent=w.certTitle;
  $('cert-line').textContent=w.certLine;
  $('cert-date').textContent=fill(w.certDate,{date:certDate()});
  $('cert-save').textContent=w.certSave;
  $('cert-back').textContent='← '+w.courseBack;
  const name=$('cert-name');
  name.setAttribute('aria-label',w.certNameHint);
  name.setAttribute('data-hint',w.certNameHint);
  name.textContent=saved?saved.name:'';
  $('cert-said').textContent=saved?w.certSaved:'';
  const garland=$('cert-garland');
  garland.replaceChildren();
  for(let i=0;i<lib.length;i++){
   const pic=document.createElement('span');
   pic.className='cert-friend';
   veggieArt.paintInto(pic,i,'inside');
   garland.append(pic);
  }
 }
 function openCertificate(){
  clearTimeout(timer);locked=false;
  mapView.hidden=true;lessonView.hidden=true;reviewView.hidden=true;certView.hidden=false;
  dialog.setAttribute('aria-labelledby','cert-title');
  dialog.scrollTop=0;
  paintCertificate();
  $('cert-back').focus({preventScroll:true});
 }
 // A unit review asks five quick mixed questions about that unit's five
 // friends: name the picture, where it grows, and how many peas.
 function reviewTurn(unit){
  const start=unit*PER_UNIT;
  const ids=[];
  for(let i=start;i<Math.min(lib.length,start+PER_UNIT);i++)ids.push(i);
  return ids.map((id,index)=>({id,kind:['name','grow','peas','name','grow'][index%5]}));
 }
 function paintReviewStars(){
  const row=$('review-stars');
  row.replaceChildren();
  for(let i=0;i<review.turn.length;i++){
   const star=document.createElement('span');
   star.className=i<review.right?'star on':'star';
   star.innerHTML='<svg><use href="#star"></use></svg>';
   row.append(star);
  }
 }
 function reviewChoices(ask,choices,onPick){
  $('review-ask').textContent=ask;
  const box=$('review-choices');
  box.replaceChildren();
  for(const choice of choices){
   const b=document.createElement('button');
   b.type='button';b.className='course-choice';
   if(choice.picture){
    const pic=document.createElement('span');
    pic.className='course-choice-pic art';pic.setAttribute('aria-hidden','true');
    veggieArt.paintInto(pic,choice.picture,'inside');
    b.append(pic);
   }
   if(choice.right)b.dataset.right='1';
   const label=document.createElement('span');
   label.className='course-choice-name';label.textContent=choice.label;
   b.append(label);
   b.onclick=()=>onPick(choice,b);
   box.append(b);
  }
 }
 function showReviewRound(){
  const w=say(),item=review.turn[review.round],name=lib[item.id].name[lang];
  review.picked=false;
  $('review-count').textContent=fill(w.reviewCount,{n:review.round+1,total:review.turn.length});
  paintReviewStars();
  $('review-said').textContent='';
  $('review-again').hidden=true;
  $('review-picture').hidden=true;
  if(item.kind==='name'){
   // The picture is the question here, so it takes the place above the choices.
   $('review-picture').hidden=false;
   veggieArt.paintInto($('review-picture'),item.id,'inside');
   const picks=[item.id];
   while(picks.length<3){
    const n=Math.floor(Math.random()*lib.length);
    if(!picks.includes(n))picks.push(n);
   }
   picks.sort(()=>Math.random()-.5);
   reviewChoices(w.reviewAskName,picks.map(id=>({
    label:lib[id].name[lang],right:id===item.id,answer:name
   })),pickReview);
   onSpeak?.(w.reviewAskName);
  }else if(item.kind==='grow'){
   const place=SOIL.includes(item.id)?'soil':'vine';
   reviewChoices(w.reviewAskGrow,[
    {label:w.whereSoil,right:place==='soil',answer:w.whereSoil},
    {label:w.whereVine,right:place==='vine',answer:w.whereVine}
   ],pickReview);
   onSpeak?.(w.reviewAskGrow.replace('{name}',name));
  }else{
   const count=1+Math.floor(Math.random()*4);
   review.peas=count;
   reviewChoices(w.reviewAskPeas,[1,2,3,4].map(n=>({
    label:String(n),right:n===count,answer:w.countWords[count]
   })),pickReview);
   onSpeak?.(w.reviewAskPeas);
  }
 }
 function pickReview(choice,button){
  if(review.picked)return;
  review.picked=true;
  const w=say();
  if(choice.right){
   review.right++;
   button.classList.add('right');
  }else{
   review.clean=false;
   button.classList.add('wrong');
   for(const b of $('review-choices').children){
    if(b.dataset.right==='1')b.classList.add('right');
   }
  }
  for(const b of $('review-choices').children)b.disabled=true;
  paintReviewStars();
  const said=choice.right?w.reviewRight:fill(w.reviewWrong,{answer:choice.answer});
  $('review-said').textContent=said;
  onSpeak?.(said);
  clearTimeout(timer);
  timer=setTimeout(()=>{
   if(review.round>=review.turn.length-1)finishReview();
   else{review.round++;showReviewRound()}
  },choice.right?1150:1850);
 }
 function finishReview(){
  const w=say();
  const clean=review.right===review.turn.length;
  if(clean)hooks.awardRosette?.(review.unit);
  $('review-ask').textContent='';
  $('review-choices').replaceChildren();
  $('review-picture').hidden=true;
  $('review-count').textContent=fill(w.reviewCount,{n:review.turn.length,total:review.turn.length});
  const said=clean?w.reviewClean:fill(w.reviewDone,{n:review.right,total:review.turn.length});
  $('review-said').textContent=said;
  onSpeak?.(said);
  $('review-again').hidden=false;
  $('review-again').textContent=w.reviewAgain;
  $('review-again').onclick=()=>startReview(review.unit);
 }
 function startReview(unit){
  clearTimeout(timer);
  review={unit,round:0,right:0,clean:true,turn:reviewTurn(unit),picked:false};
  mapView.hidden=true;lessonView.hidden=true;reviewView.hidden=false;certView.hidden=true;
  dialog.setAttribute('aria-labelledby','review-title');
  dialog.scrollTop=0;
  $('review-title').textContent=fill(say().reviewTitle,{name:say().courseUnits[unit]||''});
  showReviewRound();
  $('review-back').focus({preventScroll:true});
 }
 function openReview(unit){
  startReview(unit);
 }
 function paintLesson(){
  const w=say(),i=lessonId,s=hooks.steps(i),item=lib[i];
  $('course-lesson-count').textContent=fill(w.courseLesson,{n:i+1,total:lib.length});
  $('course-lesson-title').textContent=item.name[lang];
  $('course-other').textContent=item.name[lang==='ta'?'en':'ta'];
  veggieArt.paintInto($('course-picture'),i,'inside');
  const stars=$('course-stars');
  stars.replaceChildren();
  for(const key of STEPS){
   const star=document.createElement('span');
   star.className=s[key]?'star on':'star';
   star.innerHTML='<svg><use href="#star"></use></svg>';
   stars.append(star);
  }
  const list=$('course-steps');
  list.replaceChildren();
  for(const key of STEPS){
   const b=document.createElement('button');
   b.type='button';b.className='course-step'+(s[key]?' done':'');
   b.setAttribute('aria-pressed',String(!!s[key]));
   const tick=document.createElement('span');
   tick.className='course-tick';tick.setAttribute('aria-hidden','true');
   const label=document.createElement('span');
   label.className='course-step-name';label.textContent=stepLabel(key);
   b.append(tick,label);
   b.onclick=()=>chooseStep(key);
   list.append(b);
  }
  $('course-check').hidden=true;
  $('course-choices').replaceChildren();
  $('course-ask').textContent=w.courseAsk;
  $('course-said').textContent=s.done?w.courseLessonDone:'';
  const next=nextLesson(i);
  $('course-next').hidden=!s.done||next<0;
  $('course-next').onclick=()=>{const n=nextLesson(lessonId);if(n>=0)openLesson(n)};
 }
 function openLesson(i){
  clearTimeout(timer);locked=false;
  lessonId=i;
  mapView.hidden=true;lessonView.hidden=false;reviewView.hidden=true;certView.hidden=true;
  dialog.setAttribute('aria-labelledby','course-lesson-title');
  dialog.scrollTop=0;
  paintLesson();
  $('course-back').focus({preventScroll:true});
 }
 function openMap(){
  clearTimeout(timer);locked=false;
  mapView.hidden=false;lessonView.hidden=true;reviewView.hidden=true;certView.hidden=true;
  dialog.setAttribute('aria-labelledby','course-title');
  dialog.scrollTop=0;
  paintMap();
  $('course-close').focus({preventScroll:true});
 }
 function showCheck(){
  const w=say();
  clearTimeout(timer);
  locked=false;
  $('course-check').hidden=false;
  $('course-ask').textContent=w.courseAsk;
  const box=$('course-choices');
  box.replaceChildren();
  const picks=[lessonId];
  while(picks.length<3){
   const n=Math.floor(Math.random()*lib.length);
   if(!picks.includes(n))picks.push(n);
  }
  picks.sort(()=>Math.random()-.5);
  for(const id of picks){
   const b=document.createElement('button');
   b.type='button';b.className='course-choice';b.textContent=lib[id].name[lang];
   b.onclick=()=>checkAnswer(id,b);
   box.append(b);
  }
  $('course-check').scrollIntoView?.({block:'nearest'});
 }
 function checkAnswer(id,button){
  if(locked||button.disabled)return;
  const w=say(),name=lib[lessonId].name[lang];
  if(id===lessonId){
   locked=true;
   nameRight(lessonId);
   button.classList.add('right');
   for(const b of $('course-choices').children)b.disabled=true;
   $('course-said').textContent=fill(w.quizRight,{name});
   onSpeak?.(name);
   hooks.markKnown?.(lessonId);
   clearTimeout(timer);
   timer=setTimeout(()=>{
    locked=false;
    $('course-check').hidden=true;
    paintLesson();
   },1300);
  }else{
   button.classList.add('wrong');button.disabled=true;
   missName(lessonId);
   $('course-said').textContent=w.courseWrong;
   onSpeak?.(w.courseWrong);
  }
 }
 function chooseStep(key){
  if(key==='name'){showCheck();return}
  hooks.open?.(lessonId,key);
 }
 function relabel(){
  const w=say(),done=doneCount();
  $('course-title').textContent=w.courseTitle;
  $('course-close').setAttribute('aria-label',w.close);
  $('course-strip-label').textContent=w.course;
  $('course-back').textContent='← '+w.courseBack;
  $('course-continue').textContent=w.courseNext;
  $('course-next').textContent=w.courseNext;
  $('course-ask').textContent=w.courseAsk;
  $('review-back').textContent='← '+w.courseBack;
  $('review-again').textContent=w.reviewAgain;
  $('cert-open-label').textContent=w.certOpen;
  $('cert-open').setAttribute('aria-label',w.certOpen);
  const label=fill(w.coursePeek,{n:done,total:lib.length});
  $('course-open').title=label;$('course-open').setAttribute('aria-label',label);
  if(dialog.open){
   if(!certView.hidden)paintCertificate();
   else if(!reviewView.hidden){
    $('review-title').textContent=fill(w.reviewTitle,{name:w.courseUnits[review.unit]||''});
    if(review.picked)finishReview();else showReviewRound();
   }else if(lessonView.hidden)paintMap();
   else paintLesson();
  }
 }
 function open(){
  if($('shelf').open)$('shelf').close();
  if($('garden').open)$('garden').close();
  relabel();
  hooks.show?.();
  dialog.showModal();
  openMap();
 }
 // The shelf's next-lesson card opens the course straight on one lesson.
 function openAt(i){
  if(!Number.isInteger(i)||i<0||i>=lib.length){open();return}
  if($('shelf').open)$('shelf').close();
  if($('garden').open)$('garden').close();
  relabel();
  hooks.show?.();
  dialog.showModal();
  openLesson(i);
 }

 $('course-open').onclick=open;
 $('course-close').onclick=()=>{onSpeak?.(null);dialog.close()};
 $('course-back').onclick=openMap;
 $('review-back').onclick=openMap;
 $('cert-back').onclick=openMap;
 $('cert-open').onclick=openCertificate;
 $('cert-save').onclick=()=>{
  const name=$('cert-name').textContent.trim();
  const saved=hooks.saveCertificate?.(name);
  $('cert-said').textContent=saved?say().certSaved:say().certNameHint;
  if(saved)onSpeak?.(say().certSaved);
 };
 dialog.onclick=e=>{if(e.target===dialog){onSpeak?.(null);dialog.close()}};
 dialog.onclose=()=>{clearTimeout(timer);locked=false;review.picked=false;hooks.hide?.()};
 relabel();
 return {open,openAt,relabel};
}
