'use strict';
const $=id=>document.getElementById(id);
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),compact=matchMedia('(max-aspect-ratio:11/10)');
const {min,sin,cos}=Math;
let growStep=-1;
const study=studyArt($('study'),reduced,()=>{
 binding.finish(false);
 if(topic===0&&reduced.matches){
  growStep=(growStep+1)%growTime.steps.length;
  performer.perform(0,false,growTime.steps[growStep]);
 }else{quiet();performer.perform(topic)}
},$('pointers'));
const performer=animateSketch($('friend'),$('shade'),midi=>{
 if(!voice&&!dance)tone(midi,.036,.22);
},study.draw);
const binding=pageBinding($('stage'),compact,reduced,rustle,()=>{
 const prior=topic,resume=performer.bookmark();
 if(!resume)return null;
 return ()=>{
  if(prior!==topic){topic=prior;paintPage()}
  resume();
 };
});
const mediaPath=key=>key;
// Recorded clips exist in Tamil only. When the book is in English the device
// reads the English page aloud instead.
const clipPath=(id,page)=>mediaPath('voice/'+id+'-'+page+'.mp3');
let current=0,topic=0,voice=null,sound=true,dance=false,ctx,timer,beatIndex=0;
// The very first page is not a discovery worth a pop-up.
let silentGarden=true;
const tabs=[],choices=[];
// The chosen language survives a reload.
const LANG_KEY='veggies-lang';
// The shelf keeps the order a child chose last time: the book's own, or the
// alphabet of the language the book is in now.
const SORT_KEY='veggies-sort';
let sortMode='book';
const say=()=>words[lang];
function icon(el,name){el.querySelector('use').setAttribute('href','#'+name)}
function tone(midi,vol=.058,duration=.29){
 if(!sound||!window.AudioContext||document.hidden)return;
 if(!ctx)ctx=new AudioContext();
 if(ctx.state==='suspended')ctx.resume();
 const time=ctx.currentTime,osc=ctx.createOscillator(),g=ctx.createGain();
 osc.frequency.value=440*2**((midi-69)/12);
 g.gain.setValueAtTime(.0001,time);g.gain.exponentialRampToValueAtTime(vol,time+.013);g.gain.exponentialRampToValueAtTime(.0001,time+duration);
 osc.connect(g);g.connect(ctx.destination);osc.start(time);osc.stop(time+duration);
}
// A little paper friction at the lift, a broad swish, then a soft landing.
// One short noise buffer is shared by both directions and every spread.
let sheetNoise,stopRustle;
function rustle(ms){
 if(!sound||!window.AudioContext||document.hidden||ms<95)return;
 if(!ctx)ctx=new AudioContext();
 if(ctx.state==='suspended')ctx.resume();
 if(!sheetNoise){
  sheetNoise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
  const samples=sheetNoise.getChannelData(0);
  let low=0;
  for(let i=0;i<samples.length;i++){
   const noise=Math.random()*2-1;
   low+=(noise-low)*.16;
   samples[i]=(low+.07*noise)*(.84+.12*cos(i*.007)+.04*sin(i*.017));
  }
 }
 const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),volume=ctx.createGain();
 const start=ctx.currentTime,len=ms*.001;
 source.buffer=sheetNoise;filter.type='lowpass';filter.Q.value=.25;
 filter.frequency.setValueAtTime(3600,start);
 filter.frequency.exponentialRampToValueAtTime(1650,start+.58*len);
 filter.frequency.exponentialRampToValueAtTime(610,start+.9*len);
 for(const [t,value] of [[0,0],[.105,.022],[.18,.01],[.36,.046],[.46,.06],[.65,.018],[.77,.004],[.84,.039],[.98,0]]){
  volume.gain.linearRampToValueAtTime(value,start+len*t);
 }
 source.connect(filter);filter.connect(volume);volume.connect(ctx.destination);
 source.start(start);source.stop(start+len);
 const stop=()=>{
  if(stopRustle!==stop)return;
  stopRustle=null;
  volume.gain.cancelScheduledValues(ctx.currentTime);
  volume.gain.setTargetAtTime(0,ctx.currentTime,.005);
  source.stop(ctx.currentTime+.03);
 };
 source.onended=()=>{if(stopRustle===stop)stopRustle=null};
 stopRustle=stop;
 return stop;
}
function beat(){
 if(!voice&&dance&&!$('shelf').open){
  const i=beatIndex++%16;
  tone([72,76,79,81,79,76,74,67,69,72,76,79,74,71,67,71][i],.043,.41);
  if(i%2===0)tone([48,55,50,55,45,52,43,47][i/2],.08,.58);
 }
}
function dancing(v){
 binding.finish(!v);
 dance=v;performer.dance(v);
 if(v)garden.danced(current);
 clearInterval(timer);if(v){beatIndex=0;beat();timer=setInterval(beat,222)}
 $('dance').setAttribute('aria-pressed',v);icon($('dance'),v?'stop':'note');
 $('dance').querySelector('span').textContent=v?say().stop:say().dance;
}
function setSound(on){
 sound=on;icon($('sound'),on?'speaker':'mute');
 $('sound').title=on?say().mute:say().unmute;$('sound').setAttribute('aria-label',$('sound').title);
 if(!on){stopRustle?.();quiet()}
}
// A short sung rhyme for the open vegetable: four lines of words take turns in
// the story panel while a little melody plays on the book's own tones. It ends
// on its own, on a second tap, or as soon as the page is turned.
const SONG=[72,76,79,76,74,77,81,77,72,76,79,84,81,79,76,72];
const song={on:false,timers:[]};
function songStop(){
 if(!song.on)return;
 song.on=false;
 for(const t of song.timers)clearTimeout(t);
 song.timers=[];
 $('story').textContent=pageText(current,topic);
 const w=say(),b=$('song');
 b.setAttribute('aria-pressed','false');b.classList.remove('playing');
 b.title=w.songPlay;b.setAttribute('aria-label',w.songPlay);
}
function songPlay(){
 if(song.on){songStop();return}
 binding.finish();
 quiet();
 const w=say(),name=vegName(current),beat=340;
 const lines=w.songLines.map(line=>line.replace('{name}',name));
 song.on=true;
 const b=$('song');
 b.setAttribute('aria-pressed','true');b.classList.add('playing');
 b.title=w.stop;b.setAttribute('aria-label',w.stop);
 lines.forEach((text,i)=>{
  song.timers.push(setTimeout(()=>{
   if(song.on)$('story').textContent=text;
  },i*beat*4));
  for(let j=0;j<4;j++){
   const midi=SONG[(i*4+j)%SONG.length];
   song.timers.push(setTimeout(()=>{
    if(song.on)tone(midi,.05,.3);
   },i*beat*4+j*beat));
  }
 });
 song.timers.push(setTimeout(songStop,lines.length*beat*4+240));
}
// Press and hold the picture to hear the name said slowly: the story line
// shows the name a piece at a time and the piece being said is lit. Letting go
// stops it. Nothing is recorded; the page is only being read aloud.
let sayHold={timer:0,step:0,on:false,index:0,chunks:[],suppress:false};
function nameChunks(name){
 const parts=graphemes(name);
 if(!parts.length)return [name];
 const vowel=ch=>/[aeiouy]/i.test(ch);
 const out=[];
 let cur='';
 if(lang==='ta'){
  // A Tamil syllable starts on a consonant or standing vowel; a virama keeps
  // the consonants before it inside the same syllable.
  for(const ch of parts){
   const onset=/[\u0B85-\u0BB9]/.test(ch);
   if(onset&&cur&&!/\u0BCD$/.test(cur)){out.push(cur);cur=ch}
   else cur+=ch;
  }
 }else{
  // These names are short, so a new piece begins at a vowel once one has been
  // said already: Car-rot, Po-ta-to.
  for(const ch of parts){
   if(vowel(ch)&&cur&&!vowel(cur.slice(-1))){out.push(cur);cur=ch}
   else cur+=ch;
  }
 }
 if(cur)out.push(cur);
 return out.length?out:[name];
}
function sayPaint(){
 const row=$('story');
 row.replaceChildren(...sayHold.chunks.map((chunk,i)=>{
  const s=document.createElement('span');
  s.textContent=chunk;
  if(i===sayHold.index)s.className='say-lit';
  return s;
 }));
}
function sayEnd(){
 if(!sayHold.on)return;
 sayHold.on=false;
 clearTimeout(sayHold.timer);
 clearInterval(sayHold.step);
 sayHold.timer=sayHold.step=0;
 sayHold.chunks=[];
 if($('story').querySelector('.say-lit')||$('story').querySelector('span')){
  if(!song.on)$('story').textContent=pageText(current,topic);
 }
 if(window.speechSynthesis)speechSynthesis.cancel();
 performer.speak(false);
}
function sayBegin(){
 const w=say(),name=vegName(current),chunks=nameChunks(name);
 if(!chunks.length)return;
 quiet();
 sayHold.on=true;
 sayHold.chunks=chunks;
 sayHold.index=0;
 sayPaint();
 if(sound&&window.speechSynthesis){
  const msg=new SpeechSynthesisUtterance(name);
  msg.lang=w.speech;msg.rate=Math.max(.34,(w.rate||.9)*.55);
  const match=speechSynthesis.getVoices().find(x=>x.lang.replace('_','-').startsWith(w.speech.slice(0,2)));
  if(match)msg.voice=match;
  msg.onend=msg.onerror=()=>{if(sayHold.on)sayEnd()};
  speechSynthesis.cancel();
  speechSynthesis.speak(msg);
 }
 const gap=460;
 sayHold.timer=setTimeout(function tick(){
  if(!sayHold.on)return;
  sayHold.index++;
  if(sayHold.index>=sayHold.chunks.length){sayEnd();return}
  sayPaint();performer.speak(true);
  sayHold.timer=setTimeout(tick,gap);
 },gap);
}
const figure=$('figure');
figure.addEventListener('pointerdown',e=>{
 if(e.button>0)return;
 sayHold.suppress=false;
 clearTimeout(sayHold.timer);
 sayHold.timer=setTimeout(()=>{
  sayHold.suppress=true;
  sayBegin();
 },500);
});
for(const type of ['pointerup','pointercancel','pointerleave'])figure.addEventListener(type,()=>{
 clearTimeout(sayHold.timer);
 sayEnd();
});
// A hold must not also count as a tap on the picture behind it.
figure.addEventListener('click',e=>{
 if(!sayHold.suppress)return;
 sayHold.suppress=false;
 e.stopPropagation();e.preventDefault();
},true);
// A playlist reads the open vegetable's five pages in a row, turning the book
// to each topic as it goes. It stops on a second tap, at the last page, or as
// soon as the book is left for anything else.
const playlist={on:false,token:0};
function paintPlayAll(){
 const w=say(),b=$('play-all'),on=playlist.on;
 b.setAttribute('aria-pressed',String(on));
 b.classList.toggle('playing',on);
 icon(b,on?'stop':'playlist');
 b.querySelector('span').textContent=on?w.stop:w.playAll;
 b.title=on?w.playAllStop:w.playAllHint;
 b.setAttribute('aria-label',b.title);
}
function stopPlaylist(){
 if(!playlist.on)return;
 playlist.on=false;playlist.token++;
 paintPlayAll();
}
function quiet(){
 stopPlaylist();
 songStop();
 sayEnd();
 if(!voice)return;
 voice.pause();voice=null;
 performer.speak(false);$('listen').classList.remove('playing');
 icon($('listen'),'speaker');$('listen').querySelector('span').textContent=say().listen;
}
// A page is played from its recorded Tamil clip when there is one.
// Otherwise, and always in English, the device's own voice reads it.
// A playlist passes what to do when the voice reaches the end.
function speakFallback(after){
 if(!window.speechSynthesis){quiet();return}
 const stub={pause(){speechSynthesis.cancel();voice=null}};
 const stop=()=>{
  if(voice!==stub)return;
  voice=null;performer.speak(false);
  if(after)after();else quiet();
 };
 voice=stub;
 const msg=new SpeechSynthesisUtterance(pageText(current,topic).replace('\n',' '));
 msg.lang=say().speech;msg.rate=say().rate;
 const voiceLang=msg.lang.slice(0,2);
 const match=speechSynthesis.getVoices().find(x=>x.lang.replace('_','-').startsWith(voiceLang));
 if(match)msg.voice=match;
 msg.onstart=()=>performer.speak(true);msg.onend=msg.onerror=stop;
 speechSynthesis.speak(msg);
}
// One utterance at a time, in the book's current language, for the quiz.
function speakWord(text,which=lang){
 const w=words[which];
 if(!sound||!window.speechSynthesis||!text)return;
 speechSynthesis.cancel();
 const msg=new SpeechSynthesisUtterance(text);
 msg.lang=w.speech;msg.rate=w.rate;
 const match=speechSynthesis.getVoices().find(x=>x.lang.replace('_','-').startsWith(w.speech.slice(0,2)));
 if(match)msg.voice=match;
 speechSynthesis.speak(msg);
}
async function read(){
 binding.finish();
 if(voice){quiet();return}
 garden.count('listen');
 garden.listened(current);
 setSound(true);
 $('listen').classList.add('playing');icon($('listen'),'stop');$('listen').querySelector('span').textContent=say().stop;
 if(lang!=='ta'){speakFallback();return}
 const clip=voice=new Audio(clipPath(current,topic));
 clip.onended=()=>{if(voice===clip)quiet()};
 clip.onplaying=()=>{if(voice===clip)performer.speak(true)};
 try{await clip.play()}catch{
  if(voice!==clip)return;
  voice=null;
  speakFallback();
 }
}
// Every printed page and every small picture goes through the one art module,
// which knows the painted sheets and the plates painted for newer friends.
function illustrate(el,key,id){
 return veggieArt.paintInto(el,id,key);
}
// Split by grapheme so Tamil vowel signs stay joined to their consonants.
const graphemes=window.Intl?.Segmenter?str=>Array.from(new Intl.Segmenter('ta',{granularity:'grapheme'}).segment(str),s=>s.segment):str=>Array.from(str);
function letter(el,str,col,from=0){
 if(el.getAttribute('aria-label')===str)return;
 el.replaceChildren();
 const parts=graphemes(str),first=graphemes(str.slice(0,from)).length;
 parts.forEach((ch,i)=>{
  const sp=document.createElement('span'),u=i/(parts.length-1)-.5;
  sp.textContent=ch;sp.style.transform='translateY('+(u*u*.61+.021*sin(i*3.8))+'em) rotate('+(u*24+2*cos(i*3))+'deg)';
  if(col&&i>=first)sp.style.color=col;
  sp.setAttribute('aria-hidden','true');el.append(sp);
 });
 el.setAttribute('aria-label',str);
}
function fit(){
 const w=$('stage').clientWidth,mobile=compact.matches;
 for(const [id,ratio,family] of [['intro',mobile?.21:.09,'Chewy, Thambi'],['subject',mobile?.195:.087,'Chewy, Thambi'],['story',mobile?.107:.05,'Itim, "Thambi Text"']]){
  const el=$(id),pen=fit.pen||(fit.pen=document.createElement('canvas').getContext('2d'));
  pen.font='100px '+family;
  const width=Math.max(...el.textContent.split('\n').map(str=>pen.measureText(str).width));
  el.style.fontSize=min(w*ratio,el.clientWidth*(id==='intro'?91:94)/(width+12),el.clientHeight*(id==='story'?.422:.785))+'px';
 }
}
// Coordinates in a 530 × 440 botanical study. The two pointers are
// anchored to different parts of each plant, independently of the print size.
const leaders=[
 [358,109,276,316],[329,124,277,282],[338,106,268,207],[288,137,322,318],
 [321,86,283,349],[349,115,299,194],[322,94,275,230],[325,132,280,281],
 [373,84,310,226],[304,113,283,321],[269,103,331,177],[273,39,327,161],
 [252,148,268,330],[286,254,296,322],[262,146,266,326],[264,140,268,322],
 [300,150,280,300],[250,150,286,318],[292,130,282,300],[300,150,280,310],
 [300,150,280,300],[250,150,286,318],[292,130,282,300],[300,150,280,310],
];
function labelParts(){
 const [x,y,X,Y]=leaders[current],markers=$('pointers').querySelectorAll('circle');
 markers[0].setAttribute('cx',x);markers[0].setAttribute('cy',y);
 markers[1].setAttribute('cx',X);markers[1].setAttribute('cy',Y);
 $('pointers').querySelector('path').setAttribute('d','M'+x+' '+y+' Q403 '+y+' 464 82 M'+X+' '+Y+' Q'+(X+20)+' 373 401 387');
}
// On the cooking page three small paper tabs jump straight to one step of the
// scene: the washing, the chopping, or the stirring. Nothing is recorded.
const KITCHEN=[['wash',.45],['chop',1.85],['cook',3.3]];
const COOK_LENGTH=5.1;
let kitchenTimer=0;
function kitchenLabel(role){
 const w=say();
 return role==='wash'?w.kitchenWash:role==='chop'?w.kitchenChop:w.kitchenCook;
}
function kitchenPaint(){
 const w=say(),open=topic===4;
 $('kitchen').hidden=!open;
 $('kitchen').setAttribute('aria-label',w.kitchenGroup);
 for(const b of $('kitchen').children){
  const label=kitchenLabel(b.dataset.role);
  b.querySelector('span').textContent=label;
  b.setAttribute('aria-label',label);
  if(!open)b.setAttribute('aria-pressed','false');
 }
 if(!open){clearTimeout(kitchenTimer);kitchenTimer=0}
}
function kitchenRole(role){
 const step=KITCHEN.find(entry=>entry[0]===role);
 if(!step)return;
 binding.finish();
 quiet();
 performer.seek(4,step[1]);
 tone(79,.05,.26);
 for(const b of $('kitchen').children)b.setAttribute('aria-pressed',String(b.dataset.role===role));
 clearTimeout(kitchenTimer);
 kitchenTimer=setTimeout(()=>{
  for(const b of $('kitchen').children)b.setAttribute('aria-pressed','false');
 },(COOK_LENGTH-step[1])*1000);
}
function paintPage(){
 growStep=-1;
 songStop();
 sayEnd();
 const veg=library[current];
 letter($('subject'),topics[lang][topic]);$('story').textContent=pageText(current,topic);
 $('pointers').style.display=topic===0?'':'none';
 labelParts();
 $('topTerm').textContent=T(veg.above);$('lowTerm').textContent=T(veg.below);
 // The help sheet is a board of six, so it is indexed by the help its own entry
 // names; the painted friends carry their own help plate instead.
 if(topic===2&&current>=veggieArt.PRINTED)veggieArt.paintInto($('painting'),current,'help');
 else illustrate($('painting'),sheets[topic],topic===2?veg.help:current);
 // Two dishes sit close to the next drawing on the sheet; the painted plates
 // of the newer friends hold the whole page already.
 $('painting').style.clipPath=topic===4&&current<veggieArt.PRINTED&&[4,8].includes(current)?'inset(0 1.5% 0 0)':'';
 $('painting').style.inset=current<veggieArt.PRINTED?['0 4%','3% 7%','0 8%','3% 5%','3% 6%'][topic]:'0';
 study.page(topic,current);
 kitchenPaint();
 // A vegetable and a topic are found the first time their page is reached.
 // The book opens on one already, so that first look counts quietly.
 const first=silentGarden;
 silentGarden=false;
 garden.foundVeggie(current,first);
 garden.foundTopic(topic,first);
 if(topic===1)garden.explored(current,first);
 tabs.forEach((b,i)=>{b.setAttribute('aria-selected',topic===i);b.tabIndex=topic===i?0:-1});
 $('paper').setAttribute('aria-labelledby','tab-'+topic);
 fit();
}
// Turn the page to a topic without stopping whatever is being read, so a
// playlist can move through the book on its own.
function showTopic(i){
 binding.finish(false);
 topic=i;paintPage();performer.perform(i);
}
function info(i){
 quiet();
 showTopic(i);
 tone([64,69,76,72,79][i]);
}
// Read the page now open, then go on to the next one when the voice ends.
// One player is kept and re-pointed, so the pages after the first tap keep
// the permission to play that the tap itself gave.
let reader=null;
function playOn(token){
 const next=()=>{if(playlist.on&&playlist.token===token)playNext(token)};
 if(lang!=='ta'){speakFallback(next);return}
 const clip=reader||(reader=new Audio());
 clip.src=clipPath(current,topic);
 clip.load();
 clip.onended=()=>{if(voice!==clip)return;voice=null;performer.speak(false);next()};
 clip.onplaying=()=>{if(voice===clip)performer.speak(true)};
 voice=clip;
 clip.play().catch(()=>{
  if(voice!==clip)return;
  voice=null;
  speakFallback(next);
 });
}
function playNext(token){
 if(!playlist.on||playlist.token!==token)return;
 if(topic+1>=topics.ta.length){stopPlaylist();return}
 showTopic(topic+1);
 playOn(token);
}
function playAll(){
 if(playlist.on){quiet();return}
 quiet();
 setSound(true);
 playlist.on=true;playlist.token++;
 paintPlayAll();
 if(topic!==0)showTopic(0);
 garden.listened(current);
 playOn(playlist.token);
}
// A shelf choice normally lands on a friend's first page; the taste dots ask
// for the flavour page instead.
function select(i,initial=false,fromShelf=false,after=null,pageTopic=null){
 const direction=initial?0:Math.sign(i-(binding.target??current)),target=(i+library.length)%library.length;
 quiet();
 binding.turn(direction,()=>{
  if(fromShelf)topic=pageTopic??0;
  current=target;
  displayVeggie();
 },()=>{performer.perform(topic,initial);after?.()},current,target);
}
// A heart marks the open vegetable as a favourite and keeps the shelf in step.
function paintFavorite(){
 const w=say(),fav=garden.isFavorite(current),b=$('favorite');
 const label=fav?w.favRemove:w.favAdd;
 b.setAttribute('aria-pressed',String(fav));
 b.title=label;b.setAttribute('aria-label',label);
}
function syncFavorites(){
 paintFavorite();
 const w=say();
 choices.forEach((b,i)=>{
  const heart=b.parentElement?.querySelector('.shelf-heart');
  if(!heart)return;
  const fav=garden.isFavorite(i);
  const label=(fav?w.favRemove:w.favAdd)+' '+vegName(i);
  heart.setAttribute('aria-pressed',String(fav));
  heart.setAttribute('aria-label',label);heart.title=label;
 });
}
function displayVeggie(){
 const veg=library[current];
 const hello=say().hello,name=T(veg.name);
 letter($('intro'),hello+name+'!',veg.accent,hello.length);
 $('friend').setAttribute('aria-label',name+'. '+say().dragHint);
 $('friend').title=say().dragTitle;
 $('back').title=vegName((current+library.length-1)%library.length);$('next').title=vegName((current+1)%library.length);
 choices.forEach((b,j)=>b.setAttribute('aria-current',j===current));
 performer.show(current,topic);paintPage();paintFavorite();
}
for(let i=0;i<topics.ta.length;i++){
 const b=document.createElement('button');tabs.push(b);b.id='tab-'+i;b.className='tab';b.setAttribute('role','tab');b.setAttribute('aria-controls','paper');
 b.onclick=()=>info(i);$('tabs').append(b);
}
const QUIZ_KNOWN_KEY='veggies-quiz-known';
const quizKnown=(()=>{
 try{
  const saved=JSON.parse(localStorage.getItem(QUIZ_KNOWN_KEY)||'[]');
  return new Set(Array.isArray(saved)?saved.filter(id=>Number.isInteger(id)&&id>=0&&id<library.length):[]);
 }catch{return new Set()}
})();
function markQuizKnown(id){
 if(!Number.isInteger(id)||id<0||id>=library.length)return;
 if(!quizKnown.has(id)){
  quizKnown.add(id);
  try{localStorage.setItem(QUIZ_KNOWN_KEY,JSON.stringify([...quizKnown]))}catch{}
 }
 const badge=choices[id]?.querySelector('.shelf-star');
 if(badge)badge.hidden=false;
 // Naming a vegetable right also advances the garden's naming quest.
 garden.count('name');
 garden.syncLesson(id);
}
const shelfCards=[];
for(const [i] of library.entries()){
 const card=document.createElement('div');
 card.className='shelf-card';
 shelfCards.push(card);
 const b=document.createElement('button'),pic=document.createElement('span'),label=document.createElement('span'),star=document.createElement('span'),heart=document.createElement('button');
 b.type='button';b.className='shelf-pick';
 pic.className='art';pic.setAttribute('aria-hidden','true');
  star.className='shelf-star';star.setAttribute('aria-hidden','true');star.hidden=!quizKnown.has(i);
  star.innerHTML='<svg><use href="#star"></use></svg>';
 illustrate(pic,'inside',i);
 b.append(pic,label,star);b.label=label;choices.push(b);
 heart.type='button';heart.className='shelf-heart fav';heart.setAttribute('aria-pressed','false');
 heart.innerHTML='<svg><use href="#heart"></use></svg>';
 heart.onclick=()=>{garden.toggleFavorite(i);tone(78)};
 card.append(b,heart);$('selection').append(card);
 b.onclick=()=>{$('shelf').close();select(i,false,true);if(compact.matches)window.scrollTo(0,0)};
 const leaf=document.createElement('span');
 leaf.className='shelf-leaf';leaf.setAttribute('aria-hidden','true');leaf.hidden=true;
 leaf.innerHTML='<svg><use href="#leafmark"></use></svg>';
 // A short line of painted dots in the friend's own colour, straight to the
 // flavour page. It sits under the name, out of the card's own tap area.
 const dots=document.createElement('button');
 dots.type='button';dots.className='shelf-dots';dots.style.setProperty('--dot',library[i].accent);
 dots.innerHTML='<i aria-hidden="true"></i><i aria-hidden="true"></i><i aria-hidden="true"></i>';
 dots.onclick=()=>{
  $('shelf').close();
  select(i,false,true,null,3);
  if(compact.matches)window.scrollTo(0,0);
 };
 card.append(leaf,dots);
}
// The sort button flips the shelf cards between the book's own order and the
// alphabet of the current language. The choice stays on the device and the
// cards glide to their new places; every card stays in reach.
function paintSort(){
 const b=$('sort'),w=say(),alpha=sortMode==='abc';
 const label=alpha?w.sortBook:w.sortAlpha;
 b.setAttribute('aria-pressed',String(alpha));
 b.title=label;b.setAttribute('aria-label',label);
}
function shelfOrder(){
 const order=library.map((_,i)=>i);
 if(sortMode==='abc')order.sort((a,b)=>library[a].name[lang].localeCompare(library[b].name[lang],lang));
 return order;
}
function sortShelf(animate){
 const box=$('selection'),from=new Map();
 if(animate&&!reduced.matches){
  for(const card of shelfCards)for(const turn of card.getAnimations())turn.finish();
  for(const card of shelfCards)from.set(card,card.getBoundingClientRect());
 }
 for(const i of shelfOrder())box.append(shelfCards[i]);
 if(!from.size)return;
 for(const card of shelfCards){
  const old=from.get(card),now=card.getBoundingClientRect();
  const dx=old.left-now.left,dy=old.top-now.top;
  if(dx||dy)card.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.8,.2,1)'});
 }
}
$('sort').onclick=()=>{
 sortMode=sortMode==='abc'?'book':'abc';
 try{localStorage.setItem(SORT_KEY,sortMode)}catch{}
 paintSort();
 sortShelf(true);
};
// The month's pick: one friend named on a ribbon above the shelf. It follows
// the calendar, so it changes through the year, and it only offers a page to
// read; nothing on the device is recorded.
const SEASON=[15,17,8,13,19,18,3,11,16,7,6,12];
const seasonId=()=>SEASON[new Date().getMonth()]%library.length;
function paintSeason(){
 const id=seasonId(),label=say().seasonPick.replace('{name}',vegName(id)),b=$('season');
 b.querySelector('span').textContent=label;
 b.setAttribute('aria-label',label);b.title=label;
 choices.forEach((choice,i)=>{
  const leaf=choice.parentElement?.querySelector('.shelf-leaf');
  if(leaf)leaf.hidden=i!==id;
 });
}
$('season').onclick=()=>{
 const id=seasonId();
 $('shelf').close();
 select(id,false,true,()=>speakWord(vegName(id)));
 if(compact.matches)window.scrollTo(0,0);
};
// The learning journey's next unfinished lesson, named on a small card above
// the shelf. It only points the way; nothing on the device is recorded.
function nextLessonId(){
 for(let i=0;i<library.length;i++)if(!garden.stepsOf(i).done)return i;
 return -1;
}
function paintNextLesson(){
 const w=say(),id=nextLessonId(),card=$('next-lesson');
 const label=$('next-lesson-label'),steps=$('next-lesson-steps');
 if(id<0){
  card.classList.add('done');
  label.textContent=w.nextLessonDone;
  steps.textContent='';
  card.setAttribute('aria-label',w.nextLessonDone);
  card.title=w.nextLessonDone;
  return;
 }
 card.classList.remove('done');
 const s=garden.stepsOf(id);
 const n=[s.listen,s.inside,s.dance,s.name].filter(Boolean).length;
 label.textContent=w.nextLesson.replace('{name}',vegName(id));
 steps.textContent=w.nextLessonSteps.replace('{n}',String(n));
 card.setAttribute('aria-label',label+' · '+steps.textContent);
 card.title=label+' · '+steps.textContent;
}
$('next-lesson').onclick=()=>{
 const id=nextLessonId();
 if(id<0)course.open();
 else course.openAt(id);
};
// Each shelf card's dots lead to that friend's flavour page; the label is only
// the vegetable's name, so a language change rewrites it.
function paintTasteDots(){
 const w=say();
 choices.forEach((choice,i)=>{
  const dots=choice.parentElement?.querySelector('.shelf-dots');
  if(!dots)return;
  const label=w.tasteDots.replace('{name}',vegName(i));
  dots.setAttribute('aria-label',label);dots.title=label;
 });
}
// The parcel on the shelf opens a vegetable nobody chose, on its first page,
// and greets it in the language the book is in. The page itself behaves as it
// always does; the parcel adds nothing to it.
function surpriseVeggie(){
 const id=(current+1+Math.floor(Math.random()*(library.length-1)))%library.length;
 $('shelf').close();
 select(id,false,true,()=>speakWord(say().hello+T(library[id].name)+'!'));
 if(compact.matches)window.scrollTo(0,0);
}
$('surprise').onclick=surpriseVeggie;
// One place that writes every fixed word of the book, so a language
// change needs only a call to it.
function applyLang(){
 setLang(lang);
 document.documentElement.lang=lang;
 const w=say();
 document.title=w.title+' · '+w.subtitle;
 $('brand').textContent=w.title;
 $('stage').setAttribute('aria-label',w.stage);
 $('tools').setAttribute('aria-label',w.controls);
 $('portrait').setAttribute('aria-label',w.character);
 $('lesson').setAttribute('aria-label',w.facts);
 $('tabs').setAttribute('aria-label',w.chooseTopic);
 $('library-title').textContent=w.title;
 $('home').title=w.chooseVeg;$('home').setAttribute('aria-label',w.home);
 $('back').setAttribute('aria-label',w.prev);$('next').setAttribute('aria-label',w.next);
 $('close').setAttribute('aria-label',w.close);
 $('switch').title=w.switchTo;$('switch').setAttribute('aria-label',w.switchTo);
 $('switch').querySelector('span').textContent=w.switchLabel;
 $('switch').setAttribute('lang',lang==='ta'?'en':'ta');
 $('quiz-open').querySelector('span').textContent=w.quizPlay;
 $('quiz-open').setAttribute('aria-label',w.quizPlay);
 $('quiz-title').textContent=w.quizTitle;
 $('quiz-close').setAttribute('aria-label',w.close);
 quiz.relabel();
 garden.relabel();
 pots.relabel();
 course.relabel();
  whereGrow.relabel();
 peaGame.relabel();
 peaGuessGame.relabel();
 colouring.relabel();
  memoryGame.relabel();
 tabs.forEach((b,i)=>{b.title=topics[lang][i];b.setAttribute('aria-label',topics[lang][i])});
 kitchenPaint();
 choices.forEach((b,i)=>{b.label.textContent=vegName(i);b.setAttribute('aria-label',vegName(i))});
 paintTasteDots();
 syncFavorites();
 paintSeason();
 paintNextLesson();
 paintSort();
 sortShelf(false);
 setSound(sound);
 $('dance').querySelector('span').textContent=dance?w.stop:w.dance;
 $('listen').querySelector('span').textContent=voice?w.stop:w.listen;
 $('song').title=song.on?w.stop:w.songPlay;
 $('song').setAttribute('aria-label',$('song').title);
 $('surprise').querySelector('span').textContent=w.surprise;
 $('surprise').title=w.surpriseHint;$('surprise').setAttribute('aria-label',w.surpriseHint);
 paintPlayAll();
}
function setLanguage(next){
 if(next===lang)return;
 quiet();
 lang=next;
 try{localStorage.setItem(LANG_KEY,lang)}catch{}
 applyLang();
 displayVeggie();
}
$('sound').onclick=()=>{setSound(!sound);if(sound)tone(76)};
$('switch').onclick=()=>setLanguage(lang==='ta'?'en':'ta');
$('favorite').onclick=()=>{garden.toggleFavorite(current);tone(78)};
$('dance').onclick=()=>dancing(!dance);
$('friend').addEventListener('pointerdown',()=>binding.finish());
$('friend').addEventListener('boogie',()=>{binding.finish(false);performer.perform(5);tone(79)});
$('home').onclick=()=>{binding.finish();quiet();performer.pause(true);paintNextLesson();$('shelf').showModal();choices[current].focus()};
$('close').onclick=()=>$('shelf').close();$('shelf').onclose=()=>performer.pause(false);
$('shelf').onclick=e=>{if(e.target===$('shelf'))$('shelf').close()};
$('listen').onclick=read;
$('play-all').onclick=playAll;
$('song').onclick=songPlay;
$('kitchen').onclick=e=>{
 const tab=e.target.closest?.('.kitchen-tab');
 if(tab)kitchenRole(tab.dataset.role);
};
$('back').onclick=()=>select((binding.target??current)-1);
$('next').onclick=()=>select((binding.target??current)+1);
document.addEventListener('keydown',e=>{
 if($('shelf').open||$('quiz').open||$('garden').open||$('peas').open||$('paint').open||$('memory-match').open||$('where-grow').open||$('course').open||e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();select((binding.target??current)+(e.key==='ArrowRight'?1:-1))}
 if(['ArrowUp','ArrowDown'].includes(e.key)){
  e.preventDefault();info((topic+(e.key==='ArrowUp'?4:1))%5);tabs[topic].focus({preventScroll:true});
 }
 if(e.key==='Escape'){quiet();dancing(false)}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)quiet()});
