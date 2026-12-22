'use strict';
// The Veggie Boogie drawings, with a separate canvas for each hinged piece.
// Layers are painted once when their character first opens in the book.
function animateSketch(canvas,floorShadow,playNote,drawStudy){
const TAU = Math.PI*2, {sin,cos,abs,PI,pow} = Math;
const clamp = (n,a=0,b=1) => Math.max(a,Math.min(n,b));
const mix = (a,b,k) => a+(b-a)*k;
let seed = 7193;
function rand(){ seed = (Math.imul(1664525,seed)+1013904223)>>>0; return seed/4294967296 }
const range = (a,b) => mix(a,b,rand());
const ink = '#28352a', wood = '#562f23', ruby = '#61202b', herb = '#25482b';
let c;
const path = d => typeof d === 'string' ? new Path2D(d) : d;
function stroke(d, color=ink, w=1.5){
  c.strokeStyle=color; c.lineWidth=w; c.stroke(path(d));
}
function paint(d,fill,color=ink,w=1.7){
  const p=path(d);
  if(fill){ c.fillStyle=fill; c.fill(p) }
  if(color && w) stroke(p,color,w);
  return p;
}
function ellipse(x,y,rx,ry,fill,color=null,w=1,a=0){
  const p=new Path2D(); p.ellipse(x,y,rx,ry,a,0,TAU); return paint(p,fill,color,w);
}
function grad(x,y,r,b,...colors){
  let g=c.createLinearGradient(x,y,r,b);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v)); return g;
}
function at(x,y,angle,sx,sy,draw) {
  c.save(); c.translate(x,y); c.rotate(angle); c.scale(sx,sy); draw(); c.restore();
}
function scratch(x,y,n,dx,dy,l,h,color=ink,w=.84){
  for(let i=0;i<n;i++){
    const X=x+i*dx+range(-1,1), Y=y+i*dy+range(-1.5,1.5), k=range(.4,1.18);
    stroke('M'+X+' '+Y+'l'+(l*k+range(-1,1))+' '+(h*k+range(-1,1)),color,w*range(.65,1.25));
  }
}
function wash(d,fill,edge,width,detail){
  const p=paint(d,fill,null);
  c.save(); c.clip(p);
  stroke(p,'#472e1411',14);
  stroke(p,'#452c1622',4);
  if(detail) detail();
  c.restore();
  if(edge) stroke(p,edge,width*.94);
}
// Fine paper tooth, watercolor pooling and a slightly broken ink edge.
// This field is shared by the small, cached painted layers.
const grainSize=1024, noise=new Float32Array(grainSize*grainSize);
for(let i=0;i<noise.length;i++) noise[i]=rand()-.5;
function field(x,y){
  const a=x|0,b=y|0,k=x-a,l=y-b,j=(b&1023)<<10,m=((b+1)&1023)<<10;
  const u=a&1023,v=(a+1)&1023;
  return mix(mix(noise[j+u],noise[j+v],k),mix(noise[m+u],noise[m+v],k),l);
}
function texture(g,w,h){
  const pixels=g.getImageData(0,0,w,h), data=pixels.data;
  const orig=new Uint8ClampedArray(data);
  const xo=range(5,650), yo=range(5,650);
  for(let y=1;y<h-1;y++){
    for(let x=1,i=(y*w+1)*4;x<w-1;x++,i+=4){
      if(!orig[i+3]&&!orig[i-1]&&!orig[i+7]&&!orig[i-w*4+3]&&!orig[i+w*4+3]) continue;
      const X=x+xo,Y=y+yo, r=noise[(x&1023)+((y&1023)<<10)];
      {
        const dx=field(X/9,Y/9)*1.8+field(Y/3,X/3)*.82+r*.57;
        const dy=field(Y/11,X/11)*1.78+field(X/2.6,Y/2.6)*.84+r*.66;
        const u=i+(dx<0?-4:4),v=i+(dy<0?-4:4)*w;
        const a=Math.min(.76,abs(dx)*.78),b=Math.min(.76,abs(dy)*.78);
        for(let k=0;k<4;k++) data[i+k]=mix(mix(orig[i+k],orig[u+k],a),mix(orig[v+k],orig[v+u-i+k],a),b);
      }
      const fleck=field(X/4,Y/1.8), broad=field(X/40,Y/22), fine=field(X/1.6,Y/1.5);
      const pool=broad+.16*fleck+.1*r;
      const tint=pool>.19?6:pool<-.18?-5:0;
      const t=r*19+fleck*12+broad*14+fine*12+tint+(r>.46&&fleck>.02?22:0);
      data[i]+=t; data[i+1]+=t; data[i+2]+=t*.95;
    }
  }
  g.putImageData(pixels,0,0);
}
let actor;
function character(name,tempo,style,x=100,y=248,size=1) {
  actor={name,tempo,style,x,y,size,phase:range(0,TAU),layers:[],hover:0,focusX:0,focusY:0};
}
// A layer has a local hinge, an ink bounding box and a motion channel.
// Coordinates are in illustration units, with a common floor near y=248.
function layer(kind,px,py,bounds,draw,gain=1) {
  const [x,y,r,b]=bounds, ratio=3.5, pad=3;
  const cv=document.createElement('canvas');
  const w=cv.width=Math.ceil((r-x+pad*2)*ratio),h=cv.height=Math.ceil((b-y+pad*2)*ratio);
  c=cv.getContext('2d',{willReadFrequently:true});
  c.scale(ratio,ratio); c.translate(pad-x,pad-y); c.lineCap=c.lineJoin='round';
  draw(); texture(c,w,h);
  const part={kind,px,py,gain,cv,x:x-pad,y:y-pad,w:w/ratio,h:h/ratio};
  if(kind==='legL'||kind==='legR'||(!kind&&b>200))part.sole=sole(part,c,w,h,ratio);
  actor.layers.push(part);
}
const fixed=(box,fn)=>layer('',0,0,box,fn);
function face(x,y,span,eye,mouth,tone=wood,tilt=0,brows=false){
  actor.layers.push({kind:'face',x,y,span,eye,mouth,tone,tilt,brows});
}
function leaf(x,y,length,width,angle,palette=0,bend=0){
  const palettes=[
    ['#bccf45','#88ae34','#547e30'],['#d5d957','#a2b735','#7a9328'],
    ['#9fc849','#65a240','#33773b'],['#8fc45c','#429052','#22644a'],
    ['#e0dc46','#c79424','#d45a2d'],['#b6d357','#89aa38','#498535']
  ];
  const [hi,mid,low]=palettes[palette];
  at(x,y,angle,width/50,length/100,()=>{
    const tip=bend*18, side=tip*.62, vein='M0 0 Q'+(tip+10)+' -58 '+tip+' -97';
    const d='M-2 0 C-8 -24 -29 -22 -24 -56 Q-25 -81 '+tip+' -100 C'+(tip+10)+' -95 28 -88 24 -60 C28 -38 10 -29 2 0Z';
    wash(d,grad(-18,-85,14,-9,hi,mid,low),herb,1.35,()=>{
      paint(vein+' L-45 -95 -40 -30Z','#284c1727',null);
      paint('M-24 -56 Q-7 -75 2 -72 Q-10 -82 -17 -77Z','#fffbb426',null);
      for(let i=0;i<3;i++){
        const Y=-24-i*18, X=(tip+6)*(-Y/100);
        stroke('M'+X+' '+Y+'q-5 -12 -23 -20 M'+X+' '+(Y-6)+'q7 -11 22 -17','#264823be',.96);
      }
      stroke(vein,'#eff593',3.1); stroke(vein,herb,1.26);
      scratch(-19,-43,4,1.2,3,1,-7,'#31562498');
    });
    stroke('M-2 0Q-4 -22 -14 -34',herb,.75);
  });
}
// The little root tips turn independently as each dancer kicks.
function foot(x,y,s,angle,fill,edge=wood,len=1,amp=1){
  layer(s<0?'legL':'legR',x,y,[x-36,y-11,x+36,y+43],()=>{
    at(x,y,angle,s,len,()=>{
      wash('M-9 -6 Q-12 12 -6 23 C-1 33 17 31 17 22 Q18 17 10 15 Q7 6 10 -6Z',fill,edge,1.65,()=>{
        stroke('M-7 14 Q-1 17 8 13 M-6 18 Q-2 20 3 17 M11 28L11 25 M14 26L14 23',edge,.8);
        stroke('M-4 22 Q-3 26 2 26','#fff2ad73',1.8);
      });
    });
  },amp);
}
function spots(list,fill,edge,w=.85){
  for(const [x,y,rx,ry,a=0] of list) ellipse(x,y,rx,ry,fill,edge,w,a);
}
// Carrot runs on the tip of a long, tapered root. The three plumes
// and the two little turned-up toes each have their own hinge.
function carrot(){
  character('Carrot',1.06,0,101,252,1);
  const edge='#733313',crease='#a74812';
  function plume(kind,x,y,angle,length,width,colors,gain){
    layer(kind,x,y,[-3,-13,200,98],()=>{
      at(x,y,angle,width,length,()=>{
        wash('M-4 1 Q-8 -29 -5 -53 L3 -52 Q-1 -29 4 1Z',
          grad(-6,-31,3,-31,'#4f8d35','#bfd74f'),herb,1.45);
        // Scalloped side leaflets and a little fork at the tip.
        wash('M-4 -20C-9 -35 -35 -28 -31 -44Q-30 -48 -21 -45Q-31 -58 -14 -52Q-31 -69 -16 -67Q-23 -84 -8 -75C-7 -98 10 -94 6 -73Q23 -84 16 -68Q31 -70 16 -54C40 -61 22 -44 17 -43Q35 -46 25 -35C20 -30 7 -33 1 -21Z',
          grad(-11,-78,9,-25,...colors),herb,1.75,()=>{
            paint('M-3 -26 Q-6 -50 -1 -85 Q7 -62 17 -68 L6 -51 L20 -53 L6 -37 L28 -40 L6 -21Z','#25572735',null);
            stroke('M-3 -12 Q-8 -56 0 -84 M-5 -30 Q-12 -39 -25 -42 M-4 -39 Q5 -50 19 -51 M-4 -48 Q-8 -55 -22 -61 M-3 -56 Q6 -64 13 -66 M-2 -66 L-12 -74',herb,1.12);
            stroke('M-1 -19 Q-5 -45 1 -73 M-8 -43 Q-11 -48 -17 -49 M4 -39L15 -46 M-11 -60L-16 -64','#eaf477',1.8);
            scratch(-22,-41,4,3,1,2,5,herb,.71);
          });
        stroke('M-1 -7L-2 -24',herb,.94);
      });
    },gain);
  }
  plume('leafL',91,88,-1.03,1,.84,['#bbd74a','#69a53a','#386e2f'],1.17);
  plume('leafR',98,87,.85,1.02,.89,['#cee04d','#82b332','#437931'],.82);
  plume('crest',95,88,-.09,1,.95,['#c7dd43','#95bd2c','#487e2b'],1);
  function toe(left,x,y){
    const s=left?-1:1;
    layer(left?'legL':'legR',x,y,[85,188,178,256],()=>{
      at(x,y,left?-.2:-.84,s*.85,left?.78:.86,()=>{
        wash('M-13 -9C-12 6 -11 32 -2 43Q4 51 13 42Q19 36 9 34Q3 26 19 -4Z',
          grad(0,1,0,45,'#f47a18','#e56112','#ff961e'),edge,1.8,()=>{
            stroke('M-12 12Q-3 14 6 11M-12 23L0 22M-2 29L10 26M-8 36L0 35',crease,1.13);
            stroke('M-3 39Q1 43 9 39','#ffce61',1.76);
          });
      });
    },.83);
  }
  toe(false,123,207);toe(true,109,216);
  layer('wave',54,146,[4,80,68,160],()=>{
    c.translate(6,-5);
    wash('M57 145Q19 142 19 112C19 103 12 101 8 105C-3 118 12 158 53 161Z',
      grad(15,105,29,158,'#ffbc43','#ff8c17','#db5914'),edge,1.73,()=>{
        stroke('M10 105L10 110M15 104L14 110M5 121L13 119M11 136L20 132M23 151L29 144M34 149L36 145',edge,.99);
        stroke('M16 114Q17 133 30 139','#ffe393',1.85);
      });
  },.79);
  layer('armR',136,144,[123,127,190,181],()=>{
    c.translate(-10,-5);
    wash('M139 139Q184 141 194 166Q199 181 187 178Q183 178 178 170Q165 156 139 158Z',
      grad(159,144,173,180,'#ffc044','#f58a1c','#e26419'),edge,1.74,()=>{
        stroke('M194 172L189 170M192 176L187 173M173 146L168 153M159 143L156 148',edge,1);
        stroke('M174 152Q183 156 188 164','#ffe077',1.95);
      });
  },.79);
  fixed([38,59,155,237],()=>{
    wash('M94 75C131 72 151 91 148 126C146 154 134 177 134 202Q133 228 118 231Q105 234 91 216C68 186 46 158 43 125Q38 78 94 75Z',
      grad(73,74,109,231,'#ffc244','#ff951a','#fb7314','#ed5910'),edge,1.96,()=>{
        paint('M56 81C26 152 132 257 138 176L141 238H68L30 114Z','#c8471344',null);
        paint('M52 120Q52 84 96 86Q66 93 61 117Z','#ffe78280',null);
        stroke('M40 100Q58 96 70 96M42 111L56 108M44 148Q58 145 72 146M66 169Q86 162 113 166M61 176L84 171M73 190Q90 183 101 184M115 180Q126 178 140 178M92 199Q105 194 124 194M117 155Q131 152 149 154M149 139L134 137M119 95Q142 95 153 105M140 112L150 114M72 85Q86 82 102 83M89 216Q113 205 137 206M109 220L135 214',crease,1.16);
        stroke('M54 106Q60 91 78 89M87 87L96 87M48 121L49 128M59 151L70 150M78 170Q88 166 98 168M120 158L137 156M99 200Q105 198 115 198M105 214L119 210','#ffdf77',2.16);
        spots([[58,128,2,1.14,-.33],[62,132,1.32,1],[55,134,1.26,1],[129,126,2.16,1.13],[134,122,1.28,.9],[136,128,1.26,.94],[106,90,4.6,1.1,.06],[89,155,6.4,1.22,-.05],[108,182,4.4,1,-.15]],'#ffcf51','#c45b12',.77);
        scratch(46,104,7,1.8,-2.8,-2,7,crease);
        scratch(124,220,7,1.25,-3,-4,3,crease,.8);
      });
    // Pressed daisy tucked into the hairline.
    at(65,83,-.38,1,1,()=>{
      leaf(-1,0,24,12,-1.16,2);
      flower(0,-2,.84,-.08,'#fffef0','#fff1b6');
    });
  });
  face(95,126,40,'round','tooth',wood,-.069,'lift');
}
// Red Radish has two soft ear-shaped leaves that fold down in peekaboo.
function radish(){
  character('Red Radish',1.27,1,108,245,1);
  function ear(kind,x,y,a,s,palette){
    layer(kind,x,y,[14,0,198,134],()=>{
      at(x,y,a,s,1,()=>{
        wash('M-5 0Q-9 -17 -8 -30C-32 -31 -26 -48 -19 -49Q-39 -56 -24 -69C-41 -94 -19 -116 0 -116C24 -117 35 -94 23 -74Q37 -60 18 -52Q36 -43 10 -30Q2 -25 4 0Z',
          grad(-14,-98,4,-11,...palette),herb,1.8,()=>{
            paint('M-3 -9 Q8 -69 -5 -116L-40 -101L-30 -30Z','#245a3831',null);
            stroke('M1 -17Q-5 -49 -21 -42 M-1 -42 Q7 -57 20 -60 M-1 -52 Q-10 -62 -24 -61M0 -64 Q6 -82 22 -86 M0 -73Q-6 -85 -22 -86 M0 -89L9 -101','#335e2e',1.15);
            const mid='M-1 0Q4 -61 -4 -104';
            stroke(mid,'#566825',5);stroke(mid,'#eced95',3.3);
            stroke('M-1 -2L0 -26','#eb8367',3);
            stroke('M-13 -103Q-24 -95 -22 -90M10 -79L18 -83M4 -48L11 -54','#ecf598',1.8);
            scratch(-21,-68,4,2,-.8,-2,-5,'#2e633c');
          });
      });
    },s>0?.92:1.12);
  }
  ear('leafL',105,127,-.44,-1,['#c2db5a','#82bb3e','#327337']);
  ear('leafR',115,126,.29,.93,['#98ce4a','#63a840','#377a37']);
  foot(87,211,-1,.43,'#e83947',ruby,1.11,.86);
  foot(136,213,1,-.12,'#e8354b',ruby,1.07,.73);
  fixed([40,106,186,244],()=>{
    wash('M109 117 C157 111 184 140 180 174 Q177 207 128 219 Q110 223 115 230 Q116 235 125 236 Q127 241 118 240 Q104 240 98 222 C58 211 38 186 46 154 Q56 115 109 117Z',
      grad(96,118,107,219,'#ff6652','#fb3346','#dd1545','#c11b48'),ruby,1.94,()=>{
        paint('M46 168Q74 216 167 177Q183 161 186 149L181 218L81 234Z','#9c0c3542',null);
        wash('M43 189 C61 184 67 198 85 196 Q100 193 113 199 Q136 191 143 194 Q152 196 180 180L177 240L90 250Z',
          grad(94,191,96,223,'#fffbdf','#f8dfbc'),'#9e3746',1.1,()=>{
            stroke('M66 199Q78 210 98 212M141 201L154 198M105 224L108 230','#b96c54',.87);
            stroke('M92 207Q104 210 126 205','#fffff1',2.4);
          });
        stroke('M54 157Q58 130 89 126M128 124Q156 127 164 145M49 171Q51 183 59 188M144 186Q152 185 158 180','#94233b',1);
        stroke('M60 149Q66 134 85 131M93 128L99 127','#ffba8a',3.35);
        ellipse(57,156,2.1,3.4,'#ffdfa9',null,0,.36);
        scratch(163,184,5,2,-3,2,-6,'#9c153a');
        for(let i=0;i<58;i++)ellipse(range(58,160),range(132,191),range(.32,1.13),.62,'#ffeeb588');
      });
  });
  face(113,155,39,'round','cat','#48172a',-.047);
}
// 03 • Broccoli
function broccoli(){
  character('Broccoli',.97,2,100,242,1);
  const edge='#22462a';
  foot(83,213,-1,.21,'#83b642',edge,1);
  foot(116,216,1,-.75,'#94c74b',edge,1.08);
  layer('armL',73,162,[20,131,83,191],()=>{
    wash('M78 152 Q52 171 40 145 Q36 132 30 136 Q19 143 27 158 Q38 187 80 182',grad(29,136,50,183,'#c5dd60','#75ab40'),edge,1.65,()=>{
      stroke('M31 137Q29 141 31 145 M27 140L27 145 M42 166 Q50 176 62 174',edge,.92);
    });
  });
  layer('armR',128,163,[119,148,171,202],()=>{
    wash('M124 157 Q157 154 166 185 Q172 201 157 198 Q153 197 149 188 Q145 174 121 180','#81b943',edge,1.8,()=>{
      stroke('M160 198L159 193 M165 196L163 192',edge,1.05);
    });
  });
  fixed([34,84,163,228],()=>{
    wash('M58 208 Q72 153 43 119 L35 96 L74 93 L89 123 L96 87 L125 89 L113 121 Q136 87 161 98 Q134 138 140 171 Q154 221 126 223 Q95 229 71 222 Q58 220 58 208Z',grad(63,100,122,219,'#62943c','#afd95e','#cfe579','#95bf50'),edge,1.9,()=>{
      paint('M67 110 Q83 155 78 217 L67 223 L63 142Z','#4a8c3666',null);
      stroke('M76 132 Q86 149 80 177 M88 142L84 118 M125 130L117 143 M127 181Q125 201 130 212 M99 198L100 219 M71 214L73 197 M118 184L119 199','#558738',1);
      stroke('M82 199 L81 215 M91 146L90 160 M109 208L109 194','#ebf591',2.2);
      scratch(68,219,8,4,.6,1,-12,edge);
    });
  });
  face(100,168,36,'happy','laugh',edge,-.065);
  // Each floret is made up of smaller scallops and a scattering of ink curls.
  function crown(x,y,r,light,mid,dark){
    const n=Math.floor(r*.34);
    const pts=[];
    for(let i=0;i<n;i++){
      let a=i*TAU/n,s=r*range(.83,.94);
      pts.push([x+cos(a)*s,y+sin(a)*s*.88]);
    }
    let shape='M'+pts[0].join(' ');
    for(let i=1;i<=n;i++){
      let a=(i-.5)*TAU/n,s=r*range(1.08,1.29);
      shape+=' Q'+(x+cos(a)*s)+' '+(y+sin(a)*s*.88)+' '+pts[i%n].join(' ');
    }
    wash(shape+'Z',grad(x,y-r*.86,x+7,y+r*.74,light,mid,dark),edge,1.65,()=>{
      for(let i=0;i<r*1.35;i++){
        const a=rand()*TAU,rad=Math.sqrt(rand())*r;
        const X=x+rad*cos(a),Y=y+rad*sin(a)*.9,k=range(1.2,4);
        if(i%3===0) ellipse(X,Y,k*.55,k*.63,i%2?'#d6ed6966':'#1c502966');
        else stroke('M'+X+' '+Y+'q'+k+' -4 '+k*2+' 0',Y>y+4?'#174e3699':'#cee96d99',range(.8,1.6));
      }
    });
  }
  layer('leafL',91,130,[10,21,169,141],()=>{
    crown(63,70,46,'#6bac41','#408f49','#246448');
    crown(127,62,39,'#64b44d','#389244','#1b6242');
    crown(95,98,45,'#62a647','#337e3e','#225a39');
    crown(50,99,38,'#77ba42','#439643','#1f7041');
  },.5);
  layer('leafR',115,120,[36,15,190,134],()=>{
    crown(147,91,40,'#78b941','#449746','#23653c');
    crown(93,64,51,'#9ccc41','#54a53f','#25723a');
  },.47);
}
// The night owl's vine curls out of the skin and carries two heart leaves.
function sweetPotato(){
  character('Sweet Potato',.84,3,98,247,1);
  const edge='#692738',vine='#80203d';
  function heart(x,y,a,s){
    at(x,y,a,s,s,()=>{
      wash('M0 0C-18 16 -38 -4 -29 -24Q-24 -36 -2 -58Q7 -41 21 -35C49 -16 28 17 0 0Z',
        grad(1,-52,-10,7,'#bed554','#78a243','#47672f'),herb,1.78,()=>{
          paint('M0 1Q-7 -35 -2 -58L31 -31L37 8Z','#255d313c',null);
          stroke('M-1 0Q-6 -31 -2 -55M-2 -6Q-11 -18 -25 -20M-3 -15Q4 -27 16 -31M-3 -26L-18 -35M-1 -3Q13 -16 26 -16',herb,1.21);
          stroke('M0 -3Q-3 -30 -2 -42M-6 -9L-15 -16M4 -4Q13 -9 23 -10','#d9df6f',1.76);
          scratch(18,-25,5,2,3,4,1,herb);
        });
    });
  }
  layer('leafL',80,106,[20,20,130,116],()=>{
    const loop='M81 108C35 65 99 37 105 71C108 90 82 93 84 76Q85 70 91 71';
    stroke(loop,edge,5.2);stroke(loop,'#ea6a68',2.65);
    heart(67,77,-.83,.72);
  },.89);
  layer('leafR',84,102,[61,2,171,115],()=>{
    const stem='M85 106Q61 34 123 56';
    stroke(stem,edge,8);stroke(stem,'#db4f70',5);stroke('M81 71Q81 46 108 52','#ffc398',1.67);
    heart(120,56,.78,.93);
  },1.04);
  foot(79,212,-1,-.21,'#d94752',vine,1.12,.75);
  foot(119,215,1,-.29,'#dc4850',vine,1.09,.74);
  layer('glideR',142,151,[131,114,199,167],()=>{
    wash('M133 144 Q164 156 182 124 Q189 112 194 120 Q201 132 181 150 Q160 167 133 162Z',grad(191,119,147,158,'#ff8363','#e44d4c','#b42d44'),vine,1.75,()=>{
      stroke('M193 120L189 125 M190 118L186 123 M186 136Q178 152 157 156 M163 150L169 148',vine,.95);
      scratch(142,162,6,3,-.2,4,-3,vine,.78);
    });
  });
  fixed([17,72,182,234],()=>{
    // A crooked, rosy tuber, full at the shoulders and curling into a point.
    wash('M79 90Q111 85 132 111C150 132 141 155 171 174Q184 183 166 193C140 206 145 220 112 226C70 236 41 202 39 165C38 139 22 124 38 105Q50 91 79 90Z',
      grad(102,91,90,225,'#f38a74','#dd5963','#bd3b59','#91304c'),edge,1.95,()=>{
        paint('M21 123C70 126 39 215 123 209Q143 206 170 182L193 193L136 243H41Z','#67153744',null);
        paint('M36 129Q42 112 72 101Q109 95 126 114Q95 75 45 98Z','#ffca8566',null);
        stroke('M39 117Q40 105 62 100M70 104Q86 92 105 99M127 111Q139 121 139 135M52 152Q59 178 71 182M61 188Q68 200 78 202M151 164Q158 175 170 175M137 203Q153 188 163 190M118 222L127 220','#852642',1.12);
        stroke('M44 114L55 106M68 110Q82 99 91 101M99 102L104 103M65 184L74 190M94 205Q105 210 120 204M148 178L157 181','#ffa575',2.14);
        spots([[43,130,4,1,.61],[74,117,2.5,1.2,-.2],[108,109,3,1.22,.51],[121,121,4,1.44,.95],[127,129,2,1,.37],[63,143,3.5,1.3,.2],[131,164,3.2,1.2,-.5],[140,172,1.75,1.37],[148,189,3,1.4,-.38],[78,194,3,1.3,.42],[87,199,1.82,1.2],[115,195,4,1.3,-.16]],'#ffae75','#962d3a',.84);
        scratch(68,216,9,3,1.5,-4,-7,'#782239');scratch(155,199,6,2,-2,5,-8,'#802043');
        for(let i=0;i<46;i++)ellipse(range(70,136),range(108,208),range(.34,.94),.55,'#ffd186a0');
      });
  });
  layer('armL',52,163,[36,150,111,198],()=>{
    c.translate(-2,17);
    wash('M49 141 C30 169 61 189 103 151 Q114 141 102 139 Q97 138 87 145 C70 156 58 161 58 144',grad(89,140,58,173,'#f98968','#df4d54','#b52e46'),vine,1.72,()=>{
      stroke('M51 163Q66 178 94 152 M98 144 L103 140 M100 147L106 143',vine,.93);
      stroke('M58 162 Q69 167 80 159','#ff9d80',1.6);
      scratch(46,159,5,1.7,2,4,3,vine,.71);
    });
  },.43);
  face(91,131,39,'rest','kiss','#4a1c22',-.065);
}
// Leek skates on one root. Flat folded blades trail like ribbons.
function leek(){
  character('Leek',1.1,4,94,249,.995);
  const edge='#1a4937';
  layer('leafL',86,137,[14,12,125,152],()=>{
    wash('M76 146C88 67 39 99 20 64Q16 56 21 49L43 51Q61 70 78 73Q29 31 63 17L82 23Q73 51 107 65L105 141Z',
      grad(60,25,77,136,'#1b7255','#489e5a','#9fc649'),edge,1.82,()=>{
        paint('M15 42Q31 71 56 73L78 73Q38 57 29 34ZM52 18Q57 47 75 61Q59 39 83 20Z','#174f42',null);
        stroke('M78 73Q99 85 89 136M23 60Q29 69 54 76Q85 86 82 115M65 20Q62 47 88 66L98 90',edge,1.18);
        stroke('M28 71Q39 79 58 81M57 29Q57 49 78 65','#97d170',1.96);
      });
  },.81);
  layer('leafR',106,132,[70,3,190,150],()=>{
    // The dark reverse of the fold shows below the lighter top.
    wash('M124 37Q172 21 183 51Q181 61 162 70Q161 51 134 61L114 73Z',
      grad(143,28,160,67,'#165641','#278667'),edge,1.7,()=>{
        stroke('M147 38Q165 37 175 61M154 50L168 63','#82bc62',1.25);
      });
    wash('M84 144C90 104 86 97 78 66Q65 10 111 6Q140 3 154 24L132 43Q132 29 111 32Q95 36 106 80L110 134Z',
      grad(74,23,110,130,'#3b9963','#278269','#6eb44e'),edge,1.9,()=>{
        paint('M103 39Q118 4 145 23L136 46Q117 28 106 69Z','#1c5b48',null);
        stroke('M90 87Q66 11 117 14M95 71Q84 17 130 14M102 49Q108 24 135 29',edge,1.15);
        stroke('M84 57Q78 14 115 11M123 12L131 15','#aedd7c',2.14);
      });
    wash('M86 139C83 78 120 22 153 24Q176 24 184 51Q136 37 109 135Z',
      grad(156,28,98,138,'#72b841','#409d50','#93c948'),edge,1.88,()=>{
        stroke('M90 131Q108 34 161 32M109 118Q138 37 172 47M110 83Q127 48 144 44',edge,1.1);
        stroke('M103 89Q117 45 147 34M151 33L160 32M116 116Q125 75 148 54','#c2e56a',1.98);
        scratch(174,44,5,-3,-1,7,5,edge,.83);
      });
  });
  layer('crest',116,125,[90,60,189,145],()=>{
    wash('M98 120Q134 48 182 67L177 85Q148 74 111 125Z',
      grad(167,65,119,126,'#228362','#63b053','#b6d850'),edge,1.7,()=>{
        stroke('M111 122Q133 69 179 71M140 92L156 82',edge,1.1);
        stroke('M119 113Q141 74 168 76','#c0ee72',1.9);
      });
  },1.28);
  layer('legL',70,221,[26,204,83,241],()=>{
    wash('M77 220 Q54 240 32 215 Q26 207 34 206 Q40 205 45 212 Q54 217 67 211Z',grad(31,206,54,228,'#fffae3','#f0eca8'),edge,1.6,()=>{
      stroke('M30 209L35 210 M33 206L38 209 M48 223L53 224',edge,.83);
    });
  },.55);
  layer('legR',87,223,[70,214,105,253],()=>{
    wash('M99 219 Q98 236 86 249 Q79 254 77 247 Q83 238 81 218Z','#f5efbb',edge,1.65,()=>{
      stroke('M79 249L81 245 M82 251L84 246',edge,.86);
    });
  },.68);
  layer('glideL',77,179,[11,147,90,196],()=>{
    wash('M84 171 Q47 184 26 156 Q18 145 14 153 Q10 163 30 178 Q54 196 83 188Z',grad(18,152,68,188,'#fffbd0','#edf2a8','#d8dc82'),edge,1.65,()=>{
      stroke('M16 152 L20 157 M20 151L23 155 M26 170Q40 183 63 184',edge,1);
      stroke('M25 161 Q42 180 68 179','#fffee2',2);
    });
  });
  layer('glideR',107,178,[94,149,177,197],()=>{
    wash('M103 172 Q138 185 160 158 Q169 147 174 155 Q177 165 158 180 Q138 198 100 186Z',grad(166,154,110,188,'#fffcda','#eef0a3','#d8dd84'),edge,1.65,()=>{
      stroke('M173 154L169 159 M169 153L166 157 M157 175Q145 185 128 185',edge,.93);
      stroke('M145 175 Q133 181 124 180','#ffffe3',2);
    });
  });
  fixed([40,97,134,245],()=>{
    for(let i=0;i<12;i++){
      const x=51+3.65*i;
      stroke('M'+x+' 224q-1 10 '+(-4+4*sin(i))+' '+(12+3*cos(i*1.65)),'#845936',1.07);
    }
    wash('M72 111Q81 98 96 106Q105 110 124 101C121 145 108 164 112 200Q116 226 94 230Q66 234 48 220C40 206 62 184 68 158Q75 133 72 111Z',
      grad(99,102,77,225,'#83c950','#deee91','#fff9d6','#fffcdf'),edge,1.9,()=>{
        paint('M119 106Q95 175 100 202Q105 228 62 226L117 238L132 105Z','#9fbf7855',null);
        stroke('M72 123Q102 132 125 105M108 136Q118 121 118 114M78 118L78 134M59 197L56 211M67 215L73 199M94 202L92 218M103 176L102 190M49 217Q66 226 84 225','#65844b',1.06);
        stroke('M78 114Q98 122 117 109M79 127L80 136M72 185L65 200M101 199L100 214','#ffffe2',2.65);
        scratch(74,222,8,3,-.42,2,-10,'#698857',.82);
      });
  });
  face(93,150,26,'round','laugh',edge,-.07,'lift');
}
// 06 • Eggplant
function eggplant(){
  character('Eggplant',.92,5,100,245,.99);
  const edge='#392745';
  foot(85,210,-1,.66,'#73569c',edge,1.19);
  foot(120,210,1,-.54,'#79569a',edge,1.16);
  fixed([27,56,170,230],()=>{
    wash('M93 65 C126 50 152 73 148 111 Q150 127 160 150 C189 219 65 258 35 188 Q23 153 63 123 C82 107 66 81 93 65Z',grad(76,84,144,214,'#ad83cc','#8e62b1','#75459d','#53347d'),edge,2,()=>{
      paint('M47 151 Q35 199 97 207 Q156 202 154 147 L171 213 L74 239 L33 190Z','#45205e50',null);
      paint('M77 77 Q88 92 103 84 Q96 99 113 110 Q125 90 139 94 L155 102 L143 59 L97 44Z','#43204e60',null);
      stroke('M64 145Q53 154 53 168 M54 175L56 180 M91 89Q85 96 85 104','#e8bceb',4.3);
      stroke('M65 140L77 126 M62 151L59 157 M150 153 Q169 193 125 211 M68 207Q86 217 105 213','#442359',1);
      scratch(46,184,9,2,3,6,7,'#37214a');
      scratch(132,211,8,3,-3,2,-8,'#352044');
      spots([[65,164,1,1],[67,154,1.3,2],[128,189,1.6,.9],[138,171,1,1.7]],'#c98ed6',null);
    });
  });
  layer('leafR',111,78,[56,17,163,107],()=>{
    wash('M112 60 Q107 33 133 20 L146 31 Q120 36 125 59 Q150 61 157 92 Q139 80 130 82 Q124 97 105 104 Q110 85 101 79 Q88 89 65 84 Q68 59 112 60Z',grad(86,42,122,93,'#a4c83d','#69a239','#407434'),herb,1.8,()=>{
      stroke('M117 57 Q113 34 138 25 M107 65Q85 68 74 80 M112 70Q119 80 111 96 M125 66Q138 67 148 80 M130 22L140 33',herb,1.15);
      stroke('M116 38L115 47 M85 71L98 66','#d5e06c',2.2);
      scratch(120,93,5,1.5,-2,-1,-8,herb);
    });
  });
  face(105,145,44,'lash','dimple',edge,.095);
}
// Onion puts on two little rings as spectacles after the growing lesson.
function onion(){
  character('Onion',.91,6,100,245,1.04);
  const edge='#68351d',green='#59672c';
  layer('leafL',88,108,[28,7,130,124],()=>{
    wash('M76 114C83 65 51 78 34 51Q25 36 39 42C51 47 74 45 87 64Q76 36 82 14Q89 5 93 20C95 42 121 72 101 104Z',
      grad(76,20,93,94,'#63a041','#a3c547','#b6b443'),herb,1.76,()=>{
        stroke('M37 45Q48 54 66 59Q92 67 86 95M88 25Q88 38 96 60M87 64L96 88',herb,1.08);
        stroke('M47 48Q74 54 81 65M88 33Q108 65 99 89','#deef70',1.95);
      });
  });
  layer('leafR',95,103,[66,16,163,117],()=>{
    wash('M79 111C92 74 105 19 139 24Q158 26 157 45C155 67 121 63 127 44Q130 38 137 42C132 50 148 49 145 41C131 24 114 66 110 101L100 111Z',
      grad(126,27,107,110,'#fff09e','#fbbe4b','#b65e28'),edge,1.64,()=>{
        stroke('M90 104Q113 29 135 31Q160 32 148 52Q132 62 130 49M103 93L109 74','#ab6528',1.1);
        stroke('M103 74Q125 18 147 30','#fff3b4',1.94);
      });
  },1.15);
  foot(76,212,-1,.26,'#a1aa27',green,1.1,.72);
  foot(122,211,1,.12,'#9fad27',green,1.16,.65);
  fixed([16,72,182,232],()=>{
    wash('M83 79L108 84Q103 100 127 107C160 114 183 138 178 173Q170 219 119 223L102 226Q94 227 83 222C32 218 13 182 24 149Q34 119 66 108Q89 99 83 79Z',
      grad(86,91,86,225,'#ed932e','#ffd06a','#eda441','#bd5f26'),edge,1.95,()=>{
        paint('M33 114C40 151 93 124 102 95Q87 128 95 151Q59 121 33 161Q30 216 126 211Q174 198 164 125L190 156L168 228L38 242Z','#ba54233d',null);
        stroke('M97 87Q86 112 58 122Q23 135 28 174M96 96C57 133 26 140 56 204M96 102Q74 127 70 139M64 170Q63 196 87 222M106 111Q130 129 134 148M135 178Q134 210 116 223M111 105C159 135 173 170 141 209M120 112Q172 131 170 169M94 187L98 216M110 196L108 215','#995322',1.12);
        stroke('M38 149Q44 132 60 125M48 168L50 180M69 190L76 203M115 115Q132 125 138 135M154 165Q159 184 138 202M105 183L106 198','#ffe596',2.65);
        scratch(30,183,7,2,3,-1,-12,'#7e421e');
        scratch(84,220,9,3,.34,-2,-10,'#853c21');
        spots([[147,139,2,4,-.54],[56,133,1.9,3.1,.48],[86,195,1.45,3,-.28],[130,196,1.54,3.6,.49]],'#ffe290','#b77227');
      });
    wash('M78 81L70 70L83 75L91 68L101 81L113 74L107 95Q90 102 82 94Z','#ffd070',edge,1.52,()=>{
      stroke('M75 73L87 92M91 74L95 90M107 83L101 93','#ae592c',1.15);
    });
    wash('M79 90Q94 87 111 95L109 102Q93 97 81 99Z','#cb762f',edge,1.53);
    stroke('M84 94L103 97','#ffe18e',1.78);
  });
  layer('shade',47,164,[23,111,112,182],()=>{
    wash('M46 178 C8 161 31 113 99 114 Q112 114 107 122 Q106 125 88 126 C37 135 35 153 50 165',grad(75,114,44,173,'#c6ce45','#aab732','#77851e'),green,1.79,()=>{
      stroke('M35 159 C29 139 54 126 83 122 M95 118L107 118 M94 121L106 121 M41 173L36 167',green,.97);
      stroke('M43 135Q61 120 87 118','#e7dc63',2.18);
    });
  });
  layer('armR',156,169,[128,151,188,209],()=>{
    wash('M157 159 C197 160 190 207 139 206 Q126 205 132 198 Q135 195 149 194 C172 188 175 175 157 172',grad(157,160,153,205,'#c4c942','#91a029'),green,1.78,()=>{
      stroke('M160 163Q189 168 170 190 M135 200L141 199 M134 203L144 202 M158 199L164 196',green,1);
      stroke('M163 165 Q176 169 175 180','#e0d655',2);
    });
  },.25);
  face(101,157,47,'round','little','#52281b',-.05,'curious');
  actor.layers.at(-1).glasses=true;
}
// 08 • Three peas in a pod
function peas(){
  character('Pea Pod',1.18,7,98,245,1.02);
  const edge='#214f2b';
  foot(74,219,-1,-.19,'#539838',edge,1);
  foot(105,212,1,-.37,'#589c36',edge,1.2);
  layer('leafL',77,88,[32,9,137,103],()=>{
    const d='M71 84 C33 48 84 8 105 29 C123 48 96 60 89 47 Q85 40 94 39';
    stroke(d,edge,5.7); stroke(d,'#8fba3e',3.1);
    leaf(60,56,46,24,-.35,2,.4);
  },.93);
  layer('armR',137,156,[124,113,179,167],()=>{
    wash('M127 150 Q150 147 162 122 Q172 108 176 120 Q183 134 165 151 Q149 168 130 165','#67ad40',edge,1.7,()=>{
      stroke('M170 116L168 122 M174 118L171 124 M164 146L158 152',edge,1);
    });
  });
  layer('armL',70,177,[24,141,85,197],()=>{
    wash('M70 175 Q45 175 38 149 Q32 135 26 148 Q20 168 43 184 Q59 196 88 191','#85bd40',edge,1.74,()=>{
      stroke('M30 143L31 151 M26 149L27 153 M37 172Q44 182 55 183',edge,1);
    });
  });
  fixed([35,58,153,232],()=>{
    wash('M57 61 Q139 66 148 136 C165 211 77 218 39 230 Q71 191 67 146 Q71 101 57 61Z',grad(62,74,140,191,'#9bc03c','#427d35','#28643b'),edge,1.9,()=>{
      stroke('M67 68 Q148 83 145 156 M98 87Q126 102 134 136 M83 214L106 202',edge,1.2);
      scratch(143,133,5,0,6,-5,-7,edge);
    });
  });
  for(let i=0;i<3;i++) {
    const X=[86,104,87][i],Y=[102,144,186][i];
    layer('pea'+i,X,Y+18,[X-28,Y-28,X+28,Y+29],()=>{
      const p=new Path2D(); p.ellipse(X,Y,25,25.5,0,0,TAU);
      wash(p,grad(X-10,Y-20,X+9,Y+24,'#d6e662','#b4d749','#82b03a'),edge,1.68,()=>{
        stroke('M'+(X-16)+' '+(Y-11)+'q4 -8 12 -8','#eff888',2.8);
        scratch(X+7,Y+22,5,3,-2,1,-4,'#56852f');
      });
    });
    actor.layers.at(-1).pea={span:18,eye:['small','happy','small'][i],mouth:['cat','laugh','oh'][i],
      x:X-3,y:Y-4,tone:edge,tilt:i===0?-.08:.05};
  }
  fixed([34,64,155,235],()=>{
    wash('M37 232 Q48 217 69 211 C134 195 156 129 113 83 Q137 97 149 129 Q168 193 106 219 Q84 229 37 232Z',grad(75,142,128,212,'#b9da50','#86bd3a','#5a9934'),edge,1.7,()=>{
      stroke('M48 227 C100 213 156 188 146 127 M100 218L114 209 M115 212Q136 198 143 184',edge,1.06);
      stroke('M63 217 Q108 204 118 185','#deed71',2);
      scratch(103,220,9,3,-1.7,2,-6,edge);
    });
  });
  layer('podTop',73,68,[32,47,123,94],()=>{
    wash('M61 66 Q37 62 39 89 Q58 82 66 77 Q73 65 87 72 Q100 79 114 69 Q95 66 87 59 Q66 51 61 66Z','#7cac33',edge,1.65,()=>{
      stroke('M42 84L57 69 M61 66Q81 58 99 69',edge,1.1);
    });
    flower(66,65,.73,-.22,'#fff6ee','#fe9cba','#914656');
    flower(53,75,.43,.2,'#ffebff','#ffc3d6','#914656');
  });
}
// Round Radish skips under a big green rosette. Lobed leaves are
// pleated along their midribs so they read even at storybook size.
function roundRadish(){
  character('Round Radish',1.09,8,100,247,1.02);
  const edge='#672e35';
  function ruffle(kind,x,y,a,s,w,fill){
    layer(kind,x,y,[-3,4,199,134],()=>{
      at(x,y,a,w,s,()=>{
        wash('M-4 1L-6 -18Q-26 -11 -21 -30Q-37 -33 -26 -46Q-39 -60 -23 -68Q-27 -86 -12 -81Q0 -105 13 -85C28 -89 35 -73 26 -63Q42 -52 29 -40Q32 -28 19 -28Q19 -17 6 -16L4 1Z',
          grad(-10,-88,14,-12,...fill),herb,1.8,()=>{
            paint('M0 -4Q14 -59 -5 -100L-41 -79L-27 -4Z','#28683030',null);
            stroke('M-2 -20Q-3 -33 -20 -37M2 -31Q9 -42 23 -43M2 -44Q-7 -56 -25 -57M2 -51Q6 -66 19 -69M0 -60L-14 -75',herb,1.09);
            stroke('M1 -4Q6 -45 -1 -82','#325524',4.5);
            stroke('M1 -3Q6 -43 -1 -82','#e7eb79',2.74);
            stroke('M-2 -37Q-7 -49 -19 -51M9 -31L16 -37M9 -58L19 -63','#dce882',1.47);
            scratch(-21,-64,5,2,2,0,-7,herb,.72);
          });
      });
    },s);
  }
  ruffle('leafL',100,120,-.52,1.02,.9,['#adc946','#82af34','#567e36']);
  ruffle('leafR',103,119,.62,1.04,.94,['#bcdb52','#79ae37','#468538']);
  ruffle('crest',98,120,.09,1.18,1.06,['#9fd442','#61a640','#347235']);
  ruffle('leafL',98,120,-1.22,.87,.67,['#c6dc54','#99bb3f','#629134']);
  ruffle('leafR',102,120,1.25,.79,.64,['#a7cc47','#6ca52d','#487839']);
  foot(73,215,-1,.79,'#ce4e77',edge,1.24,.6);
  foot(126,217,1,.23,'#cd5077',edge,1.05,.82);
  layer('armL',43,182,[0,164,56,221],()=>{
    wash('M52 172 Q36 196 17 201 Q1 205 5 214 Q8 221 27 215 Q46 210 55 188Z',grad(45,183,9,216,'#fff1d5','#f1d8c2','#f58099'),edge,1.7,()=>{
      stroke('M16 201L21 211 M22 201L27 207 M5 211L11 210 M6 215L12 214','#b23655',1.04);
    });
  },.62);
  layer('wave',158,172,[145,118,198,190],()=>{
    wash('M148 166 Q179 159 180 131 C180 117 194 119 195 129 Q199 174 157 186Z',grad(179,177,187,121,'#fff4dc','#f8e8ce','#ec6e92'),edge,1.77,()=>{
      stroke('M179 139L191 142 M181 145L194 147 M185 123L185 130 M190 123L190 129','#b23655',1.02);
    });
  },.61);
  fixed([35,98,168,234],()=>{
    wash('M92 105Q101 99 112 106Q116 110 127 113 C182 135 176 211 115 226Q102 229 98 233Q94 228 80 225C30 213 19 138 75 113Q84 110 92 105Z',
      grad(96,104,101,228,'#e97596','#fff0d8','#fffbdf','#eedab0'),edge,1.91,()=>{
        paint('M30 174Q61 243 165 184L150 237H35Z','#d88b8036',null);
        wash('M30 150Q47 127 66 135Q81 140 93 131Q108 123 122 131C139 144 151 128 176 153L146 96H67Z',
          grad(100,105,101,137,'#bd2756','#ed5b87','#ff9c9e'),'#a53852',1.28,()=>{
            stroke('M63 122Q89 112 113 115M95 108L107 109M111 118Q132 117 144 131M51 132L62 128','#a62952',1.18);
            stroke('M74 123L89 118M95 118L98 118M121 123L130 127','#ffd3bb',2.25);
          });
        stroke('M48 149L56 145M149 152L161 157M37 180L47 183M54 201Q71 212 92 210M115 217Q132 214 143 204M134 192L161 188M90 221L112 222','#b05d52',1.02);
        spots([[75,140,4,1.6,-.2],[57,143,2.55,1.5,.1],[129,139,3,1.3,.37],[139,144,1.65,1.2],[60,188,5.5,1.1,.22],[132,200,8.1,1.22,-.32]],'#ffa29b','#c46568');
        scratch(55,209,8,3,2,3,4,'#9c5f49',.77);
      });
  });
  face(100,164,46,'happy','tooth','#522823',.08);
}
// 10 • Tomato
function tomato(){
  character('Tomato',1.23,9,100,240,.95);
  const edge='#6e271f';
  foot(74,204,-1,.29,'#ef4e2b',edge,1.14);
  foot(126,204,1,-.25,'#e94928',edge,1.14);
  for(let s of [-1,1]){
    layer(s<0?'armL':'armR',100+s*57,151,[1,99,199,160],()=>{
      at(100+s*57,151,0,s,1,()=>{
        wash('M-2 -8 Q17 -13 22 -40 C25 -54 38 -51 38 -39 Q38 -1 0 6',grad(27,-45,16,3,'#fd703a','#e33722'),edge,1.82,()=>{
          stroke('M31 -49L30 -42 M36 -47L34 -40 M30 -20L24 -10 M12 -4L7 -2',edge,1);
        });
      });
    },1.22);
  }
  fixed([22,71,177,223],()=>{
    wash('M99 85 C58 66 20 108 30 162 Q37 218 92 216 C136 228 175 198 172 147 C170 95 133 63 99 85Z',grad(73,100,107,214,'#ff7344','#ff5032','#e43724','#be2b23'),edge,1.95,()=>{
      paint('M27 129 C30 222 164 220 170 126 L182 220 L42 230Z','#ad1e284d',null);
      paint('M74 98 L65 120 L100 110 L132 125 L121 103 L153 110 L127 88Z','#b11d2754',null);
      stroke('M46 138 Q49 117 63 112 M45 148L45 152','#ffb67d',4);
      stroke('M52 174 Q59 204 89 208 M94 214L101 216 M144 111Q154 116 157 128 M162 154Q163 172 152 185 M44 114Q48 107 55 104','#9c2b20',1.02);
      scratch(43,182,7,2,3,6,6,'#83291d'); scratch(141,201,6,3,-3,3,-7,'#8f221a');
      for(let i=0;i<45;i++) ellipse(range(38,163),range(100,210),.9,.7,'#ffb55e90');
    });
  });
  layer('leafR',99,96,[47,38,156,128],()=>{
    wash('M95 89 Q93 68 73 56 L82 47 Q104 67 104 88 Q121 64 144 73 L118 90 Q138 88 152 108 Q126 100 112 103 Q118 111 120 123 Q103 118 94 103 Q83 116 57 116 Q62 103 80 94 Q64 95 49 87 Q67 70 95 89Z',grad(81,58,114,118,'#9fbf31','#68a633','#327333'),herb,1.8,()=>{
      stroke('M81 55Q100 74 99 93 M92 94 Q79 101 68 110 M100 96L115 117 M110 95Q130 93 142 102 M93 90L66 86 M109 89L132 77',herb,1.24);
      stroke('M67 84L81 84 M100 77L102 88 M87 96L76 102','#cfe364',1.5);
      scratch(110,116,4,2,1,-4,-8,herb);
    });
    flower(124,86,.77,.1,'#fff488','#faba27','#805122');
  },1.45);
  face(100,151,49,'happy','laugh','#52251d',-.035);
}
// Fennel's threadlike fronds and little yellow umbels move separately.
function fennel(){
  character('Fennel',1,10,100,246,1);
  const edge='#264e31';
  function spray(x,y,a,size){
    at(x,y,a,size,size,()=>{
      for(const side of [-1,1])for(let j=0;j<4;j++){
        at(1,-10-10*j,side*(.98-.11*j),side*(1-.065*j),1-.065*j,()=>{
          const d='M0 0Q-4 -17 8 -37M0 -19Q-7 -26 -3 -35M-1 -12Q-9 -16 -10 -26M-1 -9Q1 -17 14 -21M2 -24L13 -32';
          stroke(d,edge,3.29);stroke(d,j%2?'#8cc13f':'#a1ce49',1.65);
        });
      }
      stroke('M0 0Q6 -41 -3 -74',edge,5.22);
      stroke('M0 0Q6 -41 -3 -74','#9ccc49',2.96);
      stroke('M0 -4L2 -25','#ffef77',1.1);
    });
  }
  layer('leafL',85,128,[0,0,136,143],()=>{
    spray(66,95,-.81,.93);
    spray(82,80,-.02,1.02);
    wash('M59 132Q71 101 49 75Q51 69 59 71L77 99L70 56Q77 51 86 54Q86 92 99 123Z',
      grad(50,65,85,125,'#9dc541','#cbdc64','#98c450'),edge,1.8,()=>{
        stroke('M76 55L86 115M56 76L69 98M68 126L69 104','#52712c',1.06);
        stroke('M80 59L85 97M74 119L76 108','#f2f18a',1.96);
      });
  });
  layer('leafR',113,124,[93,6,201,144],()=>{
    spray(134,80,.69,1.04);
    spray(141,100,1.21,.69);
    wash('M101 123Q117 72 142 57L153 66Q125 99 129 128Z',
      grad(146,58,107,129,'#96c145','#b7d34d','#dae882'),edge,1.75,()=>{
        stroke('M144 61Q119 89 115 123','#648837',1.12);
        stroke('M144 66Q128 83 124 98','#eef687',2.21);
      });
  },1.15);
  layer('crest',99,121,[76,5,159,127],()=>{
    const stem='M99 119Q97 70 120 40';
    stroke(stem,edge,8);stroke(stem,'#adc94e',5);
    for(let j=-2;j<=2;j++)at(118,45,j*.57+.26,1,1,()=>{
      stroke('M0 1Q3 -9 0 -23',edge,2.6);
      stroke('M0 1Q3 -9 0 -23','#b7cf51',1.34);
      for(const k of [-1,1,0]){
        ellipse(5*k,k?-24:-28,3.95,4.06,k>0?'#ffb829':'#ffdb44','#8f5620',1.1);
        ellipse(5*k-1,k?-25:-29,1.45,1.2,'#fff090');
      }
    });
  },.77);
  foot(79,214,-1,-.33,'#cbe390',edge,1);
  foot(124,216,1,.37,'#ddeca4',edge,1.055);
  fixed([23,95,177,230],()=>{
    wash('M61 108Q73 102 87 110Q107 101 130 108Q132 123 157 145C190 175 166 221 114 226L89 225C28 229 6 171 46 139Q59 126 61 108Z',
      grad(91,109,101,225,'#c1dc72','#f2f2ba','#f5f6cd','#a7c879'),edge,1.91,()=>{
        paint('M68 99C96 150 9 151 62 223L75 236L24 211L20 146ZM145 125C187 209 94 229 38 196L84 236L168 231L179 146Z','#73b45266',null);
        stroke('M63 118C68 135 6 183 58 209M70 110Q76 126 53 159Q34 198 75 222M77 111Q85 123 76 137M61 182Q59 218 94 225M131 114C133 141 199 181 135 220M124 109C120 134 178 196 117 224M115 111Q116 126 124 136M135 187Q134 207 116 218','#638857',1.12);
        stroke('M42 153Q32 164 35 178M57 146Q43 171 47 183M136 131L145 147M137 202L125 213','#fdfddc',2.4);
        scratch(138,217,7,3,-2,4,-10,'#547844',.89);
      });
    // The center scale curves out toward the viewer.
    wash('M88 103Q99 99 110 103C108 137 130 138 134 178C138 205 117 225 98 225C72 222 56 193 71 154Q90 122 88 103Z',
      grad(100,103,95,226,'#b9d673','#f2f8c7','#fffedc','#c3dc8c'),'#678557',1.38,()=>{
        stroke('M93 103L89 124M103 106Q103 118 108 126M78 183Q79 206 93 219M118 187Q119 202 105 219M95 199L99 217','#86a963',1.14);
        stroke('M100 107L98 127M112 191Q111 205 102 215','#ffffed',2.5);
      });
    stroke('M88 106Q99 103 110 105',edge,1.1);
  });
  layer('claspL',45,171,[31,159,111,205],()=>{
    wash('M39 162 C12 208 85 210 104 183 Q110 176 102 173 Q97 171 87 179 Q46 191 50 163',grad(63,164,64,200,'#d5d959','#baca4c','#92ae45'),edge,1.65,()=>{
      stroke('M37 174Q33 199 76 194 M88 188L96 184 M95 178L104 175 M97 181L106 178',edge,.92);
      stroke('M40 171 Q35 192 72 190','#eef489',2);
    });
  });
  layer('claspR',154,171,[91,156,169,204],()=>{
    wash('M159 160 C185 201 111 211 96 184 Q93 177 100 175 Q105 174 113 180 Q155 190 148 163',grad(122,160,126,199,'#dadd5c','#c0cf4c','#95ad44'),edge,1.72,()=>{
      stroke('M157 170Q163 196 126 193 M97 179L104 182 M97 183L102 185 M114 189L122 191',edge,.89);
      stroke('M152 168 Q155 189 119 188','#f1ef88',2);
    });
  });
  face(100,149,41,'lash','cat',edge,-.09);

}
// 12 • Corn
function corn(){
  character('Corn',1.19,11,99,245,1);
  const edge='#6a421c';
  foot(80,214,-1,.24,'#609837',herb,1.02);
  foot(114,210,1,-.65,'#609837',herb,1.04);
  layer('leafL',100,72,[55,5,138,92],()=>{
    wash('M90 69 Q85 42 61 27 Q58 21 65 22 Q81 28 93 46 Q78 14 90 10 Q95 9 98 27 L102 41 Q103 20 121 15 Q134 13 120 26 Q109 42 112 75Z',grad(82,13,109,60,'#d4a638','#f3c83c','#cf811b'),edge,1.55,()=>{
      stroke('M89 17L98 53 M119 20Q106 35 106 47 M76 33L94 56',edge,.88);
    });
  },1.38);
  fixed([48,45,153,225],()=>{
    wash('M100 48 C133 46 147 88 149 149 Q156 217 106 222 Q50 223 51 156 C53 91 67 50 100 48Z',grad(87,53,119,201,'#ffe05a','#ffc733','#ec8a1c'),edge,1.8,()=>{
      for(let j=0;j<11;j++) for(let i=-4;i<=4;i++){
        const w=12+Math.min(j,6)*.96,h=11+Math.min(j,6)*.92;
        let x=98+i*w+range(-1,1),y=52+j*15.25+i*i*1.64+range(-1,1);
        if(j>=3&&j<=6&&Math.abs(i)<=1) continue;
        at(x,y,i*.04,w/16,h/14,()=>{
          wash('M-7 -3Q-6 -7 -2 -7Q8 -8 8 -2 L8 3Q7 8 1 7Q-8 8 -8 3Z',grad(-2,-6,1,8,'#ffe77b','#ffcc34','#f1a329'),'#af641c',1,()=>{
            stroke('M-5 0Q-6 -4 -1 -4','#fff092',1.6);
          });
        });
      }
      paint('M49 79 Q43 162 96 223 L52 214Z M146 85Q146 134 121 155L164 144Z','#b9571b42',null);
    });
  });
  layer('wave',134,162,[123,103,187,184],()=>{
    wash('M130 154 Q159 147 170 114 Q174 100 182 112 Q194 141 137 181Z',grad(178,112,150,176,'#9bc33e','#469043'),herb,1.8,()=>{
      stroke('M178 114Q173 144 144 158 M174 108L175 117 M164 149L156 157',herb,1.04);
    });
  });
  face(99,118,33,'small','tooth','#513018',-.03);
}
// Draw the elbows and fingers along with the reach so the hands can
// cover either eye while the shoulders stay attached to the bulb.
function peekHands(left,right,hide=0,spread=0){
  function hand(x,y,sign,reach){
    const u=mix(sign>0?27:22,sign>0?33:30,reach), v=-6-18*reach;
    at(x,y,sign*spread*1.61,sign,1,()=>{
      const p=new Path2D();
      p.moveTo(-2,0);
      p.bezierCurveTo(-9,29-5*reach,u+7,30-11*reach,u+8,v+3);
      p.bezierCurveTo(u+10,v-10,u-6,v-13,u-8,v);
      p.bezierCurveTo(u-10,v+12,11,11,8,2);
      wash(p,grad(u,v-6,8,25,'#ff7767','#f7434c','#c61c43'),ruby,1.7,()=>{
        at(u,v,0,1,1,()=>{
          stroke('M-3 -6L-3 -1 M2 -7L2 -2',ruby,.95);
          stroke('M-6 2Q-7 8 -10 10','#ffab8c',1.66);
        });
        stroke('M3 12q6 7 15 2 M5 15l4 3',ruby,.88);
      });
    });
  }
  hand(62,181,1,left);
  c.save();c.globalAlpha*=1-hide;hand(164,176,-1,right);c.restore();
}
// Corn folds the two husk leaves across its face in succession.
// Interpolate the control points to keep the long veins inside the folds.
function husk(left,right,open=0){
  function fold(t,open,closed){
    let i=0;
    return open.replace(/-?\d+/g,n=>mix(+n,closed[i++],t));
  }
  const r=(d,points)=>fold(right,d,points),l=(d,points)=>fold(left,d,points);
  c.save();c.translate(103,218);c.rotate(open*.61);c.translate(-103,-218);
  const back=r('M83 222 C99 177 126 151 155 117 C139 151 164 167 147 197 Q133 226 101 226Z',
    [83,222,112,180,53,139,49,83,91,124,175,117,147,197,133,226,101,226]);
  wash(back,grad(85,96,128,217,'#b9d849','#6ead37','#307842'),herb,1.72,()=>{
    stroke(r('M97 217 Q134 186 145 141 M117 218Q144 183 146 161 M136 150L121 177',
      [97,217,138,172,66,105,117,218,156,162,93,133,72,126,88,163]),herb,1.03);
    stroke(r('M107 203Q134 168 141 146',[108,203,128,166,71,114]),'#bfdc60',1.9);
  });
  c.restore();
  c.save();c.translate(97,218);c.rotate(-open*.54);c.translate(-97,-218);
  const front=l('M112 224 Q83 220 65 210 C24 191 43 153 17 124 C53 147 103 164 112 224Z',
    [112,224,83,220,65,210,2,158,101,122,153,82,152,149,96,164,112,224]);
  wash(front,grad(58,110,91,225,'#c9e260','#92c740','#4c943c'),herb,1.84,()=>{
    stroke(l('M25 132 Q54 153 69 183 Q80 206 107 219 M40 141 Q90 172 100 205 M51 183 Q54 197 76 208',
      [149,89,96,134,84,165,74,191,107,219,138,115,92,160,100,205,59,166,49,191,76,208]),herb,1.09);
    stroke(l('M44 153Q54 161 71 190 M80 170Q97 184 104 209',
      [127,114,84,152,84,190,118,151,101,177,104,209]),'#d2ea66',1.85);
    stroke('M60 206l-3 -7 M64 208l-3 -6 M68 209l-2 -5',herb,.87);
  });
  c.restore();
}
// The two onion rings wobble down a little when Onion sneezes.
function spectacles(span,bounce){
  const rim='#502a26';
  at(0,1+4*bounce,-.094*bounce,1,1,()=>{
    stroke('M-8 0Q0 -6 8 0',rim,2.24);
    for(const s of [-1,1])at(s*span*.5,0,0,s,1,()=>{
      stroke('M16 -2L32 -7',rim,2.28);
      ellipse(0,0,16.4,15.46,'#fff9d93b',rim,2.38);
      stroke('M-11 5Q-7 14 5 12','#fff5ab',1.12);
      stroke('M6 -11L11 -6M9 -11L12 -8','#fffde7',1.9);
    });
  });
}
function eyeBean(x,y,s,unit,tone,blink,dx,dy,style){
  const width=style==='startled'?1.17:style==='small'?.86:1;
  at(x+dx,y+dy,s*.095-.04,unit*width,unit*Math.max(.09,1-blink),()=>{
    if(style==='lash')at(0,0,0,s,1,()=>{
      stroke('M2 -3Q5 -4 5 -7 M4 -1 Q7 -2 8 -4',tone,1.56);
    });
    paint('M-4.5 .7C-4.6 -3.6 -2.2 -6.9 .4 -6.4C4.1 -6.1 5 -2.5 4.6 .8C4 7.5 -4 7.3 -4.5 .7Z','#301d1d',tone,.84);
    ellipse(.12,3.18,2.68,1.2,'#8b492d');
    ellipse(-1.37,-2.43,1.46,1.59,'#fffde8');
    ellipse(1.35,1.78,.78,.75,'#fff2b9');
  });
}
function drawFace(f,x,y,blink,pose,dx,dy,k=1){
  const {span,tone,tilt}=f,eye=pose.eye||f.eye;
  let m=pose.mouth||f.mouth;
  let gape=pose.gape||0;
  if(speaking&&!pose.nibble&&(!f.pea||f===talker)){
    const syllable=.5+.31*sin(time*25)+.19*sin(time*16);
    if(syllable>.62)m='laugh';
    else if(syllable>.18){m='oh';gape=syllable*.9}
    else m='smile';
  }
  const unit=span<20?.64:span<27?.83:span<35?.93:1;
  const brows=pose.brows||f.brows;
  const glasses=f.glasses && activeTopic!==0;
  at(x+dx*.74,y+dy*.68,tilt+.016*dx+(pose.roll||0),k,k,()=>{
    if(glasses)spectacles(span,pose.slip||0);
    for(const s of [-1,1]){
      const X=s*span*.5;
      if(brows){
        at(X,((glasses?-20:-13)+(brows==='curious'?s*2:-s*1.6)-(pose.raise||0))*unit,s*.14,.82*unit,unit,()=>{
          stroke('M-4 1Q.5 -2.8 4 0',tone,1.96);
        });
      }
      const wink=(eye==='wink'&&s>0)||(eye==='leftWink'&&s<0);
      if(eye==='rest'){
        at(X,0,-s*.04,unit,unit,()=>{
          stroke('M-6 -1 Q0 5.5 6 -1',tone,2.65);
          stroke(s<0?'M-5 0L-7 2':'M5 0L7 2',tone,1.34);
        });
      }else if(eye==='happy'||eye==='squeeze'||wink){
        at(X,1,s*.09,s*unit,unit,()=>{
          if(eye==='squeeze'||wink)stroke('M6 -4 Q-1 -3 -5 1 Q1 .2 6 3',tone,2.66);
          else paint('M-7 2 Q-2 -8 6 -.6 Q9 3 6.2 2.5 Q1 -2 -5 3 Q-8 4 -7 2',tone,tone,.8);
        });
      }else eyeBean(X,0,s,unit,tone,blink,dx*.55,dy*.42,eye);
    }
    const size=unit*(span>=46?1.05:.96);
    at(0,(eye==='happy'?6.1:7)*size,0,size,size,()=>{
      if(pose.nibble||pose.track)mouth=c.getTransform();
      if(m==='laugh'||m==='tooth'||m==='giggle'){
        const d=m==='giggle'?'M-7 0 Q-5 2 0 -1 Q5 2 7 0 C7 11 -7 12 -7 0Z':'M-8 -1 Q0 1 8 -1 C7 12 -7 13 -8 -1Z';
        paint(d,tone,tone,1.66);
        c.save();c.clip(path(d));
        ellipse(.6,9,6.2,4.1,'#f88379');
        if(m==='tooth')paint('M-4 0H1.8V3.3Q-1 5 -4 3.3Z','#fffee3',null);
        c.restore();
      }else if(m==='oh'||m==='yawn'){
        ellipse(0,2.5,3.6+3.6*gape,3.7+5.9*gape,tone);
        ellipse(.5,4.1+4.3*gape,1.8+1.9*gape,1+1.1*gape,'#f88c81');
      }else{
        const line={little:'M-5 0Q0 7 5 0',smile:'M-7 -1Q0 9 7 -1',cat:'M-7 .2Q-5 7 0 1Q5 7 7 .2',dimple:'M-8 0Q1 9 8 -2 M7 -3L10 -1',
          smirk:'M-5 2Q2 5 8 -3',nervous:'M-6 3Q0 -2 6 3',kiss:'M-3 -1Q4 -3 2 2Q6 5 -3 6'};
        stroke(line[m],tone,2.38);
      }
    });
  });
}
const beat=.444;
// Garden details are drawn in the same coordinate system as the leaves.
function flower(x,y,size,tilt,paper='#fffbe1',shade='#ffd59e',edge='#67442b'){
  at(x,y,tilt,size,size,()=>{
    for(let j=0;j<5;j++) at(0,0,j*TAU/5,1,1,()=>{
      paint('M-4 0 C-14 -13 -4 -22 0 -17 C7 -21 11 -11 4 -1Z',
        grad(0,-16,0,-2,paper,shade),edge,1.48);
      stroke('M-.5 -5L-1 -11 M2 -5L3 -9',edge+'66',.88);
    });
    ellipse(0,0,6.35,5.64,'#f7ad21',edge,1.4);
    ellipse(-1.4,-1.6,3.4,1.88,'#ffeb7c');
    ellipse(2,1,1,1,'#df7015');
  });
}
function ladybug(t,jump){
  const x=105+10*sin(1.8*t)-32*jump;
  const y=23+pow(x-94,2)*.009-9*jump;
  at(x,y,.15+.1*sin(1.8*t)-.35*jump,1,1,()=>{
    for(let j=0;j<3;j++){
      const X=-5+6*j;
      stroke('M'+X+' -3l'+(-2+sin(t*9+j*3))+' 5',ink,1.7);
    }
    stroke('M-12 -9Q-13 -14 -18 -13 M-10 -10Q-11 -16 -14 -17',ink,1.3);
    ellipse(-11,-6,6.2,6.8,ink);
    ellipse(-13,-7,1.8,1.85,'#ffeac2');
    ellipse(1,-4,11,4.4,ink);
    at(-6,-5,-jump*(.82+.25*sin(t*30)),1,1,()=>{
      paint('M-1 2C-6 -12 17 -16 18 2Q7 6 -1 2Z',grad(1,-9,10,4,'#ff944f','#ef372a','#c92329'),'#412322',1.6);
      ellipse(5,-3,2.2,2.5,ink);ellipse(13,-1,1.96,2.13,ink);
      ellipse(10,-7,1.6,1.5,ink);ellipse(3,-6.8,2.3,1.1,'#fff3c1',null,0,-.53);
    });
  });
}
function note(x,y,a,r,color){
  at(x,y,a,r,r,()=>{
    paint('M-2 4L-2 -10Q4 -6 6 -8Q9 -3 1 -4L1 5Q0 11 -6 10Q-13 6 -6 3Z',color,ink,1.25);
  });
}
function wiggleMark(x,y,flip,ang,amount){
  at(x,y,ang,flip*amount,amount,()=>{
    stroke('M1 -13Q-4 -4 -1 4 M-6 -10Q-9 -4 -8 0','#3b6949',1.65);
  });
}
function smooth(u){
  const r=clamp(u);
  return r*r*(3-2*r);
}
function ease(t,start,duration){return smooth((t-start)/duration)}
function hold(t,start,rise,release,fall){
  return ease(t,start,rise)*(1-ease(t,release,fall));
}
function arch(t,start,duration){
  const p=clamp((t-start)/duration);
  return 4*p*(1-p);
}
function settle(t,hit,rate=21){
  const u=Math.max(0,t-hit);
  return sin(rate*u)*Math.exp(-5.7*u);
}
function blinkAt(t,phase){
  const cycle=(t+phase)%(3.13+.25*cos(phase));
  return hold(cycle,.1,.063,.181,.087)+.94*hold(cycle,2.3,.05,2.37,.081)*Number(sin(phase)>.68);
}
// A little turn in depth. The feet travel around the centerline but keep
// their volume. The blossom and face roll out of view on the far side.
function pirouette(l,turn){
  const side=sin(turn),front=cos(turn);
  if(l.kind==='face'){
    if(front<=.24)return false;
    c.translate(98+34*side+7*front,0); c.scale(front,1); c.translate(-105,0);
    c.globalAlpha*=smooth((front-.24)/.31);
  }else if(!l.kind||l.kind==='leafR'){
    c.translate(100,178);
    c.transform(1-.09*side*side,0,.163*(1-front),1,0,0);
    c.translate(-100,-178);
  }else{
    c.translate((l.px-100)*(front-1)+3*side,4*side*(l.kind==='legL'?1:-1));
  }
  return true;
}
function blossom(turn){
  const angle=turn-.81;
  if(cos(angle)<-.28)return;
  const s=smooth((cos(angle)+.28)/.83);
  flower(111+43*sin(angle),73,1.17*s,.13+.44*sin(turn),'#fce7ff','#c681e7','#673b76');
}
// Project each shoulder, elbow and hand independently. The far arm
// goes behind the body, while the near one passes across the front.
function purpleArms(turn,leftAngle,rightAngle,back,hide=0){
  const f=cos(turn),s=sin(turn);
  function reach(left,angle){
    const dir=left?-1:1;
    if((left?s<-.33:s>-.31)!==back)return;
    const x=left?65:145,y=left?149:158;
    function joint(u,v,z){
      const X=x+u*cos(angle)-v*sin(angle);
      return [100+(X-100)*f+z*s,y+u*sin(angle)+v*cos(angle)];
    }
    const start=joint(0,0,left?26:5);
    const elbow=left?joint(-56,15,35):joint(35,-5,18);
    const tip=left?joint(-2,38,50):joint(36,-39,40);
    const curve=new Path2D();
    curve.moveTo(...start);curve.quadraticCurveTo(...elbow,...tip);
    const color=grad(start[0],start[1],tip[0],tip[1]+.01,'#986ab1','#8a5ba8','#a67ac1');
    stroke(curve,'#392745',16.4);
    stroke(curve,color,13.1);
    c.save();c.translate(-1.7,-2.7);stroke(curve,'#edd2ff36',2.7);c.restore();
    const a=Math.atan2(tip[1]-elbow[1],tip[0]-elbow[0]);
    at(tip[0],tip[1],a,1,dir,()=>{
      stroke('M0 -2L5 -2 M1 2L5 2 M-12 4L-9 5','#412650',.97);
    });
  }
  reach(true,leftAngle);
  c.save();c.globalAlpha*=1-hide;reach(false,rightAngle);c.restore();
}
// Sample the painted edges just once. Each frame the lowest transformed
// point gives the floor contact, even during squash, kicks and turns.
function sole(layer,ctx,w,h,ratio){
  const pixels=ctx.getImageData(0,0,w,h).data,points=[];
  for(let x=1;x<w;x+=3){
    for(let y=h-1;y>=0;y--){
      if(pixels[(y*w+x)*4+3]>145){
        points.push(layer.x+x/ratio-layer.px,layer.y+y/ratio-layer.py);
        break;
      }
    }
  }
  return points;
}
function ground(a,tilt,sx,sy,turn){
  let floor=0;
  const X=sin(tilt)*sx,Y=cos(tilt)*sy;
  for(const l of a.layers){
    if(!l.sole)continue;
    const r=l.angle,cs=cos(r),sn=sin(r);
    for(let i=0;i<l.sole.length;i+=2){
      const u=l.sole[i],v=l.sole[i+1];
      let x=l.px+cs*u-sn*v,y=l.py+sn*u+cs*v;
      if(turn){
        if(l.kind){
          x+=(l.px-100)*(cos(turn)-1)+3*sin(turn);
          y+=4*sin(turn)*(l.kind==='legL'?1:-1);
        }else x=100+(x-100)*(1-.09*sin(turn)**2)+.163*(1-cos(turn))*(y-178);
      }
      floor=Math.max(floor,X*(x-a.x)+Y*(y-a.y+100));
    }
  }
  return floor;
}
function sleepyLetters(age){
  for(let j=0;j<2;j++){
    const p=(age-1.23-j*.35)/1.12;
    if(p<0||p>1)continue;
    const size=(.6+.63*p)*hold(p,0,.18,.68,.32);
    at(-55-19*p+5*sin(p*7),-158-47*p,-.19+.22*p,size,size,()=>{
      stroke('M-6 -5Q1 -7 6 -6L-5 5L7 4','#526342',1.88);
    });
  }
}
function sneeze(age){
  const p=(age-1.08)/.42;
  if(p<0||p>1)return;
  at(-67-18*p,-55+21*p,-.22,sin(PI*p),sin(PI*p),()=>{
    stroke('M0 0Q-8 -1 -17 1 M-3 -4L-14 -7 M1 5L-10 8','#4a6141',1.62);
    stroke('M-21 -6Q-25 -14 -32 -9 Q-40 -9 -37 -1 M-31 6Q-32 12 -25 10','#fffde4',2.4);
  });
}

