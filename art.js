'use strict';

// The first twelve friends were printed onto four 4 × 3 watercolour sheets.
// The newer friends' plates are painted here in the same idiom:
// soft washes, a broken ink edge, warm paper and a painted bowl or board when
// food is on the table. Everything that shows a vegetable comes through this
// one module, so the shelf, the quiz, the book, the games and the colouring
// sheet all agree on what each friend looks like.
const veggieArt=(()=>{
 const COLS=4,ROWS=3,PRINTED=12,W=384,H=341,TAU=Math.PI*2;
 // A printed sheet cell is the whole page of a topic; these are its topics.
 const TOPIC={grow:0,inside:1,help:2,taste:3,cook:4};
 const KIND=['grow','inside','help','taste','cook'];
 const sheets={},plates=new Map(),urls=new Map(),characters=new Map();
 let seed=1;
 const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const range=(a,b)=>a+(b-a)*rnd();
 const ink='#4e3018';

 function sheet(key){
  if(!sheets[key]){const img=new Image();img.src='art/'+key+'.png';sheets[key]=img}
  return sheets[key];
 }
 function grad(g,x0,y0,x1,y1,...colors){
  const f=g.createLinearGradient(x0,y0,x1,y1);
  colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));
  return f;
 }
 function shape(d){return typeof d==='string'?new Path2D(d):d}
 // A watercolour fill with an ink edge that keeps a little brush wobble.
 function wash(g,d,fill,edge=ink,width=1.6){
  const p=shape(d);
  if(fill){g.fillStyle=fill;g.fill(p)}
  if(edge){
   g.save();g.clip(p);
   g.strokeStyle=edge;g.lineWidth=width*.6;g.globalAlpha*=.3;g.stroke(p);
   g.restore();
   g.strokeStyle=edge;g.lineWidth=width*.9;g.globalAlpha*=.9;g.stroke(p);
   g.globalAlpha=1;
  }
  return p;
 }
 function loop(g,x,y,rx,ry,fill,edge=ink,width=1.1,a=0){
  const p=new Path2D();
  p.ellipse(x,y,rx,ry,a,0,TAU);
  if(fill){g.fillStyle=fill;g.fill(p)}
  if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke(p)}
  return p;
 }
 function at(g,x,y,a,sx,sy,fn){
  g.save();g.translate(x,y);g.rotate(a);g.scale(sx,sy);fn();g.restore();
 }
 function grain(g,x,y,rx,ry,n,colors,alpha=.45){
  for(let i=0;i<n;i++){
   const a=rnd()*TAU,d=Math.sqrt(rnd());
   g.globalAlpha=alpha*range(.25,1);
   g.fillStyle=colors[i%colors.length];
   g.beginPath();
   g.ellipse(x+rx*d*Math.cos(a),y+ry*d*Math.sin(a),range(.7,2.7),range(.5,1.9),rnd()*TAU,0,TAU);
   g.fill();
  }
  g.globalAlpha=1;
 }
 function drop(g,cx,rx,cy){
  g.globalAlpha=.22;g.fillStyle='#5c4226';
  g.beginPath();g.ellipse(cx,cy,rx,rx*.17,0,0,TAU);g.fill();
  g.globalAlpha=1;
 }
 function sparkle(g,x,y,r,fill='#ffe676',edgeX='#a9721d'){
  if(r<=0)return;
  at(g,x,y,.24,r/9,r/9,()=>{
   wash(g,'M0 -11Q2 -2 9 0Q2 2 0 11Q-3 2 -9 0Q-3 -2 0 -11Z',fill,edgeX,1.1);
  });
 }
 function leafShape(g,x,y,a,len,w,palette,bend=0){
  at(g,x,y,a,len/70,w/26,()=>{
   const d=bend?'M0 0Q-20 -14 -10 -44Q2 -70 4 -58Q16 -70 24 -44Q30 -14 0 0Z'
    :'M0 0Q-24 -22 -14 -52Q-2 -70 4 -60Q16 -70 22 -50Q30 -18 0 0Z';
   wash(g,d,grad(g,0,-64,4,0,...palette),'#3f6b23',1.5);
   g.strokeStyle='#31592199';g.lineWidth=1.6;
   g.beginPath();g.moveTo(0,-2);g.quadraticCurveTo(-4,-34,1,-58);g.stroke();
   g.lineWidth=1;
   for(let i=0;i<3;i++){
    const yy=-12-i*14;
    g.beginPath();g.moveTo(1,yy);g.quadraticCurveTo(-9,yy-5,-15,yy-11);g.stroke();
    g.beginPath();g.moveTo(1,yy);g.quadraticCurveTo(10,yy-5,16,yy-11);g.stroke();
   }
  });
 }

 // --- the four friends ---------------------------------------------------
 const skins={
  12:{deep:'#7d5327',mid:'#a4763f',light:'#e8c48f',edge:'#5a3a1c',flesh:['#fdf6e0','#f2e5c6','#dbc59c']},
  13:{deep:'#3f6c22',mid:'#6f9c34',light:'#b6da6b',edge:'#2f5719',flesh:['#f6fce0','#dceba6','#a8c964']},
  14:{deep:'#4b7428',mid:'#7ba53d',light:'#d3e88f',edge:'#3a5e1e',flesh:['#fdfee6','#e6efb6','#bcd275']},
  15:{deep:'#8a7238',mid:'#bda76c',light:'#f6efd4',edge:'#6d5a2a',flesh:['#fffdf2','#f3e9cd','#d8c7a0']},
  16:{deep:'#b55310',mid:'#e2761d',light:'#ffc271',edge:'#7a3c10',flesh:['#ffd88a','#ffa733','#df7c16']},
  17:{deep:'#5b1730',mid:'#8c2140',light:'#f07a92',edge:'#481027',flesh:['#f2a7bc','#c44361','#7d1c39']},
  18:{deep:'#527d2a',mid:'#78a33c',light:'#cfe08a',edge:'#2c5219',flesh:['#f4fad6','#d8e8a2','#a9c463']},
  19:{deep:'#8aa866',mid:'#b2ca86',light:'#f2f8da',edge:'#476b38',flesh:['#fdfef2','#eef4d8','#d2e0b4']},
  20:{deep:'#2e5a1f',mid:'#4f7f2c',light:'#b7d98a',edge:'#23471a',flesh:['#eaf5cf','#c2dd8b','#7fae47']},
  21:{deep:'#3f6a1e',mid:'#6b9a35',light:'#cfe590',edge:'#2b4f14',flesh:['#f4fbd9','#d6e7a0','#9cc05e']},
  22:{deep:'#2f6317',mid:'#58a02a',light:'#b9e277',edge:'#1f4710',flesh:['#f1fbd2','#cfe98f','#9ac656']},
  23:{deep:'#3f6a22',mid:'#6d9a3d',light:'#cfe090',edge:'#2b4d16',flesh:['#f3f9d9','#d7e7a6','#a3c065']},
  24:{deep:'#3f6b31',mid:'#7da847',light:'#c9df8a',edge:'#2c5125',flesh:['#f9f8df','#edf0c7','#cadc94']},
  25:{deep:'#4b7438',mid:'#8eae56',light:'#d9e6a0',edge:'#33592b',flesh:['#fbf8df','#eef0c9','#d3dfaa']},
  26:{deep:'#386333',mid:'#6c9b43',light:'#b9d77d',edge:'#294e2b',flesh:['#f3f4d6','#dce8b4','#b6cf84']},
  27:{deep:'#486f35',mid:'#82a94f',light:'#d2e69b',edge:'#31542a',flesh:['#faf7dc','#e8edc0','#c5d79a']}
 };
 function potatoWhole(g){
  const s=skins[12];
  drop(g,192,96);
  const body='M104 176C104 132 136 108 190 108C246 108 282 138 282 184C282 232 244 260 188 260C132 260 104 228 104 176Z';
  wash(g,body,grad(g,124,112,254,254,s.light,s.mid,s.deep),s.edge,2);
  g.save();g.clip(shape(body));
  g.globalAlpha=.3;g.fillStyle='#5f3a18';
  g.beginPath();g.ellipse(238,232,86,54,-.3,0,TAU);g.fill();
  g.globalAlpha=.22;g.fillStyle='#fff6e0';
  g.beginPath();g.ellipse(150,136,58,30,-.5,0,TAU);g.fill();
  g.globalAlpha=1;
  grain(g,192,186,86,64,110,['#6b442199','#ffe4b877','#8f5f2c88'],.5);
  g.restore();
  for(const [x,y,r] of [[148,166,10],[228,180,8],[176,226,7],[250,146,6],[126,206,5]]){
   loop(g,x,y,r,r*.74,s.deep,s.edge,1.1,.26);
   loop(g,x-1,y-1,r*.6,r*.4,'#e8c493',null);
   for(let i=0;i<3;i++)loop(g,x+range(-6,6),y+range(-4,4),1,.9,'#5a3a1c',null);
  }
  g.strokeStyle='#8a5a2c';g.globalAlpha=.4;g.lineWidth=1.2;
  for(let i=0;i<6;i++){
   const bx=range(120,268),by=range(124,248);
   g.beginPath();g.moveTo(bx,by);g.quadraticCurveTo(bx+5,by-4,bx+10,by-1);g.stroke();
  }
  g.globalAlpha=1;
  for(const side of [-1,1])
   leafShape(g,192+side*14,118,side*.5,44*(side>0?1:.9),20,['#c3d94f','#8ab136','#4f7a2c']);
 }
 function potatoCut(g,s){
  at(g,0,0,.1,s,s,()=>{
   const half='M-58 -30C-24 -52 30 -50 52 -26C68 -6 60 24 30 34C-4 44 -42 36 -54 14C-62 -2 -66 -16 -58 -30Z';
   wash(g,half,grad(g,-46,-40,36,34,...skins[12].flesh),'#6b4a24',1.7);
   g.save();g.clip(shape(half));
   g.strokeStyle='#c8a86e';g.globalAlpha=.5;g.lineWidth=1.3;
   for(let i=0;i<6;i++){
    g.beginPath();g.ellipse(-16+i*4,-26+i*11,17,6,-.4,0,TAU);g.stroke();
   }
   g.globalAlpha=1;
   grain(g,0,0,44,26,44,['#fffef0a0','#d9c09290'],.4);
   g.restore();
   for(const [x,y] of [[-28,-12],[14,-16],[26,10]]){
    loop(g,x,y,5,4,'#c9a86a','#8a6033',1);
    loop(g,x-.6,y-.8,2.6,1.8,'#fdf6e0',null);
   }
  });
 }
 function cucumberWhole(g){
  const s=skins[13];
  drop(g,196,104);
  at(g,196,182,-.14,1,1,()=>{
   const body='M-104 4C-100 -24 -70 -42 -20 -40C34 -38 84 -26 102 -6C114 8 100 28 74 36C34 48 -34 46 -74 36C-98 30 -108 18 -104 4Z';
   wash(g,body,grad(g,-80,-34,74,38,s.light,s.mid,s.deep),s.edge,2);
   g.save();g.clip(shape(body));
   for(let i=0;i<4;i++){
    const yy=-26+i*17;
    g.strokeStyle=i%2?'#dcef9688':'#3f6b2380';
    g.lineWidth=i%2?6:3.4;
    g.beginPath();g.moveTo(-104,yy+4);g.quadraticCurveTo(0,yy-4,104,yy+2);g.stroke();
   }
   g.globalAlpha=.3;g.fillStyle='#f2fad0';
   g.beginPath();g.ellipse(-4,-18,80,10,-.06,0,TAU);g.fill();
   g.globalAlpha=1;
   grain(g,-4,4,86,22,80,['#2f5a1a99','#e2f39c88','#ffffff66'],.42);
   g.restore();
   for(let i=0;i<24;i++){
    const cx=range(-92,90),cy=range(-32,30);
    loop(g,cx,cy,2.2,2.1,s.edge,null);
    loop(g,cx-.7,cy-.8,1.1,1,'#e5f5a2',null);
   }
   for(let j=0;j<5;j++)at(g,-106,8,j*TAU/5,1,1,()=>{
    wash(g,'M0 0Q-9 -4 0 -14Q9 -5 0 0Z','#fff3b6','#a9721d',1.1);
   });
   loop(g,-106,8,4.4,4.2,'#e0a327','#a9721d',1.1);
  });
  for(const side of [-1,1])
   leafShape(g,150+side*22,132,side*.66,54,22,['#a9cd4e','#6f9c34','#3f6b23'],1);
 }
 function cucumberCut(g,s){
  at(g,0,0,0,s,s,()=>{
   loop(g,0,0,32,32,grad(g,-22,-24,18,26,'#f2fbe0','#d6ea9d','#a6c964'),skins[13].edge,1.8);
   loop(g,0,0,24,24,'#f4fcd8','#87a83f',1.2);
   loop(g,0,0,16,16,null,'#9dbb52',1);
   for(let j=0;j<3;j++)at(g,0,0,j*TAU/3,1,1,()=>{
    loop(g,0,-10,3.1,4.2,'#fffef0','#a8bf63',1);
   });
   g.strokeStyle='#6f8f35';g.globalAlpha=.5;g.lineWidth=1;
   for(let j=0;j<9;j++){
    const a=j*TAU/9;
    g.beginPath();g.moveTo(Math.cos(a)*17,Math.sin(a)*17);g.lineTo(Math.cos(a)*29,Math.sin(a)*29);g.stroke();
   }
   g.globalAlpha=1;
  });
 }
 function cabbageWhole(g){
  const s=skins[14];
  drop(g,192,88);
  const cups=[[-40,244,-.9,1],[46,240,.94,.96],[-6,252,-.22,1],[18,250,.4,.94]];
  for(const [ox,oy,a,sc] of cups)at(g,ox,oy,a,sc,sc,()=>{
   wash(g,'M0 0Q-34 -34 -20 -74Q-4 -100 6 -88Q18 -100 24 -70Q34 -32 0 0Z',
    grad(g,0,-92,6,0,'#eef6c2','#c5e07a','#8fb843','#5f8a2c'),'#3a5e1e',1.6);
   g.strokeStyle='#4d7a2888';g.lineWidth=1.9;
   g.beginPath();g.moveTo(0,-3);g.quadraticCurveTo(-5,-46,0,-84);g.stroke();
  });
  const head='M120 176C120 134 152 116 196 116C242 116 272 142 272 180C272 220 240 244 196 244C152 244 120 216 120 176Z';
  wash(g,head,grad(g,138,124,258,238,'#fbfee0','#e8f1bb','#cadd92','#9dbd5e'),'#4b7428',1.9);
  g.save();g.clip(shape(head));
  g.strokeStyle='#7f9c46';g.globalAlpha=.75;g.lineWidth=1.6;
  for(let i=0;i<5;i++){
   g.beginPath();g.ellipse(196,180,62-i*11,58-i*10,.2,0,TAU*1.01);g.stroke();
  }
  g.globalAlpha=1;
  grain(g,196,180,58,52,70,['#fffef6a0','#a8c06090'],.32);
  g.restore();
  loop(g,196,180,26,24,'#fdfee8','#9cb961',1.3,.2);
  loop(g,196,180,13,12,null,'#a9c072',1.1);
  g.strokeStyle='#7c9a44';g.globalAlpha=.45;g.lineWidth=1;
  for(let j=0;j<9;j++){
   const a=j*TAU/9;
   g.beginPath();g.moveTo(196+Math.cos(a)*14,180+Math.sin(a)*13);
   g.lineTo(196+Math.cos(a)*24,180+Math.sin(a)*22);g.stroke();
  }
  g.globalAlpha=1;
 }
 function cabbageCut(g,s){
  at(g,0,0,0,s,s,()=>{
   loop(g,0,0,36,34,grad(g,-26,-26,26,28,...skins[14].flesh),'#5f7f34',1.7);
   for(let i=0;i<4;i++)loop(g,0,0,30-i*6.5,28-i*6,null,'#83a34b',1.5);
   loop(g,0,0,7,6,'#fdfee8','#9cb961',1.1);
   g.strokeStyle='#7c9a44';g.globalAlpha=.5;g.lineWidth=1;
   for(let j=0;j<11;j++){
    const a=j*TAU/11;
    g.beginPath();g.moveTo(Math.cos(a)*8,Math.sin(a)*7);g.lineTo(Math.cos(a)*28,Math.sin(a)*26);g.stroke();
   }
   g.globalAlpha=1;
  });
 }
 function cauliflowerWhole(g){
  const s=skins[15];
  drop(g,192,88);
  for(const [ox,oy,a,sc] of [[-52,240,-.76,.98],[52,238,.78,.94],[-20,250,-.3,.9],[24,248,.34,.9]])
   at(g,ox,oy,a,sc,sc,()=>{
    wash(g,'M0 0Q-26 -26 -16 -60Q-2 -84 5 -74Q14 -84 21 -58Q30 -24 0 0Z',
     grad(g,0,-78,4,0,'#d8e896','#9cc155','#5f8b34'),'#3f6b23',1.6);
   });
  const florets=[[-30,-24,24],[24,-30,22],[0,-6,26],[-44,-2,18],[44,0,17],[-8,-54,18],[10,26,19],[-26,22,17]];
  for(const [fx,fy,fr] of florets){
   const p=new Path2D(),n=9,cx=192+fx,cy=184+fy;
   for(let j=0;j<n;j++){
    const a=j*TAU/n,rr=fr*(j%2?.86:1.1);
    const px=cx+Math.cos(a)*rr,py=cy+Math.sin(a)*rr*.9;
    j?p.quadraticCurveTo(cx+Math.cos(a-.3)*fr*1.24,cy+Math.sin(a-.3)*fr*1.12,px,py):p.moveTo(px,py);
   }
   p.closePath();
   wash(g,p,grad(g,cx,cy-fr,cx+5,cy+fr,'#fffdf2','#f6edd4','#e2d1a8','#c2ae86'),'#9c8555',1.2);
   g.strokeStyle='#bda87788';g.lineWidth=1;
   for(let j=0;j<4;j++){
    const a=j*1.9+fx*.05;
    g.beginPath();g.arc(cx+Math.cos(a)*fr*.42,cy+Math.sin(a)*fr*.38,fr*.3,.6,2.6);g.stroke();
   }
  }
  grain(g,192,184,62,50,60,['#fffef6a0','#c8b48990'],.3);
 }
 function cauliflowerCut(g,s){
  at(g,0,0,0,s,s,()=>{
   for(const [fx,fy,fr] of [[-16,-14,16],[14,-16,15],[0,8,15],[18,4,13],[-18,6,13]]){
    const p=new Path2D(),n=9;
    for(let j=0;j<n;j++){
     const a=j*TAU/n,rr=fr*(j%2?.86:1.1);
     const px=fx+Math.cos(a)*rr,py=fy+Math.sin(a)*rr*.9;
     j?p.quadraticCurveTo(fx+Math.cos(a-.3)*fr*1.2,fy+Math.sin(a-.3)*fr*1.08,px,py):p.moveTo(px,py);
    }
    p.closePath();
    wash(g,p,grad(g,fx,fy-fr,fx+4,fy+fr,'#fffef8','#f8f1da','#e6d7b2'),'#9c8555',1.2);
   }
   wash(g,'M-34 22Q0 8 34 22Q0 38 -34 22Z','#cfe08c','#5f8b34',1.4);
  });
 }
 function pumpkinWhole(g){
  const s=skins[16];
  drop(g,192,98);
  const body='M104 186C104 142 138 118 192 118C248 118 282 144 282 188C282 236 244 260 190 260C136 260 104 232 104 186Z';
  wash(g,body,grad(g,124,122,254,254,s.light,s.mid,s.deep),s.edge,2);
  g.save();g.clip(shape(body));
  // Ribs run from the stem to the base, each with a lit edge.
  for(const dx of [-56,-30,0,30,56]){
   g.strokeStyle='#a04a12';g.lineWidth=1.5;
   g.beginPath();
   g.moveTo(192+dx*.55,122);g.quadraticCurveTo(192+dx*1.06,186,192+dx*.6,256);
   g.stroke();
   g.strokeStyle='#ffd488';g.lineWidth=1.7;
   g.beginPath();
   g.moveTo(192+dx*.62,128);g.quadraticCurveTo(192+dx*1.0,186,192+dx*.66,250);
   g.stroke();
  }
  g.globalAlpha=.26;g.fillStyle='#8f3f0f';
  g.beginPath();g.ellipse(244,238,84,50,-.3,0,TAU);g.fill();
  g.globalAlpha=1;
  grain(g,192,190,82,60,90,['#ffd07d99','#a04a1288'],.42);
  g.restore();
  // Stem and a curling tendril.
  wash(g,'M186 120Q184 96 196 86Q208 96 204 120Z',grad(g,188,88,204,120,'#8db63f','#4d7a2a'),'#33551d',1.6);
  g.strokeStyle='#4d7a2a';g.lineWidth=2.2;
  g.beginPath();g.moveTo(206,92);g.quadraticCurveTo(228,74,238,90);g.quadraticCurveTo(242,102,230,100);g.quadraticCurveTo(224,98,228,92);g.stroke();
  leafShape(g,214,116,.68,46,19,['#a9cd4e','#6f9c34','#3f6b23'],1);
 }
 function pumpkinCut(g,s){
  at(g,0,0,.06,s,s,()=>{
   const wedge='M-58 22Q-30 -54 10 -56Q48 -54 56 14Q34 40 0 42Q-34 40 -58 22Z';
   wash(g,wedge,grad(g,-24,-48,26,42,...skins[16].flesh),'#8a4a12',1.7);
   g.save();g.clip(shape(wedge));
   g.strokeStyle='#c9772a';g.globalAlpha=.5;g.lineWidth=1.2;
   for(let i=0;i<4;i++){
    g.beginPath();
    g.ellipse(-6+i*6,-14+i*12,22,8,-.3,0,TAU);g.stroke();
   }
   g.globalAlpha=1;
   grain(g,0,0,42,28,40,['#fff0c0a0','#c9772a90'],.4);
   g.restore();
   // The flat seeds sit in a pale ring.
   wash(g,'M-20 -12Q0 -30 22 -12Q26 6 8 14Q-12 18 -20 4Z','#fdf3cf','#b98a3e',1.2);
   for(let j=0;j<7;j++){
    const x=-14+j*5,y=-6+Math.sin(j*1.7)*7;
    loop(g,x,y,3.6,6,'#fffdf0','#a9762e',1,.3+j*.2);
   }
  });
 }
 function beetrootWhole(g){
  const s=skins[17];
  drop(g,192,96);
  // Three leaves ride above the root on pink stalks.
  for(const [a,len] of [[-.82,.9],[-.1,1.02],[.72,.94]]){
   at(g,192+(a>0?10:a<0?-10:0),126,a,1,1,()=>{
    g.strokeStyle='#8a2140';g.lineWidth=6;
    g.beginPath();g.moveTo(0,4);g.quadraticCurveTo(-4,-30,2,-58);g.stroke();
    g.strokeStyle='#c44361';g.lineWidth=3;
    g.beginPath();g.moveTo(0,4);g.quadraticCurveTo(-4,-30,2,-58);g.stroke();
   });
   leafShape(g,192+(a>0?14:a<0?-14:0)+a*22,74,a,len*74,26,['#a6cc4c','#73aa38','#40712e']);
  }
  const bulb='M132 196C132 162 158 140 192 140C226 140 252 162 252 196C252 232 224 254 192 254C160 254 132 232 132 196Z';
  wash(g,bulb,grad(g,148,146,236,250,s.light,s.mid,s.deep),s.edge,2);
  g.save();g.clip(shape(bulb));
  g.globalAlpha=.3;g.fillStyle='#3d0f20';
  g.beginPath();g.ellipse(230,238,60,42,-.3,0,TAU);g.fill();
  g.globalAlpha=.26;g.fillStyle='#ffb2c2';
  g.beginPath();g.ellipse(160,164,40,22,-.5,0,TAU);g.fill();
  g.globalAlpha=1;
  grain(g,192,200,54,44,80,['#48102799','#ff9db477','#7d1c3988'],.45);
  g.restore();
  // The taproot pulls to a point below.
  wash(g,'M186 246Q192 276 200 300Q204 310 210 300Q206 268 200 244Z',grad(g,190,248,208,300,'#8c2140','#5b1730'),s.edge,1.6);
  g.strokeStyle='#481027';g.globalAlpha=.4;g.lineWidth=1.1;
  for(let i=0;i<7;i++){
   const x=150+i*15;
   g.beginPath();g.moveTo(x,190);g.quadraticCurveTo(x+4,228,x+2,248);g.stroke();
  }
  g.globalAlpha=1;
 }
 function beetrootCut(g,s){
  at(g,0,0,0,s,s,()=>{
   loop(g,0,0,34,32,grad(g,-22,-24,22,26,...skins[17].flesh),'#5b1730',1.7);
   // The dark skin, then rings of pink that tighten to the heart.
   loop(g,0,0,28,26,null,'#8c2140',1.6);
   loop(g,0,0,21,19,null,'#c44361',1.4);
   loop(g,0,0,14,12.5,null,'#e07a93',1.2);
   loop(g,0,0,7,6,'#fbe6ec','#c44361',1);
   g.strokeStyle='#8c2140';g.globalAlpha=.4;g.lineWidth=1;
   for(let j=0;j<12;j++){
    const a=j*TAU/12;
    g.beginPath();g.moveTo(Math.cos(a)*8,Math.sin(a)*7);
    g.lineTo(Math.cos(a)*30,Math.sin(a)*27);g.stroke();
   }
   g.globalAlpha=1;
  });
 }
 function okraWhole(g){
  const s=skins[18];
  drop(g,196,94);
  for(const side of [-1,1])
   leafShape(g,196+side*30,222,side*1.14,58,22,['#bcd94f','#7fae38','#3f6b23'],1);
  at(g,196,168,-.06,1,1,()=>{
   const body='M-34 -78C-16 -92 16 -92 34 -78C40 -50 40 40 30 74C22 96 -22 96 -30 74C-40 40 -40 -50 -34 -78Z';
   wash(g,body,grad(g,-26,-80,24,84,s.light,s.mid,s.deep),s.edge,2);
   g.save();g.clip(shape(body));
   for(const dx of [-18,0,18]){
    g.strokeStyle=dx?'#3f6b2380':'#e2f39c88';
    g.lineWidth=dx?3:5;
    g.beginPath();
    g.moveTo(dx*.8,-84);g.quadraticCurveTo(dx*1.1,0,dx*.6,92);g.stroke();
   }
   g.globalAlpha=.28;g.fillStyle='#ffffff';
   g.beginPath();g.ellipse(-10,-40,12,44,-.1,0,TAU);g.fill();
   g.globalAlpha=1;
   grain(g,0,0,26,74,80,['#35602099','#e8f5b0a0'],.4);
   g.restore();
   // Soft spines along the ridges.
   for(let j=0;j<14;j++){
    const y=-70+j*11;
    for(const side of [-1,1]){
     g.strokeStyle='#356020';g.globalAlpha=.6;g.lineWidth=1;
     g.beginPath();g.moveTo(side*24,y);g.lineTo(side*30,y-3);g.stroke();
    }
   }
   g.globalAlpha=1;
   // The pale cap where the pod joined the stem.
   wash(g,'M-30 -80Q0 -96 30 -80Q0 -66 -30 -80Z',grad(g,-16,-90,16,-70,'#e8f3b6','#9fc257'),s.edge,1.5);
  });
 }
 function okraCut(g,s){
  at(g,0,0,0,s,s,()=>{
   const star=new Path2D(),n=5;
   for(let j=0;j<n*2;j++){
    const a=j*TAU/(n*2)-.3,r=j%2?22:32;
    const x=Math.cos(a)*r,y=Math.sin(a)*r*.96;
    j?star.lineTo(x,y):star.moveTo(x,y);
   }
   star.closePath();
   wash(g,star,grad(g,-18,-20,16,20,...skins[18].flesh),'#2c5219',1.7);
   g.save();g.clip(star);
   for(let j=0;j<10;j++){
    const a=j*TAU/10,d=8+j%2*7;
    loop(g,Math.cos(a)*d,Math.sin(a)*d*.9,3.2,3.6,'#fdfef0','#6f8f35',.9,a);
   }
   g.restore();
   loop(g,0,0,4,3.6,'#f6fbe0','#6f8f35',.9);
  });
 }
 function gourdWhole(g){
  const s=skins[19];
  drop(g,196,96);
  // A long pale gourd, waist in the middle, hanging at a slight tilt.
  at(g,196,180,.1,1,1,()=>{
   const body='M-30 -88C-8 -96 8 -92 16 -74C30 -46 40 -22 34 6C30 30 20 48 4 52C-16 56 -34 40 -40 12C-46 -18 -42 -50 -38 -70C-36 -82 -36 -85 -30 -88Z';
   wash(g,body,grad(g,-30,-86,26,50,s.light,s.mid,s.deep),s.edge,2);
   g.save();g.clip(shape(body));
   g.globalAlpha=.3;g.fillStyle='#6e8c50';
   g.beginPath();g.ellipse(24,34,28,34,.3,0,TAU);g.fill();
   g.globalAlpha=.3;g.fillStyle='#ffffff';
   g.beginPath();g.ellipse(-14,-52,12,40,-.1,0,TAU);g.fill();
   g.globalAlpha=1;
   grain(g,0,0,26,66,70,['#8aa86699','#ffffff99'],.4);
   g.strokeStyle='#7b9a58';g.globalAlpha=.35;g.lineWidth=1.1;
   for(let i=0;i<6;i++){
    const y=-70+i*22;
    g.beginPath();g.moveTo(-30,y);g.quadraticCurveTo(0,y+5,28,y);g.stroke();
   }
   g.globalAlpha=1;
   g.restore();
   // The pale stalk at the crown and a tendril beside it.
   wash(g,'M-14 -92Q-12 -108 -4 -114Q4 -106 2 -92Z',grad(g,-12,-112,2,-92,'#a9cd4e','#6f9c34'),'#3f6b23',1.5);
   g.strokeStyle='#4d7a2a';g.lineWidth=2.2;
   g.beginPath();g.moveTo(4,-106);g.quadraticCurveTo(26,-122,32,-106);g.quadraticCurveTo(34,-96,24,-98);g.stroke();
   leafShape(g,36,-72,.62,38,16,['#a9cd4e','#6f9c34','#3f6b23'],1);
  });
 }
 function gourdCut(g,s){
  at(g,0,0,0,s,s,()=>{
   loop(g,0,0,36,34,grad(g,-24,-24,24,26,...skins[19].flesh),'#476b38',1.7);
   loop(g,0,0,28,26,'#fdfef4','#9fb87c',1.2);
   for(let j=0;j<9;j++){
    const a=j*TAU/9,d=14+(j%2)*5;
    loop(g,Math.cos(a)*d,Math.sin(a)*d*.9,3.4,5,'#fffdf0','#a58b52',1,a+.4);
   }
   loop(g,0,0,6,5,'#f6fbe4','#9fb87c',1);
  });
 }
 // Spinach: a tied bunch of broad dark leaves fanning from one pale band.
 function spinachWhole(g){
  const s=skins[20];
  drop(g,192,102);
  for(const [x,a,len,sc] of [[96,-.9,.9,.95],[140,-.44,.86,1],[192,0,1,1.03],[244,.42,.9,.99],[286,.88,.84,.92]])
   at(g,x,236,a,sc,sc,()=>{
    const d='M0 0C-30 -26 -44 -72 -26 -114Q0 -134 10 -118Q30 -134 34 -100C42 -62 30 -24 0 0Z';
    wash(g,d,grad(g,0,-124,8,0,s.light,s.mid,s.deep),s.edge,1.8);
    g.save();g.clip(shape(d));
    g.strokeStyle='#2c571a';g.lineWidth=1.4;
    g.beginPath();g.moveTo(0,-4);g.quadraticCurveTo(-6,-54,2,-108);g.stroke();
    g.globalAlpha=.6;g.lineWidth=1.1;
    for(let j=0;j<4;j++){
     const y=-16-j*23;
     g.beginPath();g.moveTo(1,y);g.quadraticCurveTo(14,y-7,24,y-12);g.stroke();
     g.beginPath();g.moveTo(0,y-4);g.quadraticCurveTo(-12,y-10,-22,y-14);g.stroke();
    }
    g.globalAlpha=1;
    grain(g,0,-62,22,50,40,['#2e5a1e99','#cfe8a0a0'],.34);
    g.restore();
    g.strokeStyle='#e8f4bc';g.globalAlpha=.8;g.lineWidth=1.6;
    g.beginPath();g.moveTo(4,-30);g.quadraticCurveTo(12,-70,8,-100);g.stroke();
    g.globalAlpha=1;
   });
  wash(g,'M148 232Q192 220 238 232L236 254Q192 264 150 254Z',
    grad(g,156,224,222,256,s.mid,s.deep),s.edge,1.7);
  g.strokeStyle='#e9f4bc';g.lineWidth=1.5;
  g.beginPath();g.moveTo(160,240);g.quadraticCurveTo(192,232,226,240);g.stroke();
 }
 function spinachCut(g,s){
  at(g,0,0,0,s,s,()=>{
   loop(g,0,0,34,32,grad(g,-24,-24,22,26,...skins[20].flesh),'#2c571a',1.7);
   for(let j=0;j<5;j++){
    const a=j*TAU/5+.2;
    loop(g,Math.cos(a)*14,Math.sin(a)*13,10,7,'#d7ea9c','#5f8f3a',1.1,a);
   }
   loop(g,0,0,6,6,'#eef8cf','#6f9a3d',1);
  });
 }
 // Drumstick: a branch of leaves with two long pods hanging beneath it.
 function drumstickWhole(g){
  const s=skins[21];
  drop(g,192,102);
  g.strokeStyle='#5a3a1c';g.lineWidth=6;
  g.beginPath();g.moveTo(72,112);g.quadraticCurveTo(192,92,312,108);g.stroke();
  g.strokeStyle='#7b5a34';g.lineWidth=2.4;
  g.beginPath();g.moveTo(76,108);g.quadraticCurveTo(192,89,308,105);g.stroke();
  for(const [x,y,a] of [[92,98,-.9],[140,92,.5],[248,94,-.5],[296,100,.9]])
   leafShape(g,x,y,a,44,18,['#a9cd4e','#6f9c34','#3f6b23'],1);
  for(const [x,y,a,sc] of [[160,118,-.12,.92],[240,116,.1,.82]]){
   at(g,x,y,a,sc,sc,()=>{
    const d='M-18 0C-24 36 -20 92 -6 130C4 152 28 152 34 128C42 92 32 40 18 0Z';
    wash(g,d,grad(g,-16,0,26,140,s.light,s.mid,s.deep),s.edge,1.9);
    g.save();g.clip(shape(d));
    g.strokeStyle='#3f6a2380';g.lineWidth=1.3;
    for(const dx of [-8,0,8]){
     g.beginPath();g.moveTo(dx*.6,4);g.quadraticCurveTo(dx*1.2,66,dx*.5,132);g.stroke();
    }
    g.strokeStyle='#e8f5bc';g.lineWidth=2;
    g.beginPath();g.moveTo(-5,10);g.quadraticCurveTo(-11,66,-3,120);g.stroke();
    grain(g,0,72,16,54,40,['#3f6a1e99','#e2f2b4a0'],.34);
    g.restore();
   });
  }
 }
 function drumstickCut(g,s){
  at(g,0,0,0,s,s,()=>{
   loop(g,0,0,30,28,grad(g,-22,-22,20,24,...skins[21].flesh),'#2b4f14',1.7);
   loop(g,0,0,22,20,'#f7fce2','#5f8a34',1.3);
   for(let j=0;j<3;j++){
    const a=j*TAU/3-.7;
    loop(g,Math.cos(a)*11,Math.sin(a)*10,5.6,4.6,'#eef6c8','#6f9a3d',1.1,a);
   }
   loop(g,0,0,4,3.6,'#f6fbe0','#6f9a3d',.9);
  });
 }
 // Green chilli: a little bush with leaves and green chillies hanging below.
 function chilliWhole(g){
  const s=skins[22];
  drop(g,192,96);
  g.strokeStyle='#3f6b23';g.lineWidth=5;
  g.beginPath();g.moveTo(192,268);g.quadraticCurveTo(188,190,196,128);g.stroke();
  for(const [x,y,a,len] of [[158,178,-.9,42],[226,176,.9,42],[170,140,-.6,40],[214,138,.6,40],[192,128,0,40]])
   leafShape(g,x,y,a,len,18,['#a9cd4e','#6f9c34','#3f6b23'],1);
  for(const [x,y,a,sc] of [[168,236,-.2,.92],[222,226,.18,.84],[196,250,.02,.78]]){
   at(g,x,y,a,sc,sc,()=>{
    const d='M-10 0C-18 26 -16 62 -4 86C2 96 14 94 16 81C20 56 14 26 10 0Z';
    wash(g,d,grad(g,-12,2,14,90,s.light,s.mid,s.deep),s.edge,1.8);
    g.save();g.clip(shape(d));
    g.strokeStyle='#2f631780';g.lineWidth=1.2;
    g.beginPath();g.moveTo(0,6);g.quadraticCurveTo(-3,42,1,78);g.stroke();
    g.strokeStyle='#eef8c0';g.lineWidth=1.8;
    g.beginPath();g.moveTo(-5,12);g.quadraticCurveTo(-9,42,-2,68);g.stroke();
    g.restore();
    wash(g,'M-10 0Q0 -10 10 0Q0 6 -10 0Z',grad(g,-8,-4,8,0,s.mid,s.deep),s.edge,1.4);
   });
  }
 }
 function chilliCut(g,s){
  at(g,0,0,0,s,s,()=>{
   loop(g,0,0,26,25,grad(g,-18,-20,16,20,...skins[22].flesh),'#1f4710',1.7);
   loop(g,0,0,18,17,'#f6fce4','#5a8a2f',1.2);
   for(let j=0;j<6;j++){
    const a=j*TAU/6;
    loop(g,Math.cos(a)*8,Math.sin(a)*7.2,2.8,3.6,'#eef6cc','#6a9638',.9,a);
   }
   loop(g,0,0,3.6,3.2,'#f4fad9','#6a9638',.9);
  });
 }
 // Bitter gourd: a vine across the top and a knobbly pale gourd beneath it.
 function bitterGourdWhole(g){
  const s=skins[23];
  drop(g,192,100);
  g.strokeStyle='#3f6b23';g.lineWidth=5;
  g.beginPath();g.moveTo(70,110);g.quadraticCurveTo(192,86,314,104);g.stroke();
  for(const [x,y,a] of [[92,96,-.9],[140,90,.5],[252,92,-.6],[300,98,.9]])
   leafShape(g,x,y,a,42,17,['#a9cd4e','#6f9c34','#3f6b23'],1);
  at(g,196,118,-.1,1,1,()=>{
   const d='M-24 0C-36 30 -34 88 -16 124C-4 148 24 150 36 128C52 96 44 36 24 0Z';
   wash(g,d,grad(g,-24,0,34,140,s.light,s.mid,s.deep),s.edge,1.95);
   g.save();g.clip(shape(d));
   g.globalAlpha=.55;
   for(let j=0;j<8;j++)for(const side of [-1,1])
    loop(g,side*(14+6*Math.sin(j*.7)),16+j*13,3.4,2.8,'#e9f4b8',s.edge,1);
   g.globalAlpha=1;
   grain(g,0,70,20,54,44,['#3f6a2288','#e8f4b8a0'],.3);
   g.restore();
  });
 }
 function bitterGourdCut(g,s){
  at(g,0,0,0,s,s,()=>{
   loop(g,0,0,34,32,grad(g,-24,-24,22,26,...skins[23].flesh),'#2b4d16',1.9);
   loop(g,0,0,25,23,null,'#6d9a3d',1.3);
   for(let j=0;j<5;j++){
    const a=j*TAU/5-.4;
    loop(g,Math.cos(a)*12,Math.sin(a)*11,6,5,'#f2f9d6','#6d9a3d',1.1,a);
   }
   loop(g,0,0,5,4.4,'#eef6cc','#6d9a3d',1);
  });
 }
 const portraitLeaves={
  24:['#c8e15d','#79a63a','#3d702e'],25:['#c9df63','#7eaa43','#407438'],
  26:['#c5df5b','#76a640','#397038'],27:['#c8df64','#7ba843','#3c7139']
 };
 function portraitLeaf(g,id,x,y,a,len,w,bend=0){leafShape(g,x,y,a,len,w,portraitLeaves[id],bend)}
 function portraitSkin(g,id,d,rx=65,ry=70){
  const p=skins[id],path=wash(g,d,grad(g,-rx,-ry,rx,ry,p.light,p.mid,p.deep),p.edge,2);
  g.save();g.clip(shape(path));
  const shade=g.createRadialGradient(-rx*.38,-ry*.45,2,rx*.08,ry*.18,rx*1.3);
  shade.addColorStop(0,'#fff9d933');shade.addColorStop(.56,'#fff5ce12');shade.addColorStop(1,'#30200c42');
  g.fillStyle=shade;g.fillRect(-rx-5,-ry-5,rx*2+10,ry*2+10);
  grain(g,0,0,rx*.82,ry*.82,70,[p.edge+'55','#fff8d566',p.mid+'55'],.32);
  g.restore();return path;
 }
 function drawRidgeGourd(g){
  g.strokeStyle='#426a32';g.lineWidth=4;g.beginPath();g.moveTo(-73,-72);g.quadraticCurveTo(0,-92,72,-69);g.stroke();
  portraitLeaf(g,24,-48,-70,-.75,42,20,.5);portraitLeaf(g,24,39,-73,.62,44,21,.5);
  g.strokeStyle='#426a32';g.lineWidth=2.8;g.beginPath();g.moveTo(0,-78);g.quadraticCurveTo(-7,-101,8,-110);g.stroke();
  const d='M-16 -76Q-26 -67 -25 -49L-15 65Q-12 87 0 91Q13 87 16 65L25 -49Q26 -68 16 -76Q0 -85 -16 -76Z';
  const p=portraitSkin(g,24,d,31,93);g.save();g.clip(p);
  for(let i=-4;i<=4;i++){
   const x=i*5.3;g.strokeStyle=i%2?'#e9f2bd99':'#365f3088';g.lineWidth=i%2?2.5:1.8;
   g.beginPath();g.moveTo(x*.72,-73);g.bezierCurveTo(x*1.22,-28,x*.78,36,x*.72,80);g.stroke();
  }
  grain(g,0,2,20,76,52,['#fff8d477','#355c2e66'],.33);g.restore();
  g.strokeStyle='#e8f1b4';g.lineWidth=2;g.beginPath();g.moveTo(-12,-74);g.quadraticCurveTo(0,-82,12,-74);g.stroke();
 }
 function drawSnakeGourd(g){
  g.strokeStyle='#426b35';g.lineWidth=4;g.beginPath();g.moveTo(-72,-72);g.quadraticCurveTo(-12,-91,66,-68);g.stroke();
  portraitLeaf(g,25,-48,-71,-.78,43,20,.5);portraitLeaf(g,25,48,-69,.76,42,20,.5);
  at(g,0,0,-.07,1,1,()=>{
   const d='M-13 -83C-34 -56 19 -37 -10 -5C-37 24 15 47 -5 82Q15 91 23 70C34 37 -13 23 15 -7C43 -37 -8 -57 17 -82Q3 -94 -13 -83Z';
   const p=portraitSkin(g,25,d,35,93);g.save();g.clip(p);
   for(let i=-2;i<=2;i++){
    g.strokeStyle=i===0?'#f7f7d8b0':'#52784188';g.lineWidth=i===0?2.8:1.5;
    g.beginPath();g.moveTo(i*5,-80);g.bezierCurveTo(i*7,-42,-i*6,-27,i*4,-5);g.bezierCurveTo(i*8,28,-i*5,54,i*4,83);g.stroke();
   }
   grain(g,0,0,20,73,42,['#fff8d477','#406c3888'],.31);g.restore();
  });
  g.strokeStyle='#527841';g.lineWidth=2;g.beginPath();g.moveTo(0,-83);g.quadraticCurveTo(-5,-101,7,-108);g.stroke();
 }
 function drawClusterBeans(g){
  g.strokeStyle='#426b36';g.lineWidth=4;g.beginPath();g.moveTo(-48,81);g.quadraticCurveTo(-12,-1,45,-78);g.stroke();
  for(const [x,y,a] of [[-49,42,-.85],[-28,5,.72],[1,-30,-.78],[34,-63,.75]])portraitLeaf(g,26,x,y,a,48,22,.45);
  const pods=[[-39,20,-.58],[-18,-4,.1],[2,-28,-.35],[25,-51,.15],[47,-70,.42],[-4,19,.47]];
  for(const [x,y,a] of pods)at(g,x,y,a,1,1,()=>{
   const d='M-7 -39Q-13 -25 -9 16Q-7 37 0 40Q9 36 10 15Q13 -24 6 -39Q0 -45 -7 -39Z';
   const p=portraitSkin(g,26,d,18,42);g.save();g.clip(p);
   g.strokeStyle='#e4efb377';g.lineWidth=1.5;g.beginPath();g.moveTo(-2,-36);g.quadraticCurveTo(5,0,-1,36);g.stroke();
   for(let j=0;j<4;j++)loop(g,0,-20+j*13,2,2.7,'#dbe9a0','#6f9947',.6);
   g.restore();
  });
 }
 function drawBroadBeans(g){
  g.strokeStyle='#426a34';g.lineWidth=4;g.beginPath();g.moveTo(-74,-60);g.quadraticCurveTo(0,-91,76,-57);g.stroke();
  portraitLeaf(g,27,-48,-60,-.78,43,21,.5);portraitLeaf(g,27,48,-59,.75,45,21,.5);
  for(const [x,y,a,s] of [[-31,10,-.28,.78],[9,-4,.12,1],[39,22,.35,.78]])at(g,x,y,a,s,s,()=>{
   const d='M-48 -14Q-38 -30 -10 -25Q19 -29 47 -13Q53 -5 46 6Q18 22 -10 19Q-38 22 -48 7Q-52 -2 -48 -14Z';
   const p=wash(g,d,grad(g,-43,-20,43,18,'#d7e99c','#a8ca69','#6e9a48'),skins[27].edge,1.7);
   g.save();g.clip(p);
   for(let j=-1;j<=1;j++){
    const cy=j*8;loop(g,j*22,cy,9,7,grad(g,j*22-7,cy-5,j*22+7,cy+5,'#f1f2c1','#c9d99a','#8da85d'),'#6a8848',.9);
   }
   g.strokeStyle='#e9f2bb';g.lineWidth=2;g.beginPath();g.moveTo(-39,-11);g.quadraticCurveTo(0,-19,39,-10);g.stroke();g.restore();
  });
  g.strokeStyle='#426a34';g.lineWidth=2.6;g.beginPath();g.moveTo(0,-70);g.quadraticCurveTo(-3,-90,9,-103);g.stroke();
 }
 const portraits={24:drawRidgeGourd,25:drawSnakeGourd,26:drawClusterBeans,27:drawBroadBeans};
 function portraitWhole(g,id){
  g.translate(192,182);
   drop(g,0,78,100);at(g,0,0,0,1.17,1.17,()=>portraits[id](g));
 }
 function ridgeCut(g,s){
  at(g,0,0,0,s,s,()=>{
   loop(g,0,0,36,34,grad(g,-28,-28,26,28,...skins[24].flesh),skins[24].edge,1.8);
   loop(g,0,0,27,25,grad(g,-20,-20,20,20,'#fffdf0','#e6edbd','#c6d68f'),'#6a9142',1.2);
   for(let j=0;j<9;j++){
    const a=j*TAU/9;g.strokeStyle='#8bab54';g.lineWidth=1.2;
    g.beginPath();g.moveTo(Math.cos(a)*27,Math.sin(a)*25);g.lineTo(Math.cos(a)*35,Math.sin(a)*32);g.stroke();
   }
   for(let j=0;j<7;j++){
    const a=j*TAU/7;loop(g,Math.cos(a)*12,Math.sin(a)*11,2.8,3.7,'#fffef1','#9eaf69',.8,a);
   }
  });
 }
 function snakeCut(g,s){
  at(g,0,0,0,s,s,()=>{
   loop(g,0,0,36,34,grad(g,-28,-28,26,28,...skins[25].flesh),skins[25].edge,1.8);
   loop(g,0,0,27,25,'#fdfceb','#9fb87c',1.2);
   for(let j=0;j<8;j++){
    const a=j*TAU/8;loop(g,Math.cos(a)*14,Math.sin(a)*13,3,5,'#fffdf1','#a58b52',.9,a);
   }
   loop(g,0,0,5,4,'#f7f8e2','#9fb87c',.8);
  });
 }
 function clusterCut(g,s){
  at(g,0,0,0,s,s,()=>{
   loop(g,0,0,36,34,grad(g,-28,-28,26,28,...skins[26].flesh),skins[26].edge,1.8);
   loop(g,0,0,27,25,'#f8f9df','#8da75f',1.2);
   for(const [x,y] of [[-12,-10],[10,-11],[-12,11],[11,10]])loop(g,x,y,4.5,5.5,'#d7e5a2','#748e4b',.9,.18);
  });
 }
 function broadCut(g,s){
  at(g,0,0,0,s,s,()=>{
   loop(g,0,0,36,34,grad(g,-28,-28,26,28,...skins[27].flesh),skins[27].edge,1.8);
   loop(g,0,0,27,25,'#f8f8df','#8ca464',1.2);
   for(const [x,y,a] of [[-13,-5,-.15],[0,-2,.05],[13,2,.2]])
    loop(g,x,y,7,10,grad(g,x-5,y-8,x+5,y+8,'#f4f2c8','#c9d99a','#91aa61'),'#73894e',.9,a);
  });
 }
 function character(id){
  if(characters.has(id))return characters.get(id);
  if(!portraits[id])return null;
  const cv=document.createElement('canvas');cv.width=220;cv.height=250;
  const g=cv.getContext('2d'),previous=seed;g.scale(1.02,1.02);g.translate(108,128);g.lineJoin=g.lineCap='round';
  seed=92831+id*571;portraits[id](g);seed=previous;characters.set(id,cv);return cv;
 }
 const kinds={
  12:{whole:potatoWhole,cut:potatoCut},
  13:{whole:cucumberWhole,cut:cucumberCut},
  14:{whole:cabbageWhole,cut:cabbageCut},
  15:{whole:cauliflowerWhole,cut:cauliflowerCut},
  16:{whole:pumpkinWhole,cut:pumpkinCut},
  17:{whole:beetrootWhole,cut:beetrootCut},
  18:{whole:okraWhole,cut:okraCut},
  19:{whole:gourdWhole,cut:gourdCut},
  20:{whole:spinachWhole,cut:spinachCut},
  21:{whole:drumstickWhole,cut:drumstickCut},
  22:{whole:chilliWhole,cut:chilliCut},
  23:{whole:bitterGourdWhole,cut:bitterGourdCut},
  24:{whole:g=>portraitWhole(g,24),cut:ridgeCut},
  25:{whole:g=>portraitWhole(g,25),cut:snakeCut},
  26:{whole:g=>portraitWhole(g,26),cut:clusterCut},
  27:{whole:g=>portraitWhole(g,27),cut:broadCut}
 };

 // --- the five topics ----------------------------------------------------
 function soilBed(g,cy=266){
  wash(g,'M-150 '+cy+'Q-96 '+(cy-18)+' 0 '+(cy-18)+'Q96 '+(cy-18)+' 150 '+cy+'Q96 '+(cy+22)+' 0 '+(cy+24)+'Q-96 '+(cy+22)+' -150 '+cy+'Z',
   grad(g,-110,cy-16,96,cy+22,'#a96f38','#87542a','#653d1a'),'#4e2d12',1.6);
  for(let i=0;i<34;i++){
   g.globalAlpha=.5;g.fillStyle=i%2?'#5a3614':'#ffd08a';
   g.beginPath();g.arc(range(-136,136),range(cy-12,cy+20),range(1,2.3),0,TAU);g.fill();
  }
  g.globalAlpha=1;
 }
 // A whole plate is painted on its own 384 × 341 page, so it is placed by
 // moving its centre to the spot a composition needs.
 function veg(g,id,x,y,s=1,a=0){
  at(g,x,y,a,s,s,()=>{g.translate(-192,-182);kinds[id].whole(g)});
 }
 function growPlate(g,id){
  soilBed(g);
  // The seed, and one hopeful sprout beside the grown plant.
  at(g,64,276,-.3,1,1,()=>{
   wash(g,'M0 -12Q13 0 0 12Q-13 0 0 -12Z',grad(g,-6,-9,6,9,'#ffe9b0','#c79a55'),'#6b4a24',1.2);
  });
  at(g,96,272,0,1,1,()=>{
   g.strokeStyle='#4d7a2a';g.lineWidth=3;
   g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(7,-26,-2,-50);g.stroke();
   for(const side of [-1,1])leafShape(g,-2+side*3,-38,side*.72,30,13,['#a9cd4e','#6f9c34','#3f6b23']);
  });
  if(id===13){
   // A cucumber climbs, so the fruit hangs from the stem.
   g.strokeStyle='#3f6b23';g.lineWidth=4.5;
   g.beginPath();g.moveTo(238,272);g.quadraticCurveTo(214,196,236,120);g.stroke();
   for(let i=0;i<3;i++){
    const yy=250-i*46;
    for(const side of [-1,1])leafShape(g,230+side*6,yy,side*(.6+.08*i),34-i*3,15,
     ['#a9cd4e','#6f9c34','#3f6b23']);
   }
   veg(g,13,206,196,.56,.28);
  }else if(id===12){
   // Leaves above, tubers swelling below the soil line.
   g.strokeStyle='#3f6b23';g.lineWidth=4;
   for(const side of [-1,1]){
    g.beginPath();g.moveTo(232,270);g.quadraticCurveTo(232+side*26,226,232+side*34,196);g.stroke();
   }
   for(const [x,y,a] of [[266,212,-.7],[198,208,.7],[232,186,-.1]])
    leafShape(g,x,y,a,44,18,['#bcd94f','#7fae38','#3f6b23']);
   veg(g,12,232,300,.5);
   veg(g,12,178,304,.4);
  }else if(id===16){
   // A pumpkin trails its vine over the soil and the fruit rests on it.
   g.strokeStyle='#4d7a2a';g.lineWidth=4;
   g.beginPath();g.moveTo(150,268);g.quadraticCurveTo(206,246,258,262);g.stroke();
   for(const [x,y,a] of [[186,246,-.9],[228,250,.6],[270,262,-.4],[252,238,.8]])
    leafShape(g,x,y,a,42,17,['#bcd94f','#7fae38','#3f6b23']);
   for(let j=0;j<4;j++){
    at(g,206+j*14,238-j*6,j*.4,1,1,()=>{
     for(let k=0;k<5;k++)at(g,0,0,k*TAU/5,1,1,()=>{
      wash(g,'M0 0Q-8 -4 0 -13Q8 -5 0 0Z','#ffe575','#c98a1d',1.1);
     });
    });
   }
   veg(g,16,262,286,.6);
  }else if(id===17){
   // Only the leaf crowns show; the roots swell below the soil.
   for(const [x,a] of [[222,-.5],[248,-.06],[274,.45]])
    leafShape(g,x,262,a,58,22,['#a6cc4c','#73aa38','#40712e']);
   g.strokeStyle='#8a2140';g.lineWidth=4;
   g.beginPath();g.moveTo(248,262);g.quadraticCurveTo(246,286,250,300);g.stroke();
   veg(g,17,248,304,.52);
  }else if(id===18){
   // Okra stands tall; the pod hangs from the top of the stem.
   g.strokeStyle='#3f6b23';g.lineWidth=4.5;
   g.beginPath();g.moveTo(236,272);g.quadraticCurveTo(228,200,240,132);g.stroke();
   for(let i=0;i<3;i++){
    const yy=254-i*46;
    for(const side of [-1,1])leafShape(g,234+side*8,yy,side*(.72+.06*i),40-i*4,16-i,
     ['#bcd94f','#7fae38','#3f6b23']);
   }
   veg(g,18,216,166,.5,.32);
   veg(g,18,262,178,.4,-.3);
  }else if(id===19){
   // The gourd climbs and its long fruit hangs down from the vine.
   g.strokeStyle='#3f6b23';g.lineWidth=4.5;
   g.beginPath();g.moveTo(240,272);g.quadraticCurveTo(210,198,248,116);g.stroke();
   for(let i=0;i<3;i++){
    const yy=248-i*46;
    for(const side of [-1,1])leafShape(g,236+side*8,yy,side*(.66+.07*i),36-i*3,15-i,
     ['#a9cd4e','#6f9c34','#3f6b23']);
   }
   veg(g,19,212,208,.52,.12);
  }else if(id===20){
   // Spinach gathers into a low bunch of leaves from a seed in the soil.
   for(let i=0;i<5;i++){
    const side=i-2;
    leafShape(g,232+side*12,262-Math.abs(side)*4,side*.5,62-Math.abs(side)*7,26,
     ['#a9cd4e','#5f8f30','#2e5a1f']);
   }
   veg(g,20,238,238,.56,-.06);
  }else if(id===21){
   // The drumstick sapling grows a stem and nods its leafy crown.
   g.strokeStyle='#4d6e2a';g.lineWidth=5;
   g.beginPath();g.moveTo(238,272);g.quadraticCurveTo(238,206,244,150);g.stroke();
   for(const [x,y,a] of [[206,156,-.9],[280,154,.9],[244,132,0]])
    leafShape(g,x,y,a,50,20,['#a9cd4e','#6f9c34','#3f6b23'],1);
   veg(g,21,252,176,.42,.5);
  }else if(id===22){
   // A little chilli bush with a first green fruit hanging.
   g.strokeStyle='#3f6b23';g.lineWidth=4.5;
   g.beginPath();g.moveTo(238,272);g.quadraticCurveTo(232,216,242,168);g.stroke();
   for(const [x,y,a] of [[212,206,-.8],[266,204,.8],[242,166,0]])
    leafShape(g,x,y,a,40,17,['#bcd94f','#7fae38','#3f6b23'],1);
   veg(g,22,248,196,.44,-.2);
  }else if(id===23){
   // The bitter gourd vine climbs and its first knobbly fruit hangs down.
   g.strokeStyle='#3f6b23';g.lineWidth=4.5;
   g.beginPath();g.moveTo(236,272);g.quadraticCurveTo(210,196,250,124);g.stroke();
   for(let i=0;i<3;i++){
    const yy=246-i*44;
    for(const side of [-1,1])leafShape(g,238+side*8,yy,side*(.68+.06*i),38-i*3,15-i,
     ['#a9cd4e','#6f9c34','#3f6b23']);
   }
   veg(g,23,222,206,.46,.1);
   }else if(id===24){
    // Ridge gourd climbs the trellis and hangs its ridged fruit below.
    g.strokeStyle='#705130';g.lineWidth=3;
    g.beginPath();g.moveTo(180,270);g.lineTo(196,96);g.lineTo(294,96);g.stroke();
    g.strokeStyle='#3f6b23';g.lineWidth=4;
    g.beginPath();g.moveTo(170,268);g.quadraticCurveTo(213,222,218,112);g.quadraticCurveTo(252,90,288,100);g.stroke();
    for(const [x,y,a] of [[198,220,-.8],[230,176,.72],[238,126,-.65],[270,99,.65]])
     leafShape(g,x,y,a,42,18,['#c8e15d','#79a63a','#3d702e'],1);
    veg(g,24,222,192,.58,.06);
   }else if(id===25){
    // Snake gourd winds between leaves before its long fruit curls down.
    g.strokeStyle='#705130';g.lineWidth=3;
    g.beginPath();g.moveTo(176,270);g.lineTo(188,102);g.lineTo(298,102);g.stroke();
    g.strokeStyle='#426b35';g.lineWidth=4;
    g.beginPath();g.moveTo(168,268);g.bezierCurveTo(224,236,184,194,238,158);g.bezierCurveTo(284,128,226,113,292,100);g.stroke();
    for(const [x,y,a] of [[198,226,-.85],[218,184,.72],[258,145,-.68],[272,106,.7]])
     leafShape(g,x,y,a,42,18,['#c9df63','#7eaa43','#407438'],1);
    veg(g,25,236,186,.58,-.04);
   }else if(id===26){
    // Cluster beans grow along a low branching plant above the soil.
    g.strokeStyle='#416b36';g.lineWidth=5;
    g.beginPath();g.moveTo(226,270);g.quadraticCurveTo(222,204,236,142);g.moveTo(229,217);g.quadraticCurveTo(192,184,176,156);g.moveTo(231,194);g.quadraticCurveTo(270,167,282,138);g.stroke();
    for(const [x,y,a] of [[194,182,-.8],[220,160,.7],[262,169,-.7],[278,143,.7],[234,134,-.05]])
     leafShape(g,x,y,a,44,19,['#c5df5b','#76a640','#397038'],1);
    veg(g,26,236,190,.65,.02);
   }else if(id===27){
    // Broad beans climb a support, with broad pods hanging from the vine.
    g.strokeStyle='#705130';g.lineWidth=3;
    g.beginPath();g.moveTo(180,270);g.lineTo(194,98);g.lineTo(294,98);g.stroke();
    g.strokeStyle='#426a34';g.lineWidth=4;
    g.beginPath();g.moveTo(172,270);g.quadraticCurveTo(216,223,216,120);g.quadraticCurveTo(252,98,292,100);g.stroke();
    for(const [x,y,a] of [[196,220,-.8],[229,177,.72],[232,131,-.7],[270,100,.7]])
     leafShape(g,x,y,a,42,18,['#c8df64','#7ba843','#3c7139'],1);
    veg(g,27,232,188,.60,.04);
  }else{
   // A rosette that closes over the head as it grows.
   for(let i=0;i<5;i++){
    const side=i%2?1:-1;
    leafShape(g,234+side*(6+i*4),262-side*2,side*(.42+.16*i),64-i*5,25-i*3,['#d9ea9e','#a6c862','#6f9a35']);
   }
   veg(g,id,236,232,.66,.04);
  }
 }
 function insidePlate(g,id){
  drop(g,168,104);
  veg(g,id,150,192,1);
  // The cut face sits in a painted ring, the way the printed sheet magnifies.
  at(g,286,168,0,1,1,()=>{
   loop(g,0,0,54,54,'#fffdf0','#7a5a34',2.2);
   g.save();
   g.beginPath();g.arc(0,0,50,0,TAU);g.clip();
   kinds[id].cut(g,.94);
   g.restore();
   loop(g,0,0,54,54,null,'#5f4322',1.4);
  });
 }
 function helpPlate(g,id){
  drop(g,196,96);
  veg(g,id,190,196,1);
  // A little painted badge for what the vegetable does for you.
  at(g,308,96,.06,1,1,()=>{
   g.fillStyle='#ffd45c';g.strokeStyle='#a9721d';g.lineWidth=1.8;
   g.beginPath();
   for(let j=0;j<12;j++){
    const a=j*TAU/12,r=j%2?24:32;
    const x=Math.cos(a)*r,y=Math.sin(a)*r;
    j?g.lineTo(x,y):g.moveTo(x,y);
   }
   g.closePath();g.fill();g.stroke();
   g.fillStyle='#f6fae0';
   g.beginPath();g.arc(0,0,15,0,TAU);g.fill();g.stroke();
   g.fillStyle='#e2614a';
   g.beginPath();
   g.moveTo(0,7);
   g.bezierCurveTo(-13,-3,-7,-13,0,-5);
   g.bezierCurveTo(7,-13,13,-3,0,7);
   g.fill();
   g.strokeStyle='#a9563c';g.lineWidth=1;g.globalAlpha=.7;g.stroke();
   g.globalAlpha=1;
  });
  sparkle(g,86,84,9);
  sparkle(g,120,120,6);
 }
 function tastePlate(g,id){
  drop(g,150,90);
  veg(g,id,120,178,.94);
  // A wooden board with the cut pieces on it.
  at(g,266,238,0,.94,.94,()=>{
   loop(g,0,12,58,10,'#4a311033',null);
   wash(g,'M-58 -8Q-52 -18 0 -18Q52 -18 58 -8Q52 6 0 6Q-52 6 -58 -8Z',
    grad(g,-40,-16,40,4,'#f0d7a8','#d4ae74','#a87c48'),'#6b4a24',1.7);
   g.strokeStyle='#8a6033';g.globalAlpha=.45;g.lineWidth=1.2;
   for(let i=0;i<3;i++){
    g.beginPath();g.moveTo(-40+i*28,-13);g.quadraticCurveTo(-30+i*28,-6,-38+i*28,2);g.stroke();
   }
   g.globalAlpha=1;
  });
  at(g,248,224,-.1,.5,.5,()=>kinds[id].cut(g,1));
  at(g,290,232,.16,.44,.44,()=>kinds[id].cut(g,1));
  sparkle(g,238,150,10);
  sparkle(g,318,192,7);
 }
 function dishPaint(g,id){
  loop(g,0,4,60,20,'#e9e0c0','#8a6a3a',1.3);
  g.save();
  g.translate(0,-16);
  for(const [ox,oy,s] of [[-26,-4,.6],[8,2,.66],[32,-6,.54],[-6,-16,.5]]){
   g.save();g.translate(ox,oy);g.scale(s,s);kinds[id].cut(g,1);g.restore();
  }
  g.restore();
 }
 function cookPlate(g,id){
  drop(g,196,96,290);
  at(g,196,222,0,1.02,1.02,()=>{
   loop(g,0,20,74,13,'#4a311033',null);
   const body='M-66 -16Q-60 42 0 48Q60 42 66 -16Z';
   wash(g,body,grad(g,-52,-10,50,46,'#f6e6c4','#dfc094','#b7885a'),'#6b4a24',1.9);
   wash(g,'M-72 -24Q0 -38 72 -24Q0 -10 -72 -24Z',grad(g,-40,-30,44,-8,'#fffaee','#efdcb7'),'#6b4a24',1.7);
   g.save();g.clip(shape(body));
   g.strokeStyle='#3f6b2b';g.lineWidth=2;g.globalAlpha=.8;
   g.beginPath();g.moveTo(-60,8);g.quadraticCurveTo(0,20,60,8);g.stroke();
   for(let i=0;i<5;i++){
    const x=-44+i*22,y=12+Math.sin(i)*2.4;
    g.fillStyle=i%2?'#d8573b':'#6f8f45';
    g.beginPath();g.arc(x,y,3.6,0,TAU);g.fill();
    g.strokeStyle='#5d3d20';g.lineWidth=.9;
    g.beginPath();g.moveTo(x,y+4);g.quadraticCurveTo(x+3,y+9,x+7,y+6);g.stroke();
   }
   g.globalAlpha=1;
   g.restore();
   dishPaint(g,id);
   wash(g,'M-70 -22Q0 -34 70 -22Q0 -8 -70 -22Z',null,'#6b4a24',1.2);
  });
  for(let i=0;i<3;i++){
   const x=150+i*44;
   g.strokeStyle='#cfd7d0';g.globalAlpha=.7;g.lineWidth=2.6;
   g.beginPath();g.moveTo(x,140);g.quadraticCurveTo(x+10,120,x+20,138);g.stroke();
   g.globalAlpha=1;
  }
  sparkle(g,300,116,9);
  sparkle(g,268,84,6);
 }

 function plate(id,kind){
  const key=id+'-'+kind;
  if(plates.has(key))return plates.get(key);
  const cv=document.createElement('canvas');
  cv.width=W*2;cv.height=H*2;
  const g=cv.getContext('2d');
  g.scale(2,2);g.lineJoin=g.lineCap='round';
  seed=20260711+id*977+KIND.indexOf(kind)*31;
  // A faint wash of warm paper behind every plate.
  g.fillStyle='#fffdf4';g.fillRect(0,0,W,H);
  g.globalAlpha=.05;g.fillStyle='#e8c99a';g.fillRect(0,0,W,H);g.globalAlpha=1;
  ({grow:growPlate,inside:insidePlate,help:helpPlate,taste:tastePlate,cook:cookPlate})[kind](g,id);
  plates.set(key,cv);
  return cv;
 }
 function url(id,kind){
  const key=id+'-'+kind;
  if(!urls.has(key))urls.set(key,plate(id,kind).toDataURL('image/png'));
  return urls.get(key);
 }
 // Fill an element that shows one vegetable: the printed sheet cell for the
 // first twelve, this module's own plate for the rest. The help sheet is the
 // small 3 × 2 board of the six ways a vegetable helps, so it is indexed
 // separately from the tall 4 × 3 topic sheets.
 function paintInto(el,id,kind='inside'){
  if(id<PRINTED){
   const cols=kind==='help'?3:COLS,rows=kind==='help'?2:ROWS;
   el.style.backgroundImage='url(art/'+kind+'.png)';
   el.style.backgroundSize=(cols*100)+'% '+(rows*100)+'%';
   el.style.backgroundPosition=(100*(id%cols)/(cols-1))+'% '+(100*Math.floor(id/cols)/(rows-1))+'%';
   return sheet(kind);
  }
  el.style.backgroundImage='url('+url(id,kind)+')';
  el.style.backgroundSize='100% 100%';
  el.style.backgroundPosition='0 0';
  return null;
 }
 function cut(g,id,s=1){if(kinds[id])kinds[id].cut(g,s)}
  return {printed:id=>id<PRINTED,PRINTED,COLS,ROWS,TOPIC,plate,url,paintInto,sheet,character,cut};
})();