const quiz=nameQuiz($,library,say,speakWord,markQuizKnown);
// The garden reads the same words, paints its stamp sheet from the same
// watercolour and speaks through the book's own tones.
const garden=gardenProgress($,library,say,(el,id)=>illustrate(el,'inside',id),tone,{
 show(){performer.pause(true)},
 hide(){if(!$('shelf').open)performer.pause(false)},
 changed(){syncFavorites()},
 pick(i){
  $('garden').close();
  select(i,false,true);
  if(compact.matches)window.scrollTo(0,0);
 }
},id=>quizKnown.has(id));
// The pea game uses the garden's floor to keep count and its voice to praise.
const peaGame=peaCount($,library,say,speakWord,()=>garden.played());
// Two children can share the same pod, taking turns to hide and to guess.
const peaGuessGame=peaGuess($,library,say,speakWord,()=>garden.played());
// The colouring sheet prints the vegetable the book is open on.
const colouring=paintSheet($,library,say,()=>garden.painted(),()=>current);
const memoryGame=veggieMemory($,library,say,speakWord,()=>garden.matched());
const whereGrow=whereGrowGame($,library,say,(text,which)=>{
 if(text)speakWord(text,which);
 else window.speechSynthesis?.cancel();
},()=>garden.sorted());
// The sticker page arranges the same discovery stamps across twenty little
// pots, and a pot still empty opens that friend's page.
const pots=gardenPots($,library,say,id=>garden.hasStamp(id),i=>{
 select(i,false,true);
 if(compact.matches)window.scrollTo(0,0);
});
// The learning journey turns the twenty friends into a course of lessons, each
// with four steps the book already offers. It only shows the way; no page is
// ever shut.
const course=learningCourse($,library,say,(text,which)=>{
 if(text)speakWord(text,which);
 else window.speechSynthesis?.cancel();
},{
 steps:id=>garden.stepsOf(id),
 show(){performer.pause(true)},
 hide(){if(!$('shelf').open)performer.pause(false)},
 open(id,step){
  $('course').close();
  if(step==='inside')select(id,false,true,null,1);
  else if(step==='listen')select(id,false,true,()=>read());
  else select(id,false,true,()=>dancing(true));
  if(compact.matches)window.scrollTo(0,0);
 },
 markKnown:id=>markQuizKnown(id),
 hasRosette:unit=>garden.hasRosette(unit),
 awardRosette:unit=>garden.awardRosette(unit),
 certificate:()=>garden.certificate(),
 saveCertificate:name=>garden.saveCertificate(name)
});
// Start in whichever language was chosen last time, and the shelf order too.
try{const saved=localStorage.getItem(LANG_KEY);if(saved==='ta'||saved==='en')lang=saved}catch{}
try{const saved=localStorage.getItem(SORT_KEY);if(saved==='abc'||saved==='book')sortMode=saved}catch{}
applyLang();
select(0,true);setSound(true);performer.resize();
document.fonts.ready.then(fit);
new ResizeObserver(fit).observe($('stage'));
const artSheets=sheets.map(key=>veggieArt.sheet(key));
// The plate study and the colouring sheet both print from the inside sheet.
study.load(artSheets[1]);colouring.load(artSheets[1]);
// The pea pod keeps its place on the 4 × 3 sheet the rest of the book uses.
$('pea-pod').style.backgroundImage='url('+mediaPath('art/inside.png')+')';