function move(a,t){
  const id=a.style,hover=a.hover;
  const chef=activeTopic===4;
  const since=t-start;
  const playing=act===5&&since<3.12;
  const duration=scenes.duration(act);
  const scene=act>=0&&act<5&&since<duration&&!(act===0&&still.matches)
    ? scenes.frame(act,since,index) : null;
  const age=playing?since:scene?20:((t-idleStart)%8+8)%8;
  const amount=playing?1:group?.38:.79;
  const phase=t*a.tempo*2.94+a.phase+.17*sin(.78*t+a.phase);
  const startPose=act===0?ease(since,0,.44):1;
  const breath=sin(phase)*startPose,swing=sin(phase*.58)*startPose;
  const groupAge=t-groupStart;
  const dance=ease(groupAge,0,.23)*(group?1:1-ease(t,groupEnd,.32));
  const k=scene?dance*(1-hold(since,0,.14,duration-.41,.4)):playing?Math.max(dance*.53,hold(since,0,.16,2.5,.56)*.72):dance;
  const count=(playing&&!group?since:Math.max(0,groupAge))/beat, step=count%1,side=sin(PI*count);
  const hop=arch(step,.14,.69);
  const groove=k*side,hopSize=[16,22,10,6,13,19,12,16,21,23,10,12,
   14,18,12,16,20,15,16,14,13,15,12,17,18,16,11,15][id];
  let tilt=[.048,.109,-.044,-.07,-.11,-.12,-.082,.10,.092,-.06,-.082,.064,
   .05,-.08,.07,-.05,.06,-.09,.08,-.07,.07,-.06,.08,-.04,.03,-.04,.06,-.03][id]+.031*swing;
  let stretch=.012*breath+.006*startPose*sin(phase*.5)+k*(.035*hop-.055*hold(step,.77,.11,.91,.09));
  let shift=0,lift=k*hop*hopSize,turn=0;
  tilt+=groove*[.14,.18,-.17,.12,.22,-.21,.13,-.15,.15,.11,-.19,.16,
   .13,-.15,.14,-.13,.15,-.16,.18,-.14,.14,-.12,.15,-.12,.16,-.14,.12,-.16][id];
  const action=hold(age,0,.2,1.85,.46)*amount;
  const p={};
  let dx=(a.focusX||0)*1.6+startPose*sin(phase*.54)*.6,dy=(a.focusY||0)+.52*breath;

  const blink=startPose*blinkAt(t+.23,a.phase*4);
  let stepL=.045*breath+.55*groove,stepR=.039*breath+.49*groove;
  let armL=.094*breath+.44*groove,armR=-armL*.86;
  let glideL=.088*breath+.35*groove,glideR=(id===4?1:-1)*glideL;
  let wave=startPose*.127*sin(phase*1.49)+hover*.27*sin(t*13)-.32*k*sin(count*TAU);
  let shade=-.05*breath-.105*hover,clasp=.022*breath+.27*k*hop;
  let frond=startPose*.06*sin(phase-.91)+.098*k*sin(PI*count-.74);
  let hideL=0,hideR=0;
  let shake=0,flap=0,clap=0;
  // A short crouch, takeoff and recoil. Leaves and feet lag the body.
  function jump(start,duration,height,squash,kick){
    const airborne=arch(age,start,duration),hit=start+duration;
    const prep=hold(age,start-.23,.15,start-.08,.08);
    const land=hold(age,hit-.034,.114,hit+.08,.18);
    lift+=height*airborne*amount;
    stretch+=squash*amount*(.47*airborne-prep-land+.2*settle(age,hit+.07));
    const foot=amount*kick*(airborne-.25*settle(age,hit));
    stepL+=foot;stepR-=foot*.78;
    frond+=amount*(.16*settle(age,start)+.27*settle(age,hit));
    return airborne*amount;
  }
  switch(id){
    case 0: {
      const glance=hold(age,0,.26,1.28,.4);
      dx+=4.2*glance;dy-=1.05*glance;
      const wink=hold(age,.33,.07,.76,.15)+hold(age,1.18,.06,1.34,.11);
      p.eye=wink>.4?'leftWink':'round'; p.mouth=wink>.4?'giggle':glance>.4?'smirk':'tooth';
      tilt+=amount*(.15*glance-.18*arch(age,.42,.57));
      wave+=action*.41*sin(age*14);armR-=action*.43;
      stepR-=.63*action;frond+=.17*settle(age,.65);
      break;
    }
    case 1: {
      hideL=hold(age,.08,.27,.88,.24);
      hideR=hold(age,.15,.26,1.58,.32);
      tilt+=amount*(.115*hideR-.22*hideL);
      stretch-=.062*amount*hideR;dx*=1-hideR;
      p.eye=hideL>.83?'rest':'round';p.mouth=hideR>.5?'little':'cat';
      dy-=2*hideR;stepL+=.44*action;
      if(hideR<.5&&age>1.65&&age<2.24){p.eye='happy';p.mouth='giggle'}
      jump(1.94,.32,12,.045,.24);
      break;
    }
    case 2: {
      shake=hold(age,.02,.27,1.42,.46)*amount;
      const wobble=shake*sin(18*age);
      tilt+=.095*wobble;stretch+=.042*shake*cos(18*age);
      frond+=.26*shake*sin(18*age-1.32);
      armL+=.53*wobble;armR+=.49*wobble;
      stepL+=.32*shake;stepR-=.26*shake;
      flap=.78*shake+.49*k*hop+.45*hover;
      if(shake>.27){p.eye='squeeze';p.mouth='giggle'}
      break;
    }
    case 3: {
      const yawn=hold(age,.24,.54,.97,.47),nod=hold(age,1.17,.59,2.39,.62);
      const awake=playing&&age<.51;
      p.eye=awake?'startled':'rest';p.mouth=awake?'oh':yawn>.04?'yawn':nod>.12?'little':'kiss';
      p.gape=yawn;p.roll=-.084*yawn+.12*nod;
      armL-=.98*yawn;glideR+=.6*nod-.36*yawn;
      stretch+=amount*(.046*yawn-.054*nod);
      tilt+=amount*(-.123*yawn+.23*nod+.073*settle(age,1.65,12));
      stepR-=.2*yawn;frond+=amount*(.16*settle(age,1.6,13)-.075*nod);
      break;
    }
    case 4: {
      const slip=hold(age,.08,.45,.72,.38);
      const recover=arch(age,.94,.55);
      tilt+=amount*(.48*slip-.25*recover+.2*settle(age,1.47,13));
      stepL+=1.04*slip*amount;stepR-=.21*recover;
      glideL+=action*(.65*sin(age*17)-.38*slip);
      glideR+=action*(.65*sin(age*17+.9)+.18*slip);
      dx+=slip*3;dy+=slip*3;frond-=.17*action*cos(age*10);
      if(slip>.19){p.eye='startled';p.mouth='oh';p.brows=true;p.raise=2}
      if(age>1.41&&age<1.97){p.eye='happy';p.mouth='little'}
      jump(1.01,.44,17,.062,.36);break;
    }
    case 5: {
      const prep=arch(age,0,.42),spin=hold(age,.24,.32,1.24,.44);
      if(age>.2&&age<1.53)turn=TAU*ease(age,.2,1.33);
      tilt+=amount*(.18*prep+.16*spin-.14*arch(age,1.36,.6));
      stretch+=amount*(.042*spin-.043*prep-.045*arch(age,1.52,.4));
      stepR-=.68*spin;stepL-=.59*spin;
      armL+=.84*spin;wave-=.32*spin;frond+=.18*settle(age,1.41,14);
      if(spin>.1){p.eye='rest';p.mouth='little'}
      if(age>1.57&&age<2.05)p.eye='wink';
      break;
    }
    case 6: {
      const startled=playing?jump(.16,.33,17,.076,.44):0;
      const inhale=hold(age,.14,.58,.99,.13),achoo=hold(age,1,.13,1.28,.4);
      const zip=hold(age,1.02,.22,1.61,.85);
      dx+=-4+1.3*inhale-.5*zip;dy+=.42*sin(3*t)+1.25*inhale-1.6*zip;
      shade+=-.16*inhale+.36*achoo;
      p.slip=achoo+.66*settle(age,1.3,19);
      tilt+=amount*(.17*inhale-.2*achoo+.17*settle(age,1.17,17));
      armR+=.66*achoo;frond+=.28*settle(age,1.13);
      stretch+=amount*(.058*inhale-.119*achoo);
      p.raise=3*inhale+4*startled;
      if(startled>.1){p.eye='startled';p.mouth='oh'}
      else if(achoo>.22){p.eye='squeeze';p.mouth='yawn';p.gape=.62*achoo;dy+=5}
      else if(inhale>.74){p.eye='rest';p.mouth='nervous'}
      else if(age>1.43&&age<2.44){p.eye='happy';p.mouth='little'}
      break;
    }
    case 7: {
      const shiver=action*sin(age*17);
      tilt+=.083*shiver;stretch+=.025*shiver;
      armL-=.38*shiver;armR+=.36*shiver;
      jump(1.35,.33,11,.042,.36);
      break;
    }
    case 8: {
      const skip=jump(.26,.45,22,.069,.46)-jump(.99,.46,20,.063,.5);
      shift-=14*skip;tilt+=.145*skip;
      wave+=.49*action*sin(age*15.7);stepL+=skip*.68;stepR+=skip*.81;
      if(skip<-.18){p.eye='wink';p.mouth='smile'}
      break;
    }
    case 9: {
      const air=jump(.255,.565,57,.209,.75);
      const bob=jump(1.19,.32,13,.068,.26);
      const compress=hold(age,0,.16,.18,.11)+hold(age,.79,.098,.9,.18);
      armL=armL*.43+.22*air-.71*compress*amount;armR=-armL;
      tilt+=.16*air-.11*bob;
      if(compress>.6){p.eye='squeeze';p.mouth='little'}
      else if(air>.18){p.eye='round';p.mouth='laugh';p.brows=true}
      else if(age>1.5&&age<2.35){p.eye='round';p.mouth='cat';dx+=4}
      break;
    }
    case 10: {
      const beatTime=age%.43;
      const applaud=hold(age,0,.18,1.74,.32);
      clasp+=.61*applaud*arch(beatTime,0,.37);
      clap=applaud*arch(beatTime,.31,.12);
      tilt+=action*.12*sin(age*7);stretch-=.034*clap;
      if(applaud>.47){p.eye='happy';p.mouth=clap>.2?'laugh':'smile'}
      break;
    }
    case 11: {
      hideR=hold(age,.08,.45,1.53,.54);
      hideL=hold(age,.31,.41,1.03,.43);
      stretch-=.074*hideR*amount;tilt+=amount*(.146*hideL-.21*hideR);
      p.eye=hideL>.58?'rest':age>1.35&&age<2.14?'wink':'small';
      p.mouth=hideR>.5?'little':'tooth';
      wave+=.57*hideR+.29*action*sin(10*age);
      stepR+=.47*hideR;break;
    }
    default: {
      // The later friends share one friendly solo: a hop, a wave and a bow,
      // so each keeps its own leaves and arms in motion.
      const hop=jump(.28,.46,15,.052,.3);
      const bow=hold(age,1.36,.38,2.02,.46);
      wave+=.44*action*sin(age*12)+.16*hop;
      tilt+=amount*(.1*hop-.2*bow);
      stretch+=amount*(.03*hop-.05*bow);
      armL+=.34*action;armR-=.26*action;
      if(hop>.24){p.eye='happy';p.mouth='laugh'}
      else if(bow>.42){p.eye='rest';p.mouth='smile'}
      break;
    }
  }
  // Scene cues move the same joints as the solos. The feet still find
  // the floor after the pose and the leaves follow through on landing.
  tilt+=.27*sway;shift+=13*sway;frond+=.042*velocity;
  if(scene){
    const q=scene;
    tilt+=q.tilt;stretch+=q.stretch;shift+=q.shift;lift+=q.lift;
    wave+=q.wave;armL+=q.arms;armR-=q.arms;
    flap+=q.flight||0;
    glideL+=q.arms;glideR-=q.arms;clasp+=q.clap;
    stepL+=q.kick;stepR-=q.kick;frond+=q.frond;
    dx=mix(dx,q.dx,q.weight);dy=mix(dy,q.dy,q.weight);
    if(q.weight>.1)Object.assign(p,q.face);
  }
  const angles={
    leafL:frond-.036*breath-(id===1?.6*hideL:0),
    leafR:frond+.046*breath+(id===1?.6*hideR:0),
    crest:frond*.67+.071*startPose*sin(phase*1.28-1)+.111*groove,
    armL,armR,glideL,glideR,shade,wave,claspL:clasp,claspR:-clasp,
    legL:stepL,legR:stepR
  };
  for(const l of a.layers){
    l.angle=(angles[l.kind]||0)*(l.gain||1);
    l.dx=l.dy=0;
    if(l.pea){
      l.zoom=1;
      const j=+l.kind.at(-1),sinceLaugh=age-j*.27;
      const laugh=hold(sinceLaugh,0,.11,.47,.18)+.74*hold(sinceLaugh,.93,.1,1.19,.15);
      const giggle=sin(sinceLaugh*21)*laugh;
      l.dy=1.04*sin(phase*1.52+2*j)-(4+3*amount)*laugh+2.75*giggle;
      l.dx=-5*amount*laugh+1.2*sin(phase+2*j);
      l.angle=.15*giggle+.052*sin(phase*1.46+j);
      l.expression=laugh>.25?{eye:'happy',mouth:'laugh'}:sinceLaugh<0?{eye:'round',mouth:'oh'}:{};
      if(scene&&scene.weight>.1){
        l.expression={...p,track:j===1&&p.track,nibble:j===1&&p.nibble};
        if(j!==1&&p.nibble){l.expression.mouth='smile';l.expression.eye='round'}
        l.dy-=scene.lift*.18*sin(2*j+since*13);
      }
      if(j===Math.floor(t*1.9)%3)talker=l.pea;
      l.blink=startPose*blinkAt(t,5.49*j);
      l.dy*=startPose;l.dx*=startPose;l.angle*=startPose;
    }
    scene?.poseLayer?.(l);
  }
  // Leave room for flying leaves and the wider landing poses.
  const room=Math.max(k,playing?hold(since,0,.18,2.3,.6):0);
  const strength=(1+.01*hover)*(scene?scene.scale:1)*(1-.117*room-.073*abs(sway))*(chef&&index===2?.937:1);
  const sx=strength*(1-stretch*.56),sy=strength*(1+stretch);
  const centerY=-ground(a,tilt,sx,sy,turn)-lift;
  shift+=clamp(88*sin(tilt),-14,14);
  at(0,0,0,a.size,a.size,()=>{
    const shrink=1-.46*clamp(lift/60);
    floorShadow.style.transform='translateX('+(shift*.34)+'%) scale('+shrink+')';
    if(scene){
      if(scene.reach){
        // Map a shoulder on the rotating body to the prop’s page space.
        scene.reach((x,y)=>{
          const u=(x-a.x)*sx,v=(y-a.y+100)*sy;
          return [shift+cos(tilt)*u-sin(tilt)*v,centerY+sin(tilt)*u+cos(tilt)*v];
        });
      }
      scene.behind();
    }
    c.save();
    if(scene&&scene.clip){
      c.beginPath();c.rect(-200,-400,400,400);c.clip();
    }
    if(k>.1){
      const r=(count*.41+id*.19)%1,q=id%2?-1:1;
      note(q*(78+7*sin(r*6)),-97-r*95,side*.23,.92*k*sin(PI*r),['#ee7946','#52854c','#f8b32f'][id%3]);
    }
    at(shift,centerY,tilt,sx,sy,()=>{
      c.translate(-a.x,100-a.y);
      if(id===5)purpleArms(turn,armL*.65,wave*.75,true,scene?.hand);
      let bodyDrawn=false;
      for(const l of a.layers){
        c.save();
        if(turn&&!pirouette(l,turn)){c.restore();continue}
        if(l.kind==='face'){
          drawFace(l,l.x,l.y,blink,p,dx,dy);
        }else{
          if(l.kind){
            c.translate(l.px+l.dx,l.py+l.dy); c.rotate(l.angle); c.translate(-l.px,-l.py);
          }
          if(l.pea&&l.zoom!==1){
            c.translate(l.px,l.py-18);c.scale(l.zoom,l.zoom);c.translate(-l.px,18-l.py);
          }
          if(scene?.rope&&((id===3&&['glideR','armL'].includes(l.kind))||(id===11&&l.kind==='wave'))){
            c.globalAlpha*=1-scene.weight;
          }
          if(scene?.hand&&(['armR','claspR','glideR'].includes(l.kind)||
             (l.kind==='wave'&&(id===8||id===11))))c.globalAlpha*=1-scene.hand;
          c.drawImage(l.cv,l.x,l.y,l.w,l.h);
          // The first fixed layer is the body. Draw the cutaway in its own
          // space so the original face and hands stay in front of the ink.
          if(!l.kind&&!bodyDrawn){
            scene?.insideBody?.();
            bodyDrawn=true;
          }
          if(scene?.grip)scene.grip(l);
          if(id===5&&l.kind==='leafR')blossom(turn);
          if(id===2&&l.kind==='leafR')ladybug(act===0&&scene?since:t,flap);
          if(l.pea)drawFace(l.pea,l.pea.x,l.pea.y,l.blink,l.expression,dx*.41,dy*.4);
        }
        c.restore();
      }
      if(id===5)purpleArms(turn,armL*.65,wave*.75,false,scene?.hand);
      if(id===1)peekHands(hideL+(scene?.peek||0),hideR+(scene?.peek||0),scene?.hand,scene?.spread);
      if(id===11)husk(hideL,hideR,scene?.openHusk);
      if(scene?.costume)scene.costume();
      else if(chef)scenes.chefHat(index,5.1,.032*breath);
      if(clap>.05)at(100,184,0,clap,clap,()=>{
        stroke('M-9 -12L-13 -18 M1 -13L1 -20 M10 -10L14 -17','#45623a',1.7);
      });
    });
    c.restore();
    if(scene)scene.front(mouth);
    if(shake>.1){
      wiggleMark(-91,-168,1,.21,shake);
      wiggleMark(93,-168,-1,-.13,shake);
    }
    if(id===3)sleepyLetters(age);
    if(id===6)sneeze(age);
    if(turn){
      at(0,-45,0,1,1,()=>{
        c.globalAlpha*=.78*sin(turn/2);
        stroke('M-74 -24Q-111 2 -34 4 M44 -28Q101 -18 48 -7 M63 -7Q79 -10 81 -14','#456e42',1.62);
      });
    }
  });
}

