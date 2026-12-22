'use strict';

// The garden keeps every stamp, quest and badge on the device. It is a game
// laid over the book, never a gate: every page stays open to everyone.
const GARDEN_KEY='veggies-garden';
// Optional quests, each built from something the book already does.
const QUESTS=[
 {id:'listen',goal:3,glyph:'speaker'},
 {id:'explore',goal:3,glyph:'sprout'},
 {id:'dance',goal:3,glyph:'note'},
 {id:'name',goal:1,glyph:'star'},
 {id:'count',goal:1,glyph:'peapod'},
 {id:'paint',goal:1,glyph:'palette'},
  {id:'memory',goal:1,glyph:'memorycards'},
  {id:'grow',goal:1,glyph:'sprout'}
];

function gardenProgress($,lib,say,paint,tone,hooks,isKnown){
 const knows=typeof isKnown==='function'?isKnown:()=>false;
 const topicCount=topics.ta.length,total=lib.length+topicCount;
 const fill=(text,values)=>String(text??'').replace(/\{(\w+)\}/g,(_,key)=>values[key]??'');
 const questOf=id=>QUESTS.find(q=>q.id===id);
 const numbers=(list,limit)=>Array.isArray(list)?
  [...new Set(list.filter(n=>Number.isInteger(n)&&n>=0&&n<limit))]:[];
 let state=load(),toastTimer;

 function load(){
  const blank={v:[],t:[],d:[],x:[],q:{},b:[],p:0,pa:0,m:0,wg:0,f:[],l:[],c:[],r:[],cert:null};
  let saved=null;
  try{saved=JSON.parse(localStorage.getItem(GARDEN_KEY)||'null')}catch{return blank}
  if(!saved||typeof saved!=='object')return blank;
  return {
   v:numbers(saved.v,lib.length),
   t:numbers(saved.t,topicCount),
   d:numbers(saved.d,lib.length),
   x:numbers(saved.x,lib.length),
   q:Object.fromEntries(QUESTS.map(q=>[q.id,Math.max(0,Math.round(Number(saved.q?.[q.id])||0))])),
   b:QUESTS.filter(q=>Array.isArray(saved.b)&&saved.b.includes(q.id)).map(q=>q.id),
   p:saved.p?1:0,
   pa:saved.pa?1:0,
   m:saved.m?1:0,
   wg:saved.wg?1:0,
   f:numbers(saved.f,lib.length),
   l:numbers(saved.l,lib.length),
   c:numbers(saved.c,lib.length),
   r:numbers(saved.r,Math.ceil(lib.length/5)),
   cert:saved.cert&&typeof saved.cert==='object'&&typeof saved.cert.name==='string'?
    {name:saved.cert.name.slice(0,24),date:Number(saved.cert.date)||0}:null
  };
 }
 function store(){try{localStorage.setItem(GARDEN_KEY,JSON.stringify(state))}catch{}}
 const stamps=()=>state.v.length+state.t.length;

 // A gentle two-note rise, and a paper card that fades in over the book.
 function announce(text){
  if(!text)return;
  const el=$('garden-toast');
  el.textContent=text;
  el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>el.classList.remove('on'),2900);
  tone?.(79);setTimeout(()=>tone?.(84),145);
 }
 function shown(){
  const n=stamps(),label=fill(say().gardenPeek,{n,total});
  $('garden-peek-count').textContent=n+' / '+total;
  $('garden-strip-count').textContent=n+' / '+total;
  $('garden-peek').setAttribute('aria-label',label);
  $('garden-peek').title=label;
  const lessons=state.c.length,path=fill(say().coursePeek,{n:lessons,total:lib.length});
  $('course-strip-count').textContent=lessons+' / '+lib.length;
  $('course-open').setAttribute('aria-label',path);
  $('course-open').title=path;
  if($('garden').open)paintHub();
 }
 function foundVeggie(id,quiet){
  if(!Number.isInteger(id)||id<0||id>=lib.length||state.v.includes(id))return false;
  state.v.push(id);store();shown();
  if(!quiet)announce(fill(say().gardenStamp,{name:lib[id].name[lang]}));
  syncLesson(id,quiet);
  return true;
 }
 function foundTopic(id,quiet){
  if(!Number.isInteger(id)||id<0||id>=topicCount||state.t.includes(id))return false;
  state.t.push(id);store();shown();
  if(!quiet)announce(fill(say().gardenStamp,{name:topics[lang][id]}));
  return true;
 }
 // Reaching the goal finishes a quest once; later counts change nothing.
 function count(id,quiet,value){
  const quest=questOf(id);
  if(!quest||state.b.includes(id))return;
  const reached=Math.min(quest.goal,value===undefined?(state.q[id]||0)+1:value);
  if(reached<=(state.q[id]||0))return;
  state.q[id]=reached;
  const done=reached>=quest.goal;
  if(done)state.b.push(id);
  store();shown();
  if(!quiet&&done)announce(fill(say().gardenBadge,{name:say().gardenBadges[id]}));
 }
 // Dancing counts each vegetable once, so the quest means meeting three of them.
 function danced(id,quiet){
  if(!Number.isInteger(id)||id<0||id>=lib.length)return;
  if(!state.d.includes(id)){
   state.d.push(id);store();
  }
  count('dance',quiet,state.d.length);
  syncLesson(id,quiet);
 }
 // Exploring is the inside page, counted once for each vegetable.
 function explored(id,quiet){
  if(!Number.isInteger(id)||id<0||id>=lib.length)return;
  if(!state.x.includes(id)){
   state.x.push(id);store();
  }
  count('explore',quiet,state.x.length);
  syncLesson(id,quiet);
 }
 // Finishing a round of the pea game completes its activity and its quest.
 function played(quiet){
  if(!state.p){
   state.p=1;store();
  }
  count('count',quiet);
 }
 // Finishing a colouring sheet records the sheet and its quest.
 function painted(quiet){
  if(!state.pa){
   state.pa=1;store();
  }
  count('paint',quiet);
 }
 // Completing a memory round records the activity and its optional quest.
 function matched(quiet){
  if(!state.m){
   state.m=1;store();
  }
  count('memory',quiet);
 }
 // Favourites are a convenience kept on the device, never a reward or a gate.
 // Finishing the growing-place game records the activity and its optional quest.
 function sorted(quiet){
  if(!state.wg){
   state.wg=1;store();
  }
  count('grow',quiet);
 }
 // The learning journey gives every friend one lesson of four steps, each one
 // something the book already does: hear its story, look inside, dance with
 // it, and say its name. A step is ticked the moment it happens; the lesson
 // is done once all four are ticked, and nothing here locks any page.
 function lessonDone(id){
  return state.v.includes(id)&&state.l.includes(id)&&state.x.includes(id)&&state.d.includes(id)&&knows(id);
 }
 function syncLesson(id,quiet){
  if(!Number.isInteger(id)||id<0||id>=lib.length||state.c.includes(id))return false;
  if(!lessonDone(id))return false;
  state.c.push(id);store();shown();
  if(!quiet&&!$('course').open)announce(fill(say().courseDone,{name:lib[id].name[lang]}));
  return true;
 }
 function listened(id,quiet){
  if(!Number.isInteger(id)||id<0||id>=lib.length)return;
  if(!state.l.includes(id)){
   state.l.push(id);store();
  }
  syncLesson(id,quiet);
 }
 function stepsOf(id){
  return {
   listen:state.l.includes(id),
   inside:state.x.includes(id),
   dance:state.d.includes(id),
   name:!!knows(id),
   done:state.c.includes(id)
  };
 }
 // A unit's review earns one gold rosette, kept on the device once a clean run
 // has been made. Replaying it never takes the rosette away.
 function hasRosette(unit){
  return Number.isInteger(unit)&&state.r.includes(unit);
 }
 function awardRosette(unit){
  if(!Number.isInteger(unit)||unit<0||state.r.includes(unit))return false;
  state.r.push(unit);store();shown();
  return true;
 }
 // The course certificate is written once and kept on the device: the child's
 // own name and the day it was earned.
 function certificate(){
  return state.cert?{...state.cert}:null;
 }
 function saveCertificate(name){
  const clean=String(name??'').trim().slice(0,24);
  if(!clean)return null;
  state.cert={name:clean,date:state.cert?.date||Date.now()};
  store();
  return {...state.cert};
 }
 function isFavorite(id){
  return Number.isInteger(id)&&id>=0&&id<lib.length&&state.f.includes(id);
 }
 // Whether a friend's discovery stamp has been earned. The sticker page reads
 // this to know which pots hold a painted vegetable.
 function hasStamp(id){
  return Number.isInteger(id)&&id>=0&&id<lib.length&&state.v.includes(id);
 }
 function toggleFavorite(id){
  if(!Number.isInteger(id)||id<0||id>=lib.length)return false;
  state.f=state.f.includes(id)?state.f.filter(n=>n!==id):[...state.f,id];
  store();
  hooks?.changed?.();
  if($('garden').open)paintHub();
  return state.f.includes(id);
 }

 function paintHub(){
  const w=say();
  const favs=$('garden-favs'),favRow=$('garden-fav-row');
  favs.hidden=!state.f.length;
  $('garden-fav-title').textContent=w.favorites;
  favRow.replaceChildren();
  for(const i of state.f){
   const item=lib[i];
   if(!item)continue;
   const b=document.createElement('button'),pic=document.createElement('span'),name=document.createElement('span');
   b.className='garden-fav';
   b.setAttribute('aria-label',item.name[lang]);
   pic.className='art';pic.setAttribute('aria-hidden','true');paint(pic,i);
   name.className='garden-fav-name';name.textContent=item.name[lang];
   b.append(pic,name);
   b.onclick=()=>hooks?.pick?.(i);
   favRow.append(b);
  }
  $('garden-count').textContent=fill(w.gardenProgress,{n:stamps(),total});
  // A small hand-lettered note names what is still to find and one friend yet
  // to meet. Tapping it only opens that friend's page; it awards nothing.
  const leftVeg=lib.length-state.v.length,leftTopic=topicCount-state.t.length;
  let unvisited=-1;
  for(let i=0;i<lib.length;i++)if(!state.v.includes(i)){unvisited=i;break}
  const note=$('garden-note');
  note.disabled=unvisited<0;
  note.onclick=unvisited<0?null:()=>hooks?.pick?.(unvisited);
  $('garden-note-text').textContent=unvisited>=0?
   fill(w.gardenNote,{v:leftVeg,t:leftTopic,name:lib[unvisited].name[lang]}):
   leftTopic>0?fill(w.gardenNoteTopics,{t:leftTopic}):w.gardenNoteDone;
  $('garden-veg-title').textContent=w.gardenVegStamps;
  $('garden-topic-title').textContent=w.gardenTopicStamps;
  $('garden-quest-title').textContent=w.gardenQuests;
  const veg=$('garden-veg');
  veg.replaceChildren();
  lib.forEach((item,i)=>{
   const box=document.createElement('div'),pic=document.createElement('span'),name=document.createElement('span');
   const got=state.v.includes(i);
   box.className='garden-stamp'+(got?' got':'');
   box.setAttribute('aria-label',item.name[lang]+(got?' · '+w.gardenFound:''));
   pic.className='art';pic.setAttribute('aria-hidden','true');paint(pic,i);
   name.className='garden-stamp-name';name.textContent=item.name[lang];
   box.append(pic,name);veg.append(box);
  });
  const chips=$('garden-topics');
  chips.replaceChildren();
  topics[lang].forEach((name,i)=>{
   const chip=document.createElement('span'),got=state.t.includes(i);
   chip.className='garden-chip'+(got?' got':'');
   if(got)chip.setAttribute('aria-label',name+' · '+w.gardenFound);
   chip.textContent=name;chips.append(chip);
  });
  // Three friends stand on a small shelf for this week only. The picks are
  // worked out from the week number, so they change as the weeks go by.
  $('garden-week-title').textContent=w.weekShelf;
  const weekRow=$('garden-week-row');
  weekRow.replaceChildren();
  const week=Math.floor(Date.now()/6048e5),first=week%lib.length;
  for(const step of [0,7,14]){
   const i=(first+step)%lib.length,item=lib[i];
   if(!item)continue;
   const b=document.createElement('button'),pic=document.createElement('span'),name=document.createElement('span');
   b.type='button';b.className='week-book';
   b.setAttribute('aria-label',item.name[lang]);
   pic.className='art';pic.setAttribute('aria-hidden','true');paint(pic,i);
   name.className='week-book-name';name.textContent=item.name[lang];
   b.append(pic,name);
   b.onclick=()=>hooks?.pick?.(i);
   weekRow.append(b);
  }
  const board=$('garden-quests');
  board.replaceChildren();
  for(const quest of QUESTS){
   const done=state.b.includes(quest.id),reached=state.q[quest.id]||0;
   const row=document.createElement('div');
   row.className='garden-quest'+(done?' done':'');
   const glyph=document.createElement('span');
   glyph.className='garden-glyph';glyph.setAttribute('aria-hidden','true');
   glyph.innerHTML='<svg><use href="#'+quest.glyph+'"></use></svg>';
   const text=document.createElement('div'),title=document.createElement('p'),note=document.createElement('p');
   title.className='garden-quest-name';title.textContent=w.gardenQuestTitles[quest.id];
   note.className='garden-quest-note';
   note.textContent=done?w.gardenBadges[quest.id]:fill(w.gardenQuestProgress,{n:reached,total:quest.goal});
   text.append(title,note);row.append(glyph,text);
   if(done){
    const ribbon=document.createElement('span');
    ribbon.className='garden-ribbon';ribbon.setAttribute('aria-hidden','true');
    ribbon.innerHTML='<svg><use href="#star"></use></svg>';
    row.append(ribbon);
   }
   board.append(row);
  }
 }
 function relabel(){
  const w=say();
  $('garden-title').textContent=w.gardenTitle;
  $('garden-strip-label').textContent=w.garden;
  $('garden-open').setAttribute('aria-label',w.garden+' · '+fill(w.gardenProgress,{n:stamps(),total}));
  $('garden-close').setAttribute('aria-label',w.close);
  $('pea-open').setAttribute('aria-label',w.peaOpen);
  $('pea-open').querySelector('span').textContent=w.peaOpen;
  $('memory-open').setAttribute('aria-label',w.memoryOpen);
  $('memory-open').querySelector('span').textContent=w.memoryOpen;
  $('where-open').setAttribute('aria-label',w.whereOpen);
  $('where-open').querySelector('span').textContent=w.whereOpen;
  $('garden-week-title').textContent=w.weekShelf;
  shown();
 }
 function openHub(){
  if($('shelf').open)$('shelf').close();
  if(!$('garden').open){hooks?.show?.();$('garden').showModal()}
  paintHub();
  $('garden-close').focus({preventScroll:true});
 }

 $('garden-close').onclick=()=>$('garden').close();
 $('garden').onclick=e=>{if(e.target===$('garden'))$('garden').close()};
 $('garden').onclose=()=>hooks?.hide?.();
 // Both the shelf strip and the marker on the book lead to the same hub.
 $('garden-open').onclick=openHub;
 $('garden-peek').onclick=openHub;
 relabel();
 return {foundVeggie,foundTopic,count,danced,explored,played,painted,matched,sorted,relabel,stamps,isFavorite,toggleFavorite,hasStamp,listened,syncLesson,stepsOf,hasRosette,awardRosette,certificate,saveCertificate};
}