// Potato: a lumpy tuber with deep little eyes and two leafy sprouts.
function potato(){
  character('Potato',.9,12,100,247,1);
  const edge='#5c3a1c';
  foot(84,215,-1,.28,'#c99a63',edge,1.06,.78);
  foot(118,215,1,-.22,'#c99a63',edge,1.06,.78);
  layer('leafL',96,112,[52,56,140,128],()=>{
    leaf(96,112,42,22,-.62,2,.18);
  },.9);
  layer('leafR',106,110,[70,44,158,124],()=>{
    leaf(104,110,38,20,.56,0,.1);
  },.84);
  layer('armL',64,162,[22,140,92,200],()=>{
    wash('M70 154 Q40 166 30 140 Q25 126 20 136 Q12 150 28 164 Q46 180 78 177',
      grad(30,138,54,178,'#e2bb85','#c99a63','#a4763f'),edge,1.7,()=>{
        stroke('M24 135L25 141 M20 138L21 143 M38 168L48 170',edge,.96);
      });
  },.8);
  layer('armR',136,160,[124,128,186,196],()=>{
    wash('M134 154 Q164 150 174 176 Q180 192 168 189 Q164 189 160 182 Q154 166 132 170',
      grad(150,148,164,188,'#e6c492','#cfa26b','#a4763f'),edge,1.75,()=>{
        stroke('M168 187L168 182 M174 186L173 181 M162 158L158 166',edge,1);
      });
  },.72);
  fixed([40,104,166,230],()=>{
    wash('M100 112 C136 106 164 130 164 168 C164 206 138 228 100 228 C62 228 36 204 36 168 C36 132 62 114 100 112Z',
      grad(64,116,142,224,'#edc995','#d5a870','#b08049','#8c5e2e'),edge,1.95,()=>{
        paint('M40 180 Q48 226 104 224 Q150 218 160 174 L172 232 L70 240Z','#6b44212e',null);
        stroke('M60 150 Q68 133 88 126 M112 124 Q136 128 146 148 M48 190 Q54 206 74 218 M130 216 Q146 205 154 188','#7e5227',1.12);
        stroke('M66 146 Q74 132 90 128 M99 124 L105 124 M142 156 Q147 168 146 178','#ffe6bc',2.2);
        for(const [x,y,r] of [[58,172,5.4],[140,190,4.6],[84,208,4.2],[134,138,3.8],[50,150,3.2],[112,136,3.4]]){
          ellipse(x,y,r,r*.74,'#6d4521');ellipse(x-.8,y-.8,r*.55,r*.38,'#f0d2a4');
        }
        spots([[72,190,1.6,1],[120,166,1.3,1],[94,182,1,1.6]],'#7c5329',null);
        scratch(56,156,6,2,3,2,6,'#7a4f24');
      });
  });
  face(101,158,42,'round','smile','#4a2c16',-.04,'lift');
}
// Cucumber: a long ribbed fruit, cool green, wearing a dry blossom.
function cucumber(){
  character('Cucumber',1.22,13,100,246,1);
  const edge='#2f5719';
  foot(85,218,-1,.3,'#78a83c',edge,1.02,.85);
  foot(117,218,1,-.28,'#78a83c',edge,1.02,.85);
  layer('leafL',96,76,[38,12,164,112],()=>{
    const stem='M100 78 Q74 54 56 42';
    stroke(stem,edge,5);stroke(stem,'#8fba3e',2.8);
    leaf(58,44,46,24,-1.18,2,.36);
    leaf(84,66,38,20,.5,0,.2);
  },.86);
  layer('armL',62,164,[20,142,92,200],()=>{
    wash('M68 156 Q38 168 28 142 Q23 128 18 138 Q10 152 26 166 Q44 182 76 179',
      grad(28,140,52,180,'#b4d86a','#86b244','#5f8f2f'),edge,1.7,()=>{
        stroke('M22 137L23 143 M18 140L19 145 M36 170L46 172',edge,.96);
      });
  },.8);
  layer('armR',140,162,[126,132,188,198],()=>{
    wash('M136 156 Q166 153 176 179 Q182 195 170 192 Q166 192 162 185 Q156 169 134 173',
      grad(152,150,166,188,'#b6da6b','#88b545','#5f8f2f'),edge,1.75,()=>{
        stroke('M170 190L170 185 M176 189L175 184 M164 160L160 168',edge,1);
      });
  },.72);
  fixed([56,54,144,244],()=>{
    wash('M100 62 C126 62 136 84 136 118 C136 168 132 214 118 232 C110 242 90 242 82 232 C68 214 64 168 64 118 C64 84 74 62 100 62Z',
      grad(72,68,132,232,'#cbe482','#9cc658','#74a03a','#51782a'),edge,1.95,()=>{
        paint('M64 128 Q64 210 94 236 L70 234 L56 140Z','#35602033',null);
        for(let j=0;j<4;j++){
          const x=78+j*15;
          stroke('M'+x+' 76 Q'+(x+5)+' 150 '+x+' 224',j%2?'#e2f39c8c':'#3f6b2378',j%2?5:3);
        }
        for(let j=0;j<20;j++){
          const x=range(72,128),y=range(84,226);
          ellipse(x,y,2,1.9,'#35602099');ellipse(x-.6,y-.7,1,.9,'#e5f5a2');
        }
        stroke('M82 86 Q80 120 84 150 M90 76 L96 74','#f2fad0',2.4);
        scratch(112,106,6,1.6,3,-1,-7,'#3f6b23');
      });
    flower(100,64,.82,.12,'#ffe575','#f0ac2e','#7c5a1a');
  });
  face(100,140,34,'happy','laugh','#2f4a1c',-.03);
}
// Cabbage: a tight pale heart held by two broad outer leaves.
function cabbage(){
  character('Cabbage',.86,14,100,245,1.02);
  const edge='#3a5e1e';
  foot(79,216,-1,.2,'#cfe08c',edge,1.02,.78);
  foot(121,216,1,-.18,'#cfe08c',edge,1.02,.78);
  layer('leafL',60,158,[6,104,92,208],()=>{
    wash('M70 150 Q30 164 18 126 Q12 110 26 114 Q40 118 50 132 Q58 142 74 146',
      grad(22,114,58,172,'#e8f3b6','#c5e07a','#8fb843'),edge,1.78,()=>{
        stroke('M22 124Q30 148 54 158 M26 118L34 130',edge,1);
        stroke('M30 134Q42 152 62 152','#fbffd8',2.1);
      });
  },.85);
  layer('leafR',140,156,[108,102,194,206],()=>{
    wash('M132 148 Q174 158 186 120 Q192 104 178 108 Q164 112 154 128 Q146 140 128 144',
      grad(140,108,180,172,'#e8f3b6','#c5e07a','#8fb843'),edge,1.78,()=>{
        stroke('M180 118Q172 144 146 156 M176 112L168 124',edge,1);
        stroke('M172 128Q160 148 140 150','#fbffd8',2.1);
      });
  },.85);
  fixed([30,90,170,232],()=>{
    wash('M100 98 C140 94 170 118 170 158 C170 204 138 228 100 228 C62 228 30 204 30 158 C30 118 60 96 100 98Z',
      grad(62,102,142,222,'#fbfee0','#e8f1bb','#cadd92','#9dbd5e'),edge,1.98,()=>{
        paint('M34 172 Q44 226 104 224 Q154 218 166 168 L176 232 L60 242Z','#6f943633',null);
        for(let j=0;j<5;j++){
          const rx=60-j*9;
          stroke('M100 100 C'+(100+rx)+' 114 '+(100+rx)+' 202 '+(100+rx*.42)+' 220 M'+(100-rx*.42)+' 220 C'+(100-rx)+' 202 '+(100-rx)+' 114 100 100','#7f9c46',1.25);
        }
        stroke('M56 128 Q62 112 80 104 M120 100 Q144 106 154 126 M44 186 Q52 206 74 216 M132 214 Q148 202 156 184','#6b8c3a',1.05);
        stroke('M64 124 Q72 110 86 104 M98 100 L108 100 M150 140 Q155 154 153 166','#ffffec',2.4);
        scratch(86,214,7,3,.4,-2,-9,'#628236',.8);
      });
    // The tight pale heart at the front.
    wash('M100 152 Q128 148 132 172 Q132 198 102 200 Q74 198 74 174 Q76 152 100 152Z',
      grad(84,150,118,200,'#fdfee8','#eef5c4','#d6e4a0'),'#8eab56',1.35,()=>{
        stroke('M78 176 Q84 194 102 196 M100 154 Q98 176 102 196 M120 160 Q128 178 112 194','#a9c072',1.05);
      });
  });
  face(100,158,40,'happy','smile','#3a5e1e',-.03,'lift');
}
// Cauliflower: a cream curd of florets sitting in a green collar.
function cauliflower(){
  character('Cauliflower',.94,15,100,245,1);
  const edge='#3f6b23',cream='#6d5a2a';
  foot(80,216,-1,.22,'#9cc155',edge,1.02,.78);
  foot(120,216,1,-.2,'#9cc155',edge,1.02,.78);
  layer('leafL',62,174,[8,138,88,220],()=>{
    wash('M70 168 Q34 186 22 154 Q16 138 30 142 Q44 146 52 158 Q60 168 76 170',
      grad(24,142,58,192,'#d8e896','#96bd4e','#5f8b34'),edge,1.74,()=>{
        stroke('M26 152Q34 172 58 180 M30 146L38 156',edge,1);
        stroke('M34 162Q46 178 64 178','#f3f9cf',2);
      });
  },.85);
  layer('leafR',138,172,[112,136,190,222],()=>{
    wash('M130 166 Q168 182 180 150 Q186 134 172 138 Q158 142 150 154 Q142 164 126 168',
      grad(138,138,182,192,'#d8e896','#96bd4e','#5f8b34'),edge,1.74,()=>{
        stroke('M176 146Q168 170 142 178',edge,1);
        stroke('M166 158Q154 174 134 174','#f3f9cf',2);
      });
  },.85);
  fixed([28,84,172,230],()=>{
    for(const [x,y,r] of [[58,112,29],[142,112,28],[100,96,31],[38,154,26],[162,154,25],[72,158,33],[128,158,32],[100,186,33]]){
      const p=new Path2D(),n=10;
      for(let j=0;j<n;j++){
        const a=j*TAU/n,s=r*(j%2?.88:1.1);
        const px=x+Math.cos(a)*s,py=y+Math.sin(a)*s*.92;
        j?p.quadraticCurveTo(x+Math.cos(a-.3)*r*1.24,y+Math.sin(a-.3)*r*1.12,px,py):p.moveTo(px,py);
      }
      p.closePath();
      wash(p,grad(x,y-r,x+6,y+r,'#fffef8','#f8f1da','#e4d5b0'),'#9c8555',1.5,()=>{
        for(let j=0;j<4;j++){
          const a=j*1.7+x*.06;
          stroke('M'+(x+Math.cos(a)*r*.2)+' '+(y+Math.sin(a)*r*.2)+'q'+(r*.16)+' -'+(r*.22)+' '+(r*.36)+' 0',j%2?'#c9b98f':'#fffef4',1.2);
        }
      });
    }
    stroke('M52 210 Q100 226 148 210','#5f8b34',4);
  });
  face(100,158,38,'round','laugh',cream,-.03,'lift');
}
// Pumpkin: a big ribbed globe, warm orange, with a curly green tendril.
function pumpkin(){
  character('Pumpkin',1.02,16,100,246,1.04);
  const edge='#7a3c10';
  foot(78,218,-1,.24,'#e8801f',edge,1.04,.8);
  foot(122,218,1,-.2,'#e8801f',edge,1.04,.8);
  layer('leafL',54,162,[6,138,84,208],()=>{
    wash('M62 154 Q28 166 18 134 Q14 120 28 124 Q42 128 50 140 Q58 150 74 152',
      grad(20,122,56,176,'#f8b45f','#e8801f','#b55310'),edge,1.76,()=>{
        stroke('M22 130Q28 154 54 162 M26 124L32 134',edge,1);
        stroke('M28 140Q42 156 60 156','#ffe2a8',2);
      });
  },.85);
  layer('armR',146,160,[116,136,192,210],()=>{
    wash('M138 152 Q176 162 186 130 Q190 116 176 120 Q162 124 154 136 Q146 146 130 148',
      grad(142,120,180,176,'#f8b45f','#e8801f','#b55310'),edge,1.76,()=>{
        stroke('M182 126Q176 150 150 158 M178 120L172 130',edge,1);
        stroke('M174 138Q160 152 140 152','#ffe2a8',2);
      });
  },.85);
  fixed([16,102,184,232],()=>{
    wash('M100 110 C128 110 152 122 168 140 C188 162 186 200 162 218 C142 232 116 232 100 232 C84 232 58 232 38 218 C14 200 12 162 32 140 C48 122 72 110 100 110Z',
      grad(64,110,140,226,'#ffc271','#f2953a','#e2761d','#b55310'),edge,2,()=>{
        paint('M26 176 Q36 226 100 224 Q156 222 174 182 L182 236 L40 240Z','#8f3f0f38',null);
        for(const dx of [-52,-28,0,28,52]){
          stroke('M100 112 C'+(100+dx*.9)+' 136 '+(100+dx)+' 180 '+(100+dx*.5)+' 230','#a04a12',1.45);
          stroke('M'+(100+dx*.92)+' 132 C'+(100+dx*.9)+' 172 '+(100+dx*.74)+' 206 '+(100+dx*.5)+' 224','#ffd488',1.7);
        }
        stroke('M60 140 Q70 122 88 116 M114 114 Q134 120 146 136','#ffe4ae',2.4);
        scratch(50,196,7,3,-2,-2,-9,'#8a4312');
        spots([[62,168,2.6,1.1,-.2],[140,186,3,1.2,.3],[104,204,2,1],[152,152,1.8,1]],'#ffd07d','#b25c18',.9);
      });
    wash('M94 112 Q92 88 104 78 Q116 86 112 112Z',grad(96,80,112,112,'#8db63f','#4d7a2a'),'#33551d',1.7);
    stroke('M116 84 Q136 66 146 82 Q150 92 138 92 Q130 92 133 84','#4d7a2a',2.1);
    leaf(122,108,100,46,.18,1,.2);
  });
  face(100,164,46,'happy','laugh','#5a2c0c',-.03,'lift');
}
// Beetroot: a deep magenta bulb on a root tip, under a crown of leaves.
function beetroot(){
  character('Beetroot',.88,17,100,246,1.04);
  const edge='#481027';
  foot(86,214,-1,.3,'#8c2140',edge,1.08,.78);
  foot(114,214,1,-.26,'#8c2140',edge,1.08,.78);
  layer('leafL',96,116,[22,6,142,132],()=>{
    at(98,118,-.7,1,1,()=>{
      wash('M-2 0 Q-26 -34 -14 -84 Q0 -108 10 -94 Q24 -80 20 -50 Q18 -22 4 0Z',
        grad(-6,-96,8,-8,'#9fc849','#6ea637','#3c6e2c'),'#2c5222',1.76,()=>{
          stroke('M0 -4 Q-6 -46 -2 -90 M-3 -26 Q-14 -36 -22 -44 M0 -48 Q10 -58 16 -70','#2c5222',1.15);
          stroke('M0 -6 Q-4 -44 -1 -80 M-4 -30 Q-10 -38 -14 -40','#d9e87c',1.9);
        });
    });
  },.86);
  layer('leafR',104,116,[62,4,184,134],()=>{
    at(102,118,.66,1,1,()=>{
      wash('M-2 0 Q-24 -36 -8 -86 Q8 -106 20 -90 Q32 -74 24 -44 Q18 -20 4 0Z',
        grad(-4,-92,10,-6,'#a6cc4c','#73aa38','#40712e'),'#2c5222',1.76,()=>{
          stroke('M0 -4 Q2 -48 4 -92 M2 -28 Q14 -38 20 -48 M0 -52 Q-10 -62 -16 -74','#2c5222',1.15);
          stroke('M2 -6 Q4 -46 5 -80 M8 -34 Q12 -42 16 -46','#e2ec88',1.9);
        });
    });
  },.9);
  layer('crest',100,116,[74,10,150,108],()=>{
    at(100,118,-.04,1,1,()=>{
      wash('M-2 0 Q-16 -28 -6 -62 Q6 -82 14 -68 Q22 -52 14 -30 Q8 -12 4 0Z',
        grad(0,-70,8,-6,'#b4d64e','#7db338','#44752e'),'#2c5222',1.6,()=>{
          stroke('M0 -4 Q0 -36 4 -66','#2c5222',1.05);
        });
    });
  },.72);
  layer('armL',56,164,[8,142,80,208],()=>{
    wash('M64 156 Q30 168 20 136 Q16 122 30 126 Q44 130 52 142 Q60 152 74 154',
      grad(22,124,58,178,'#e0607c','#b32c4c','#7c1a35'),edge,1.76,()=>{
        stroke('M24 132Q30 156 56 164 M28 126L34 136',edge,1);
        stroke('M30 142Q44 158 62 158','#ffb2c2',2);
      });
  },.85);
  layer('armR',144,162,[120,140,192,210],()=>{
    wash('M136 154 Q174 164 184 132 Q188 118 174 122 Q160 126 152 138 Q144 148 128 150',
      grad(140,120,180,178,'#e0607c','#b32c4c','#7c1a35'),edge,1.76,()=>{
        stroke('M180 128Q174 152 148 160 M176 122L170 132',edge,1);
        stroke('M172 140Q158 154 138 154','#ffb2c2',2);
      });
  },.82);
  fixed([44,102,158,228],()=>{
    wash('M100 110 C138 108 156 136 154 166 C152 196 130 218 100 226 C72 218 48 196 46 166 C44 136 62 110 100 110Z',
      grad(64,114,140,220,'#f07a92','#c33e5d','#8c2140','#5b1730'),edge,1.95,()=>{
        paint('M48 168 Q60 214 100 226 Q140 214 152 166 L164 226 L56 238Z','#3d0f2066',null);
        stroke('M54 160 Q60 136 84 120 M118 116 Q140 124 148 146 M64 192 Q78 208 100 214','#5b1730',1.12);
        stroke('M62 152 Q70 134 88 124 M96 116 L104 116 M140 152 Q144 166 142 178','#ffb2c2',2.3);
        for(let j=0;j<3;j++)stroke('M'+(58+j*3)+' '+(178+j*10)+'q10 6 20 0','#5b1730',1.1);
        scratch(76,206,6,3,1,-1,-8,'#4a1128',.8);
        spots([[70,162,1.8,1],[130,168,1.6,1],[100,140,2,1.2]],'#ff9db4',null);
      });
    // The taproot pulls to a soft point between the feet.
    wash('M94 218 Q100 246 108 252 Q112 254 112 246 Q106 230 104 220Z',grad(96,220,110,252,'#8c2140','#5b1730'),edge,1.4);
  });
  face(100,156,42,'happy','cat','#3d1024',-.03,'lift');
}
// Okra: a tall ridged pod with a pale cap and two broad leaves.
function okra(){
  character('Okra',1.12,18,100,246,1);
  const edge='#2c5219';
  foot(86,218,-1,.28,'#8cb94b',edge,1.02,.82);
  foot(114,218,1,-.24,'#8cb94b',edge,1.02,.82);
  layer('leafL',96,82,[28,14,152,126],()=>{
    const d='M98 84 Q66 64 44 76';
    stroke(d,edge,5);stroke(d,'#8fba3e',2.7);
    leaf(58,70,42,22,-1.05,2,.3);
    leaf(84,78,38,20,-.2,0,0);
  },.86);
  layer('armL',62,162,[18,140,94,202],()=>{
    wash('M68 154 Q38 166 28 140 Q23 126 18 136 Q10 150 26 164 Q44 180 78 177',
      grad(28,138,52,180,'#bfdc74','#8cb94b','#5b8a2f'),edge,1.72,()=>{
        stroke('M22 135L23 141 M18 138L19 143 M36 168L46 170',edge,.96);
      });
  },.82);
  layer('armR',138,160,[126,130,188,200],()=>{
    wash('M134 152 Q164 148 174 174 Q180 190 168 187 Q164 187 160 180 Q154 164 132 168',
      grad(150,146,164,186,'#bfdc74','#8cb94b','#5b8a2f'),edge,1.75,()=>{
        stroke('M168 185L168 180 M174 184L173 179 M162 156L158 164',edge,1);
      });
  },.75);
  fixed([56,52,144,236],()=>{
    wash('M100 58 C120 58 130 78 130 108 C130 158 126 208 114 226 C108 236 92 236 86 226 C74 208 70 158 70 108 C70 78 80 58 100 58Z',
      grad(72,64,130,228,'#cfe08a','#9fc257','#78a33c','#527d2a'),edge,1.95,()=>{
        paint('M72 152 Q74 216 98 232 L72 232 L62 152Z','#35602033',null);
        for(const dx of [-20,0,20]){
          stroke('M'+(100+dx*.78)+' 70 C'+(100+dx)+' 132 '+(100+dx)+' 190 '+(100+dx*.5)+' 228',
            dx?'#3f6b2380':'#e2f39c88',dx?3.2:5);
        }
        stroke('M82 92 Q80 132 84 162 M90 72 L96 70','#f2fad0',2.4);
        scratch(112,198,6,1.6,-4,-1,-7,'#3f6b23');
        for(let j=0;j<12;j++)ellipse(range(76,124),range(84,222),1.5,1.2,'#35602080');
      });
    // The pale cap where the pod met its stem.
    wash('M78 66 Q100 54 122 66 Q120 80 100 78 Q80 80 78 66Z',grad(82,56,118,82,'#a9cd4e','#5b8a2f'),edge,1.6,()=>{
      stroke('M86 66 L114 66','#e2f39c',1.9);
      for(let j=0;j<5;j++)stroke('M'+(84+j*8)+' 62 l1 -6','#3f6b23',1.1);
    });
  });
  face(100,138,34,'happy','tooth','#2c471a',-.03);
}
// Bottle Gourd: a long pale gourd, waist in the middle, curling stalk on top.
function gourd(){
  character('Bottle Gourd',.94,19,100,246,1.02);
  const edge='#476b38';
  foot(85,218,-1,.24,'#c5d99a',edge,1.05,.82);
  foot(116,218,1,-.22,'#c5d99a',edge,1.05,.82);
  layer('leafL',96,84,[26,16,152,128],()=>{
    const d='M100 86 Q76 60 54 50';
    stroke(d,edge,5);stroke(d,'#8fba3e',2.7);
    leaf(58,52,44,23,-1.12,2,.34);
    leaf(86,74,40,21,.5,0,0);
  },.84);
  layer('armL',60,164,[8,140,92,208],()=>{
    wash('M68 156 Q34 168 24 138 Q18 124 32 128 Q46 132 54 144 Q62 152 76 154',
      grad(26,126,60,180,'#e6f1c4','#c5d99a','#94b56c'),edge,1.75,()=>{
        stroke('M28 134Q34 158 58 166 M32 128L38 138',edge,1);
        stroke('M34 144Q46 160 64 160','#fbffec',2);
      });
  },.85);
  layer('armR',142,162,[112,136,192,210],()=>{
    wash('M134 154 Q170 164 180 134 Q186 120 172 124 Q158 128 150 140 Q142 150 126 152',
      grad(140,124,180,178,'#e6f1c4','#c5d99a','#94b56c'),edge,1.75,()=>{
        stroke('M176 130Q170 154 146 162 M172 124L166 134',edge,1);
        stroke('M168 142Q154 156 134 156','#fbffec',2);
      });
  },.85);
  fixed([58,60,144,236],()=>{
    wash('M100 66 C124 66 136 92 136 118 C136 142 122 152 124 178 C126 208 114 228 100 228 C86 228 74 208 76 178 C78 152 64 142 64 118 C64 92 76 66 100 66Z',
      grad(70,70,130,226,'#f2f8da','#d6e5ad','#b2ca86','#8aa866'),edge,1.95,()=>{
        paint('M68 158 Q74 218 100 228 Q126 218 132 158 L142 228 L70 242Z','#6e8c5033',null);
        stroke('M82 88 Q76 122 84 152 M116 86 Q124 122 116 152 M84 184 Q90 208 100 220 M116 182 Q110 206 100 220','#7b9a58',1.12);
        stroke('M84 94 Q80 122 86 144 M104 74 L112 76 M120 168 Q124 188 114 206','#fffff0',2.5);
        for(let j=0;j<10;j++)ellipse(range(76,124),range(92,218),1.4,1.2,'#6e8c5090');
        scratch(104,208,6,1.6,3,-2,-7,'#6e8c50',.8);
      });
    wash('M96 68 Q94 50 102 42 Q110 50 108 68Z',grad(98,44,108,68,'#8db63f','#4d7a2a'),'#33551d',1.6);
    stroke('M108 48 Q126 32 134 48 Q138 58 126 58 Q118 58 121 50','#4d7a2a',2);
  });
  face(100,154,40,'round','smile','#476b38',-.03,'lift');
}
// Spinach: a bunch of soft dark leaves tied together, with two leafy arms.
function spinach(){
  character('Spinach',.94,20,100,246,1);
  const edge='#23471a';
  foot(86,216,-1,.26,'#6f9f3c',edge,1.04,.82);
  foot(114,216,1,-.22,'#6f9f3c',edge,1.04,.82);
  layer('leafL',98,124,[26,12,150,182],()=>{
    at(98,124,-.52,.84,.84,()=>{
      wash('M0 0C-26 -22 -42 -64 -24 -104Q0 -124 10 -110Q28 -124 32 -94C40 -58 28 -22 0 0Z',
        grad(0,-116,8,0,'#b7d98a','#4f7f2c','#2e5a1f'),edge,1.78,()=>{
          stroke('M0 -4Q-6 -50 2 -98M1 -30Q13 -38 22 -44M0 -60Q-12 -68 -20 -74','#2a541a',1.15);
          stroke('M3 -12Q8 -47 7 -84','#dff0b0',2);
        });
    });
  },.86);
  layer('leafR',102,124,[60,10,180,184],()=>{
    at(102,124,.48,.84,.84,()=>{
      wash('M0 0C-24 -24 -38 -66 -18 -106Q6 -124 16 -110Q33 -122 37 -92C43 -56 28 -22 0 0Z',
        grad(0,-116,8,0,'#bcdb8e','#55842f','#2e5a1f'),edge,1.78,()=>{
          stroke('M0 -4Q-2 -50 4 -98M2 -30Q14 -38 22 -44M0 -60Q-12 -68 -20 -74','#2a541a',1.15);
          stroke('M5 -12Q10 -47 9 -84','#e2f2b6',2);
        });
    });
  },.88);
  layer('crest',100,124,[76,6,152,120],()=>{
    at(100,124,0,.74,.74,()=>{
      wash('M0 0C-22 -24 -30 -68 -10 -104Q14 -118 22 -102Q36 -114 40 -86C44 -52 30 -20 0 0Z',
        grad(0,-108,8,-4,'#cfe598','#6f9a3c','#3b6a24'),edge,1.7,()=>{
          stroke('M0 -4Q0 -48 6 -94M3 -30Q14 -40 22 -46','#2a541a',1.1);
          stroke('M6 -14Q10 -45 10 -78','#e6f5bc',1.9);
        });
    });
  },.72);
  layer('armL',64,160,[18,136,94,202],()=>{
    wash('M70 152Q40 164 30 138Q25 124 20 134Q12 148 28 162Q46 178 78 175',
      grad(30,136,54,176,'#a9cd6e','#6f9f3c','#3f6a23'),edge,1.7,()=>{
        stroke('M24 133L25 139 M20 136L21 141 M38 166L48 168',edge,.96);
      });
  },.8);
  layer('armR',136,158,[122,124,190,200],()=>{
    wash('M134 150Q164 148 174 174Q180 190 168 187Q164 187 160 180Q154 164 132 166',
      grad(150,144,166,186,'#a9cd6e','#6f9f3c','#3f6a23'),edge,1.75,()=>{
        stroke('M168 185L168 180 M174 184L173 179 M162 154L158 162',edge,1);
      });
  },.72);
  fixed([44,118,156,238],()=>{
    const body='M100 122C132 118 152 146 152 180C152 208 132 228 100 228C68 228 48 208 48 180C48 146 68 122 100 122Z';
    wash(body,grad(64,124,140,224,'#e2f1b8','#a9cc6a','#6b9c3c','#3f6a23'),edge,1.95);
    c.save();c.clip(path(body));
    for(const dx of [-26,0,26])
      stroke('M'+(100+dx)+' 126Q'+(100+dx*.6)+' 176 '+(100+dx*.4)+' 226','#3f6a2380',1.4);
    stroke('M64 150Q78 134 96 128','#f2fad0',2.2);
    spots([[74,168,1.6,1],[126,174,1.4,1],[100,146,1.8,1.2]],'#35602099',null);
    c.restore();
    // The pale band that ties the bunch together.
    wash('M58 186Q100 176 144 186L142 212Q100 222 60 212Z',grad(60,182,140,216,'#eef7cd','#cfe08c'),edge,1.7);
    stroke('M66 196Q100 187 138 196','#f6fbd8',2.2);
    scratch(84,206,5,3,.6,-2,-7,'#3f6a23',.8);
  });
  face(100,160,40,'happy','smile','#23471a',-.03,'lift');
}
// Drumstick: a tall slender pod under a nodding crown of soft green leaves.
function drumstick(){
  character('Drumstick',1.04,21,100,246,1);
  const edge='#2b4f14';
  foot(86,216,-1,.24,'#8fc058',edge,1.04,.82);
  foot(114,216,1,-.2,'#8fc058',edge,1.04,.82);
  layer('leafL',100,74,[34,6,156,120],()=>{
    const stem='M100 82Q72 58 54 48';
    stroke(stem,edge,5);stroke(stem,'#8fba3e',2.7);
    leaf(56,50,42,22,-1.16,2,.34);
    leaf(86,72,36,19,.5,0,.2);
  },.86);
  layer('armL',62,160,[18,138,94,202],()=>{
    wash('M68 152Q38 164 28 138Q23 124 18 134Q10 148 26 162Q44 178 76 175',
      grad(28,136,52,176,'#b4d873','#86b24a','#4f7a2a'),edge,1.72,()=>{
        stroke('M22 133L23 139 M18 136L19 141 M36 166L46 168',edge,.96);
      });
  },.8);
  layer('armR',138,158,[124,126,190,198],()=>{
    wash('M134 150Q164 147 174 173Q180 189 168 186Q164 186 160 179Q154 163 132 167',
      grad(150,144,166,186,'#b4d873','#86b24a','#4f7a2a'),edge,1.75,()=>{
        stroke('M168 184L168 179 M174 183L173 178 M162 154L158 162',edge,1);
      });
  },.72);
  fixed([62,76,138,238],()=>{
    const body='M100 82C116 82 124 106 124 142C124 186 120 220 110 232C105 238 95 238 90 232C80 220 76 186 76 142C76 106 84 82 100 82Z';
    wash(body,grad(78,84,124,234,'#e0ee9e','#a4c85a','#6f9c3c','#3f6a22'),edge,1.95);
    c.save();c.clip(path(body));
    for(const dx of [-12,0,12])
      stroke('M'+(100+dx*.7)+' 88Q'+(100+dx)+' 150 '+(100+dx*.5)+' 232',dx?'#3f6a2380':'#e2f39c88',dx?3:5);
    stroke('M86 110Q84 144 88 170','#f2fad0',2.4);
    spots([[88,140,1.5,1],[112,178,1.4,1],[96,206,1.6,1]],'#35602099',null);
    scratch(112,206,5,1.4,-3,-1,-7,'#3f6a23',.8);
    c.restore();
    // The pale tip where the pod met its stalk.
    wash('M84 90Q100 78 116 90Q114 102 100 100Q86 102 84 90Z',grad(88,80,114,102,'#a9cd4e','#5b8a2f'),edge,1.5);
  });
  face(100,154,34,'happy','smile','#2b4f14',-.03,'lift');
}
// Green chilli: a slim curved green fruit with a leafy cap on its shoulder.
function chilli(){
  character('Chilli',1.12,22,100,246,1);
  const edge='#1f4710';
  foot(88,218,-1,.24,'#8ec552',edge,1.02,.8);
  foot(112,218,1,-.2,'#8ec552',edge,1.02,.8);
  layer('leafL',100,96,[46,24,158,140],()=>{
    const d='M102 98Q74 74 50 64';
    stroke(d,edge,5);stroke(d,'#8fba3e',2.6);
    leaf(54,66,42,21,-1.06,2,.3);
    leaf(86,82,36,18,.5,0,.18);
  },.84);
  layer('armL',62,160,[18,138,94,202],()=>{
    wash('M68 152Q38 164 28 138Q23 124 18 134Q10 148 26 162Q44 178 76 175',
      grad(28,136,52,176,'#a4d86c','#6db244','#3f7a2a'),edge,1.72,()=>{
        stroke('M22 133L23 139 M18 136L19 141 M36 166L46 168',edge,.96);
      });
  },.8);
  layer('armR',138,158,[124,126,190,198],()=>{
    wash('M134 150Q164 147 174 173Q180 189 168 186Q164 186 160 179Q154 163 132 167',
      grad(150,144,166,186,'#a4d86c','#6db244','#3f7a2a'),edge,1.75,()=>{
        stroke('M168 184L168 179 M174 183L173 178 M162 154L158 162',edge,1);
      });
  },.72);
  fixed([58,94,142,238],()=>{
    const body='M100 100C118 104 128 136 128 170C128 204 116 230 100 234C84 230 70 206 70 172C70 138 82 104 100 100Z';
    wash(body,grad(74,100,126,232,'#d6ef8e','#a4d05a','#62a830','#2f6317'),edge,1.95);
    c.save();c.clip(path(body));
    for(const dx of [-14,0,14])
      stroke('M'+(100+dx*.6)+' 104Q'+(100+dx)+' 166 '+(100+dx*.4)+' 232',dx?'#2f631780':'#e6f7a2aa',dx?2.8:4.6);
    stroke('M84 118Q80 150 84 178','#f2fad0',2.2);
    spots([[90,152,1.4,1],[114,186,1.4,1],[98,210,1.5,1.1]],'#2f631799',null);
    c.restore();
    // The little green stalk that joins the fruit to its branch.
    wash('M94 98Q100 78 112 70Q116 80 108 94Z',grad(96,72,112,96,'#9cc94e','#3f7a2a'),edge,1.6);
    stroke('M112 76Q126 66 130 78','#4d7a2a',2);
  });
  face(100,158,36,'happy','smile','#1f4710',-.03,'lift');
}
// Bitter gourd: a knobbly pale green gourd hanging on a leafy vine.
function bitterGourd(){
  character('Bitter Gourd',.98,23,100,246,1.02);
  const edge='#2b4d16';
  foot(86,216,-1,.24,'#9fc066',edge,1.04,.82);
  foot(114,216,1,-.2,'#9fc066',edge,1.04,.82);
  layer('leafL',100,86,[34,10,158,124],()=>{
    const stem='M100 92Q74 68 54 58';
    stroke(stem,edge,5);stroke(stem,'#8fba3e',2.7);
    leaf(56,60,42,22,-1.12,2,.32);
    leaf(86,80,36,19,.5,0,.2);
  },.86);
  layer('armL',60,162,[16,140,94,204],()=>{
    wash('M68 154Q36 166 26 138Q21 124 16 134Q8 148 24 162Q42 178 76 175',
      grad(26,136,50,178,'#b6d67a','#82b04c','#4d7e2c'),edge,1.74,()=>{
        stroke('M20 133L21 139 M16 136L17 141 M34 166L44 168',edge,.96);
      });
  },.8);
  layer('armR',140,160,[126,126,192,200],()=>{
    wash('M136 152Q166 148 176 174Q182 190 170 187Q166 187 162 180Q156 164 134 168',
      grad(152,146,168,188,'#b6d67a','#82b04c','#4d7e2c'),edge,1.76,()=>{
        stroke('M170 185L170 180 M176 184L175 179 M164 154L160 162',edge,1);
      });
  },.74);
  fixed([52,92,148,238],()=>{
    const body='M100 100C130 100 148 124 148 160C148 200 130 228 100 230C70 228 52 200 52 160C52 124 70 100 100 100Z';
    wash(body,grad(66,100,136,226,'#e6f2b8','#b6d67a','#7fa84a','#3f6a22'),edge,1.95);
    c.save();c.clip(path(body));
    // Rows of little bumps along the gourd's skin.
    for(let j=0;j<7;j++)for(const side of [-1,1]){
      const y=118+j*16;
      ellipse(100+side*(22+8*Math.sin(j*.8)),y,6.4,5.2,'#d3e79c','#4d7e2c',1.1,.3*side);
      ellipse(100+side*(22+8*Math.sin(j*.8))-1,y-1.4,2.6,1.8,'#f4fad8',null,0);
    }
    stroke('M74 132Q70 162 76 190','#f2fad0',2.3);
    spots([[110,146,1.6,1.4],[88,170,1.4,1.2],[114,192,1.5,1.2]],'#35602099',null);
    c.restore();
    // The pale stem that ties the gourd to its vine.
    wash('M94 100Q96 80 108 70Q114 80 108 98Z',grad(96,72,112,100,'#a4cc5a','#3f6a22'),edge,1.6);
    stroke('M110 74Q128 60 134 76','#4d7a2a',2.1);
  });
  face(100,160,38,'happy','smile','#2b4d16',-.03,'lift');
}
// New friends use the same freshly painted botanical portraits as the printed
// plates, with a small animated body, waving leaf-arms and their own face.
function paintedFriend(id,name,tempo){
  const colors={
    24:['#b8d86c','#75a33b','#3f702d','#2d5424'],25:['#b8d971','#72a746','#3a7134','#28542c'],
    26:['#a8cb6d','#5c9145','#35643a','#284f30'],27:['#c5d98a','#789a50','#41653a','#304d2f']
  }[id];
  const tone=colors[2],edge=colors[3],leafPalette=id===26?2:id===27?5:0;
  character(name,tempo,id,100,246,1);
  foot(84,216,-1,.24,colors[0],edge,1.04,.8);
  foot(116,216,1,-.22,colors[0],edge,1.04,.8);
  layer('leafL',91,92,[24,28,120,145],()=>leaf(81,103,38,20,-.68,leafPalette,.25),.83);
  layer('leafR',109,90,[80,24,177,144],()=>leaf(119,98,39,20,.63,leafPalette,.3),.8);
  layer('armL',63,162,[16,132,95,205],()=>{
    wash('M72 153Q42 165 29 140Q22 126 17 137Q11 151 27 166Q45 182 78 177',
      grad(28,136,54,180,colors[0],colors[1],tone),edge,1.75,()=>{
        stroke('M22 136L24 143M18 140L20 146M38 169Q52 176 64 174',edge,.95);
      });
  },.82);
  layer('armR',137,160,[119,128,190,204],()=>{
    wash('M132 153Q164 149 176 176Q183 193 170 190Q165 189 161 182Q154 165 130 170',
      grad(150,146,166,188,colors[0],colors[1],tone),edge,1.75,()=>{
        stroke('M170 188L170 183M176 187L175 182M160 159L157 166',edge,.95);
      });
  },.76);
  fixed([24,34,176,238],()=>c.drawImage(veggieArt.character(id),30,35,140,202));
  face(100,153,38,'happy',id===24||id===27?'smile':'laugh',tone,-.03,'lift');
}
function ridgeGourd(){paintedFriend(24,'Ridge Gourd',1.02)}
function snakeGourd(){paintedFriend(25,'Snake Gourd',1.04)}
function clusterBeans(){paintedFriend(26,'Cluster Beans',.96)}
function broadBeans(){paintedFriend(27,'Broad Beans',1)}
// The book order differs from the order of solos in the original garden.
const creators=[carrot,radish,broccoli,sweetPotato,leek,eggplant,fennel,roundRadish,tomato,onion,peas,corn,
 potato,cucumber,cabbage,cauliflower,pumpkin,beetroot,okra,gourd,
 spinach,drumstick,chilli,bitterGourd,ridgeGourd,snakeGourd,clusterBeans,broadBeans];
const cast=new Map(),g=canvas.getContext('2d');
const scenes=sketchScenes(g,{at,stroke,paint,grad,ellipse,wash,flower,clamp,ease,mix,hold,arch,settle});
const still=matchMedia('(prefers-reduced-motion: reduce)');
let time=0,start=-10,act=-1,index=0,idleStart=0,mouth,talker;
let notes=[],nextNote=0;
let speaking=false,paused=false,group=false,groupStart=-20,groupEnd=-20;
let last=0,raf=0,unit=1,drag=null,over=false,targetX=0,targetY=0,sway=0,velocity=0;
// The lesson determines accessories even while a solo or dance replaces the act.
let waiting=false,activeTopic=-1;
// Hold the incoming illustration at the opening pose until the page lands.
function show(i,opening=-1){
  activeTopic=opening;
  waiting=opening>=0&&!still.matches;
  index=i;
  actor=cast.get(i);
  if(!actor){
    seed=73421+i*139;
    creators[i]();
    for(const l of actor.layers)if(l.pea)l.pea.pea=true;
    // Keep nearby pages warm without retaining a whole set of full-size canvases.
    if(cast.size>=4)cast.delete(cast.keys().next().value);
  }else cast.delete(i);
  cast.set(i,actor);
  actor.hover=actor.focusX=actor.focusY=0;
  act=waiting?opening:-1;start=time;notes=[];idleStart=time-(i===0?.38:4);sway=velocity=0;
  tick(0);run();
}
function resize(){
  const dpr=clamp(devicePixelRatio,1.65,3);
  const w=Math.min(1550,Math.round(canvas.clientWidth*dpr));
  const h=Math.min(1650,Math.round(canvas.clientHeight*dpr));
  if(w!==canvas.width)canvas.width=w;
  if(h!==canvas.height)canvas.height=h;
  unit=Math.min(canvas.width/255,canvas.height/308);
  tick(0);
}
function tick(dt){
  if(!actor||!canvas.width||!canvas.height)return;
  if(waiting)dt=0;
  if(!still.matches||group||act===5)time+=dt;
  else if(speaking){time+=dt;start+=dt;idleStart+=dt}
  const lag=1-Math.exp(-dt*11);
  actor.hover=mix(actor.hover,over?1:0,lag);
  actor.focusX=mix(actor.focusX,targetX,lag);
  actor.focusY=mix(actor.focusY,targetY,lag);
  if(drag)sway=mix(sway,drag.amount,lag);
  else if(Math.abs(sway)+Math.abs(velocity)>.0002){
    const h=Math.min(dt,.045);
    velocity+=( -135*sway-12*velocity)*h;
    sway+=velocity*h;
  }else sway=velocity=0;
  c=g;mouth=talker=null;
  c.resetTransform();c.clearRect(0,0,canvas.width,canvas.height);
  c.setTransform(unit,0,0,unit,canvas.width/2,canvas.height*.91);
  c.lineCap=c.lineJoin='round';
  if(waiting)start=time;
  move(actor,time);
  drawStudy(act,index,time-start);
}
function frame(now){
  raf=0;
  tick(last?Math.min(.06,(now-last)/1000):0);last=now;
  while(nextNote<notes.length&&time-start>=notes[nextNote][0]){
    const [atTime,midi]=notes[nextNote++];
    if(!speaking&&!group&&time-start-atTime<.12)playNote(midi);
  }
  if(still.matches&&act===5&&time-start>3.1)act=-1;
  run();
}
function run(){
  if(waiting||paused||document.hidden||(still.matches&&!group&&act!==5&&!speaking&&!drag)){
    cancelAnimationFrame(raf);raf=last=0;return;
  }
  if(!raf)raf=requestAnimationFrame(frame);
}
function perform(id,silent=false,stillTime){
  waiting=false;
  if(id!==5)activeTopic=id;
  act=id;start=time;idleStart=time+scenes.duration(id)-6.95;
  notes=still.matches||silent?[]:scenes.sounds(id,index);nextNote=0;
  if(still.matches&&id!==5)start-=stillTime??([7.36,2.94,1.35,1,3.75][id]??1);
  tick(0);run();
}
// If the reader brings the same sheet back, resume the precise pose and
// the lesson clock we printed. No second entrance or repeated sound cues.
function bookmark(){
  if(waiting)return null;
  const saved={act,start,idleStart,notes,nextNote,activeTopic,sway,velocity};
  return ()=>{
    ({act,start,idleStart,notes,nextNote,activeTopic,sway,velocity}=saved);
    waiting=false;tick(0);run();
  };
}
function boogie(){canvas.dispatchEvent(new Event('boogie'))}
canvas.addEventListener('keydown',e=>{
  if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)boogie()}
});
canvas.addEventListener('pointerdown',e=>{
  if(drag||e.button!==0)return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,amount:0,moved:false};
  canvas.setPointerCapture(e.pointerId);run();
});
canvas.addEventListener('pointermove',e=>{
  const r=canvas.getBoundingClientRect();
  over=true;
  targetX=2*clamp((e.clientX-r.left)/r.width)-1;
  targetY=2*clamp((e.clientY-r.top)/r.height)-1;
  if(drag&&drag.id===e.pointerId){
    drag.amount=clamp((e.clientX-drag.x)*4/r.width,-1,1);
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6)drag.moved=true;
  }
});
function leave(){over=false;targetX=targetY=0}
canvas.addEventListener('pointerleave',leave);
function release(e){
  if(!drag||drag.id!==e.pointerId)return;
  const tap=e.type==='pointerup'&&!drag.moved;
  drag=null;leave();
  if(still.matches){sway=velocity=0;if(actor)actor.hover=actor.focusX=actor.focusY=0}
  if(tap)boogie();
  else {tick(0);run()}
}
for(const event of ['pointercancel','pointerup','lostpointercapture'])canvas.addEventListener(event,release);
new ResizeObserver(resize).observe(canvas);
document.addEventListener('visibilitychange',run);
still.addEventListener('change',()=>{
  if(act===0&&still.matches){waiting=false;start=time-7.36;notes=[];tick(0)}
  run();
});
return {show,perform,bookmark,resize,tick,engine:{gpu:false},
  dance(v){
    if(group===v)return;
    group=v;
    if(v){waiting=false;groupStart=time;act=-1;notes=[];idleStart=time}
    else groupEnd=still.matches?time-1:time;
    tick(0);run();
  },
  speak(v){speaking=v;tick(0);run()},
  // Start an action partway through, so a single kitchen step can be watched
  // on its own. Notes already past the entry point are dropped, never stacked.
  seek(id,offset=0){
   waiting=false;
   if(id!==5)activeTopic=id;
   act=id;start=time-Math.max(0,offset);
   idleStart=time+scenes.duration(id)-6.95;
   notes=still.matches?[]:scenes.sounds(id,index).filter(note=>note[0]>=offset);
   nextNote=0;
   tick(0);run();
  },
  pause(v){paused=v;run()}
};
}
