'use strict';

// Both pages use the same clock, including when a page is opened mid-dance.
// The last drawing is the printed botanical plate with its two part labels.
const growTime={length:7.65,finish:6.48,steps:[1.08,2.03,3.22,4.77,6.28,7.36]};

// The packet contains different seeds. A sweet potato is planted as a slip.
function plantStart(g,id,x,y,size,angle,face,blink){
  if(size<=.001)return;
  g.save();g.translate(x,y);g.rotate(angle);g.scale(size,size);
  g.lineJoin=g.lineCap='round';
  function path(d,fill,stroke,w){
    const p=new Path2D(d);
    if(fill){g.fillStyle=fill;g.fill(p)}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p)}
  }
  const slip=id===3,pea=id===10,corn=id===11,dark=[2,4,9].includes(id);
  if(slip){
    path('M-1 14Q6 -2 -3 -27M1 -5Q4 -18 16 -19',null,'#3e5421',5);
    path('M-1 14Q6 -2 -3 -27M1 -5Q4 -18 16 -19',null,'#9abe3a',2.6);
    path('M-2 -21C-22 -10 -28 -33 -27 -40Q-3 -42 -2 -21ZM11 -18Q13 -36 35 -30Q29 -7 11 -18Z','#80ad30','#41551d',1.8);
    path('M-2 -21L-20 -35M11 -18L28 -27',null,'#ebef80',1.4);
    if(face)g.translate(0,-6);
  }
  if(!slip||face){
    const d=slip?'M0 -15C-19 -35 -39 -4 0 25C39 -5 18 -35 0 -15Z':
      pea?'M20 -3C24 22 -15 30 -20 5C-26 -22 15 -30 20 -3Z':
      corn?'M-21 -13Q-19 -23 13 -19Q24 -18 19 -6L10 15Q1 25 -12 14Z':
      id===0||id===6?'M-25 6Q-23 -14 0 -17Q23 -18 25 0Q24 16 2 18Q-24 20 -25 6Z':
      'M-20 -5C-14 -21 14 -21 21 -9C29 11 1 26 -15 14Q-25 6 -20 -5Z';
    const grad=g.createLinearGradient(-5,-17,6,19);
    const colors=pea||slip?['#ecff83','#a6cd34','#67931b']:corn?['#fff792','#ffce34','#e69015']:
      dark?['#ad8872','#604531','#352628']:['#ffde94','#e5a95d','#a26028'];
    colors.forEach((c,j)=>grad.addColorStop(j*.5,c));
    const rim=slip||pea?'#3d581f':'#542e1c';
    if(!face)path(d,null,'#fff4b9',6.2);
    path(d,grad,rim,2.1);
    path(slip?'M-18 -10Q-14 -17 -8 -14':'M-15 -7Q-10 -13 -4 -13',null,'#fff9c0',2.3);
    if(!face){
      if(pea)path('M-4 11Q4 17 10 8',null,rim,1.8);
      else if(corn)path('M-5 12Q-6 -7 4 1Q8 8 3 16','#fff7a9','#ce8531',1.5);
      else path('M-15 7Q0 15 17 -7M-18 1Q1 5 14 -12',null,rim,1.6);
    }else{
      const ink=dark?'#fffae3':'#42271b';
      for(const s of [-1,1]){
        if(blink)path('M'+(s*10-3)+' 0q3 -5 6 0',null,ink,2.3);
        else{
          g.fillStyle=ink;g.beginPath();g.ellipse(s*10,-1,2.35,3.45,0,0,Math.PI*2);g.fill();
          g.fillStyle='#fff';g.beginPath();g.arc(s*10-.6,-2.5,.93,0,Math.PI*2);g.fill();
        }
      }
      path('M-4 4Q0 10 4 4',null,ink,1.95);
    }
  }
  g.restore();
}

function growingPlate(canvas,pointers){
  const pen=canvas.getContext('2d');
  const {sin,cos,PI,max,min,abs}=Math;
  const clamp=n=>min(1,max(0,n)),mix=(a,b,u)=>a+(b-a)*u;
  function ease(t,a,b){const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
  // Plant centres and soil levels in the finished watercolours. The later four
  // reuse the drawing that suits what they are: a root, a creeper, a head.
  const soil=[[176,151],[169,166],[168,174],[154,157],[171,174],[155,188],
    [170,185],[171,162],[172,209],[167,194],[155,205],[171,214],
    [171,196],[163,198],[168,200],[168,198],[168,200],[168,198],[166,196],[166,198],
    [171,186],[168,192],[166,188],[168,188],[166,201],[170,198],[169,176],[165,194]];
  // Which drawing each plant grows by, when it is not its own index.
  const twin=[0,1,2,3,4,5,6,7,8,9,10,11,0,10,7,2,8,7,5,10,4,10,5,10,8,5,2,10];
  const bark='#58341c',ink='#40501d',lime='#aad439';
  let g=pen,bed,bedId=-1;
  function path(d,fill,stroke,w=1){
    const p=typeof d==='string'?new Path2D(d):d;
    if(fill){g.fillStyle=fill;g.fill(p)}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p)}
    return p;
  }
  function oval(x,y,a,b,color,stroke,w=1,angle=0){
    const p=new Path2D();p.ellipse(x,y,a,b,angle,0,2*PI);path(p,color,stroke,w);
  }
  function at(x,y,a,sx,sy,fn){
    if(abs(sx)<.0001||abs(sy)<.0001)return;
    g.save();g.translate(x,y);g.rotate(a);g.scale(sx,sy);fn();g.restore();
  }
  function grad(x,y,u,v,...colors){
    const f=g.createLinearGradient(x,y,u,v);
    colors.forEach((c,j)=>f.addColorStop(j/(colors.length-1),c));
    return f;
  }
  function inkLine(d,rim,fill,w){
    path(d,null,rim,w+1.45);path(d,null,fill,w);
  }
  // Cache the speckled sky and earth once per spread. The same tiny stones
  // stay put even when the page changes size while the roots are branching.
  function landscape(i){
    if(i===bedId)return;
    bedId=i;
    bed=document.createElement('canvas');bed.width=1026;bed.height=912;
    g=bed.getContext('2d');g.scale(3,3);g.lineCap=g.lineJoin='round';
    g.fillStyle='#fff';g.fillRect(0,0,342,304);
    let seed=1487+735*i;
    function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
    const level=soil[i][1],height=293-level;
    g.translate(171,level);
    for(let j=0;j<1600;j++){
      const a=2*PI*rnd(),r=Math.sqrt(rnd()),x=116*r*cos(a),y=-level*(.4+.43*r*sin(a));
      const b=(.9+rnd()**2*16)*(1.24-.6*r);
      oval(x,y,b*1.3,b,['#49bdf511','#3e9fdc10','#82d6fa19','#f6ffff21'][j%4],null,1,a);
    }
    const dirt=new Path2D();
    dirt.moveTo(-124,0);
    for(let x=-124;x<=124;x+=4)dirt.lineTo(x,rnd()*5-2.5);
    for(let j=0;j<=100;j++){
      const a=j*PI/100;
      dirt.lineTo((119+rnd()*8)*cos(a),(height-rnd()*7)*sin(a)**.7);
    }
    dirt.closePath();
    path(dirt,grad(0,0,0,height,'#723913','#a75b28','#c48242','#dfaa68','#f6d59a'));
    for(let j=0;j<4200;j++){
      const x=248*rnd()-124,y=rnd()*height,u=y/height;
      if((x/123)**2+u**2.85>1.02)continue;
      const b=.52+7*rnd()**4;
      oval(x,y,b*1.36,b,['#82340f22','#9145202c','#ffdf9b41','#ffbb6629','#4e210d2b'][j%5],null,1,x);
    }
    for(let j=0;j<105;j++){
      const x=242*rnd()-121,y=height*.96*rnd();
      if((x/119)**2+(y/height)**2.35>.98)continue;
      const r=(1+rnd()**3*4.6)*(1-y/height*.68);
      oval(x+.5,y+1,r*1.25,r*.9,'#622a1666');
      oval(x,y,r*1.19,r*.86,j%4?'#ab6c38':'#c5965e','#743d25',.58,x);
      oval(x-.28*r,y-.41*r,r*.6,r*.26,'#ffdd99a8',null,1,-.41);
    }
    for(const [x,u,r] of [[-88,.33,9],[-59,.74,6],[91,.47,6],[81,.22,4]]){
      at(x,u*height,-.18,r/9,r/9,()=>{
        oval(0,4,10,3,'#4e301555');
        path('M-10 0Q-7 -7 2 -6Q9 -6 10 2Q8 7 -7 5Z',grad(0,-6,2,6,'#fff2cd','#b89e7e','#715b45'),bark,.9);
        path('M-6 -1Q-4 -4 1 -4',null,'#fff7d8',1.2);
      });
    }
    for(let j=0;j<200;j++){
      const x=rnd()*249-125,y=rnd()*4.5-2;
      if(abs(x+171-soil[i][0])<18)continue;
      const a=(rnd()-.5)*1.7,r=3+12*rnd()**2;
      at(x,y,a,r/12,r/12,()=>path('M-2 0Q-3 -7 -7 -12Q2 -8 2 0',j%2?'#a5b923':'#d5d33d','#657116',.83));
    }
    g=pen;
  }
  // Draw a progressively longer quadratic, never a detached root tip.
  function trace(x,y,a,b,X,Y,u,edge,fill,w){
    if(u<=0)return;
    const p=new Path2D();p.moveTo(x,y);
    const m=mix(x,a,u),n=mix(y,b,u);
    p.quadraticCurveTo(m,n,mix(m,mix(a,X,u),u),mix(n,mix(b,Y,u),u));
    path(p,null,edge,(w+1.24)*min(1,u*5));
    path(p,null,fill,w*min(1,u*5));
  }
  function roots(i,t,h){
    const tap=[0,1,7].includes(i),bulb=i===4||i===9;
    const end=h-7;
    const p=ease(t,1.25,2.97);
    const d=ease(t,2.03,2.73);
    const top=16*(1-d)+(bulb?ease(t,4,6)*h*.38:0);
    const deep=mix(top,end,p);
    if(p<=0)return;
    const tendril='#ffedbc',edge='#6c3115';
    const main='M0 '+top+' C-11 '+mix(top,deep,.35)+' 11 '+mix(top,deep,.57)+' -1 '+deep;
    inkLine(main,edge,'#ffe5aa',1.1+p*1.65);
    for(let j=0;j<6;j++)for(const side of [-1,1]){
      const r=ease(t,1.73+j*.17+(side+1)*.13,3.6+j*.36);
      const level=tap?h*(.06+j*.106):3+j*1.2;
      const y=top+level;
      if(!r||y>deep)continue;
      const spread=(tap?67-8*j:77-11*j)*side*(.9+.1*sin(j*14+i));
      const bottom=min(h-8,y+(end-y)*(.43+j*.092));
      const xx=side*spread*.61,yy=(bottom-y)*.36;
      at(0,y,0,side*r,r,()=>{
        const branch='M0 0Q'+xx+' 5 '+xx+' '+yy+'T'+abs(spread)+' '+(bottom-y);
        path(branch,null,edge,2.79);path(branch,null,tendril,1.78);
        for(const k of [1,-1])trace(xx,yy,xx-3+k*10,yy+6,xx+12*k,min(bottom-y,yy+19),ease(r,.36,1),edge,'#fce5ab',.9);
      });
    }
  }
  function shoot(t,i){
    const slip=i===3,grass=[4,9,11].includes(i);
    const u=ease(t,1.92,3.15),k=1-ease(t,3.75,4.72);
    if(!u||!k)return;
    g.save();g.globalAlpha=k;
    const tip=16-(slip?91:76)*u;
    trace(0,16,12,-11,0,-60,u,ink,'#a4c935',5);
    if(u>.98&&slip)inkLine('M0 -60Q0 -68 0 -75',ink,lime,4);
    if(grass){
      blade(0,4,-19,-78,ease(t,2.36,3.44),12);
    }else for(const s of [-1,1]){
      const open=ease(t,2.4+(s+1)*.14,3.36+(s+1)*.11);
      leaf(0,tip+2,s*(.14+open*.99),open*46,14,'simple');
    }
    g.restore();
  }
  function leaf(x,y,angle,len,w,type='broad',tone=0){
    if(len<.25)return;
    const cold=tone===1;
    at(x,y,angle,w/18*min(1,len/32),len/61,()=>{
      const edge=cold?'#23573d':ink;
      const fill=grad(-14,-53,13,-8,...(cold?['#87b774','#478855','#22603d']:tone===2?
        ['#d5ed4a','#96bf26','#547d1d']:['#c2da4c','#79a929','#436f13']));
      const shape=type==='heart'?'M0 0C-24 12 -24 -27 0 -61C24 -27 24 12 0 0Z':
        type==='simple'?'M0 0C-26 -23 -18 -60 0 -61C18 -62 27 -24 0 0Z':
        'M0 0Q-18 -8 -11 -18Q-24 -27 -14 -32Q-23 -46 -12 -46Q-11 -60 0 -61Q12 -58 12 -49Q20 -43 14 -33Q22 -24 12 -18Q13 -8 0 0Z';
      const mask=path(shape,fill,edge,1.22);
      g.save();g.clip(mask);
      path('M0 0L0 -62L-30 -65L-32 0','#e6fa7024');
      for(const s of [-1,1])for(let j=0;j<4;j++){
        path('M0 '+(-5-j*11)+'q'+(s*7)+' -3 '+s*(13-j*.7)+' -13',null,cold?'#d0e690':'#deeb78',1.15);
        path('M0 '+(-4-j*11)+'l'+(s*9)+' -7',null,'#415b2488',.7);
      }
      g.restore();
      path('M0 1Q1 -38 0 -59',null,cold?'#daedac':'#edfa9d',1.65);
    });
  }
  function blade(x,y,X,Y,u,w){
    if(!u)return;
    const side=X<x?-1:1,len=y-Y;
    at(x,y,0,side*u,u,()=>{
      const a=abs(X-x);
      const q=a>72?len*(len>116?1.35:1.65):len*.92;
      path('M0 0Q'+a*.44+' '+(-q)+' '+a+' '+(-len)+'Q'+(a*.46-w*.53)+' '+(-q-w)+' '+(-w/2)+' '+(-len*.55)+'L'+(-w/2)+' 0Z',
        grad(-6,0,a,-len,'#e6ed83','#69952a','#377432','#94b630'),ink,1.3);
      path('M-3 0Q'+(a*.36-2)+' '+(-q)+' '+a+' '+(-len),null,'#deea8199',1.8);
    });
  }
  function bloom(x,y,u,i){
    if(!u)return;
    at(x,y,u*.66,u,u,()=>{
      for(let j=0;j<5;j++)at(0,0,j*2*PI/5,1,1,()=>{
        path('M0 0Q-12 -5 0 -18Q12 -6 0 0',i===5?'#bb72e5':i===8?'#ffde37':'#fffdf1',i===5?'#6c367b':'#a5721a',1.1);
        path('M0 0L0 -12',null,'#fff8df9e',1.75);
      });
      oval(0,0,4.5,4.5,'#ffa715','#994009',1.1);
    });
  }
  function radish(i,u){
    const pink=i===7;
    at(0,-2*u,0,u*(pink?1.3:1),u*(pink?1.31:1),()=>{
      const color=pink?['#d52a59','#ffc7cc','#fffde3','#fff7ce','#edcb85']:
        ['#fc7a76','#ea2336','#b62635','#f7e2b6'];
      path('M-1 -2C-43 -7 -39 42 -9 49Q0 51 -1 64Q2 52 8 49C42 39 35 -5 -1 -2Z',
        grad(0,-4,0,51,...color),pink?'#9a513d':'#922e28',1.4);
      path('M-21 15Q-15 5 -7 7M-24 23L-23 20',null,'#fff2d9ad',3.6);
      for(let j=0;j<7;j++)path('M'+(j%2?-23:12)+' '+(11+5*j)+'l8 -1',null,'#9e4b3b88',1);
    });
  }
  function frill(x,y,a,len,n){
    if(len<1)return;
    at(x,y,a,len/92,len/92,()=>{
      inkLine('M0 0Q-9 -45 0 -90',ink,'#94b72a',2.6);
      for(let j=0;j<n;j++)for(const s of [-1,1]){
        const k=j/(n-1),w=(1.28-.59*k)*s;
        at(-4+3*k,-15-68*k,s*(1.09-.84*k),w,abs(w),()=>{
          for(let m=0;m<3;m++){
            const d='M0 '+(-m*8)+'l-6 -7M0 '+(-m*8-2)+'l6 -8';
            inkLine(d,ink,'#89b820',2);
          }
          inkLine('M0 0L0 -30',ink,'#b7d62c',2.4);
        });
      }
    });
  }
  function underground(i,t,u){
    if(i===0){
      const len=ease(t,3.28,6.17);
      at(0,-5*u,0,.16*len+.84*u,len,()=>{
        path('M0 0Q34 -2 18 51L0 147Q-6 109 -19 52Q-34 -2 0 0Z',
          grad(-23,3,23,0,'#b1460b','#ff8c15','#ffb32f','#fa7410','#b3460c'),'#8b3e10',1.47);
        for(let j=0;j<14;j++){
          const r=(1-j/14)*20;
          path('M'+(j%2?-r:r*.25)+' '+(7+j*9)+'q'+r*.35+' -3 '+r*.73+' -1',null,'#a8470c',1.38);
          path('M'+(-r*.63)+' '+(6+j*9)+'l'+r*.53+' -1',null,'#ffdf7b',2.16);
        }
      });
    }else if(i===1||i===7)radish(i,u);
    else if(i===3){
      for(const [j,x,y] of [[0,-53,116],[1,56,121],[2,94,73]]){
        const k=ease(t,3.35+j*.38,5.94+j*.16);
        at(0,0,-Math.atan2(x,y),k,Math.hypot(x,y)/128*k,()=>{
          inkLine('M0 -3Q-10 8 0 24',bark,'#ca6452',3.1);
          path('M0 14C-26 30 -23 69 -6 88Q3 105 -5 129Q4 114 7 105C36 48 12 26 0 14Z',
            grad(-17,0,19,0,'#b54035','#e88564',j===1?'#cd454a':'#c96139','#7b3026'),bark,1.45);
          path('M-10 37L0 35M4 60L15 58M-9 76L-1 74',null,'#842b23',1.4);
          path('M-7 31Q-14 41 -11 50',null,'#ffc081',3);
        });
      }
    }else if(i===9||i===6){
      const onion=i===9;
      at(0,onion?-15*u:-71*u,0,u,u,()=>{
        const edge=onion?'#9c5019':'#748333';
        path('M-9 -5Q-9 10 -31 28C-56 52 -35 81 0 81C40 81 52 45 31 28Q10 10 10 -5',
          grad(-39,19,36,0,...(onion?['#c66e2a','#ffce6c','#ffefae','#eda03c','#ab501c']:
            ['#b1c452','#fffccd','#fffff0','#f2f4c2','#bec881'])),edge,1.5);
        for(let j=-3;j<=3;j++){
          path('M'+j*2+' 0C'+j*2+' 25 '+j*24+' 47 '+j*2+' 80',null,edge,.92);
          path('M'+(j*9)+' 36l'+j*2+' 11',null,'#fff9db',1.9);
        }
      });
    }
  }
  function floret(t,u){
    for(let j=0;j<7;j++){
      const x=(j-3)*18,y=-81-48*u+3*(j-3)**2;
      const b=ease(t,4.03+.16*abs(j-3),5.84+.15*abs(j-3));
      if(!b)continue;
      inkLine('M0 -65L'+x*b+' '+y,ink,'#8fc24e',10*b);
      at(x*b,y,0,b,b,()=>{
        for(let k=0;k<10;k++){
          const X=14*cos(k*2.4),Y=13*sin(k*2.4);
          oval(X,Y,12,10,grad(X,Y-10,X,Y+8,'#b4d941','#437232','#245333'),'#325125',.82);
          for(let n=0;n<6;n++)oval(X+7*cos(n*2.3),Y+6*sin(n*2.3),2,1.78,'#a5c842','#335930',.74);
        }
      });
    }
  }
  function corn(t,u){
    inkLine('M0 1L0 '+(-179*u),ink,'#83ac31',11*u);
    for(let j=0;j<6;j++){
      const s=j%2?1:-1,b=ease(t,3.09+.21*j,4.42+.24*j);
      blade(0,-(21+21*j)*u,(119-3*j)*s,-(54+23*j)*u,b,31);
    }
    const tassel=ease(t,4.34,5.27);
    for(let j=-3;j<=3;j++)at(0,-168*u,j*.34,tassel,tassel,()=>{
      inkLine('M0 0L0 -31','#a76923','#ffce46',1.5);
      for(let n=0;n<5;n++)oval((n%2?2:-2),-14-4*n,1.3,4,'#fbc547','#976519',.63,n%2?.5:-.5);
    });
    for(const s of [-1,1]){
      const b=ease(t,s===1?4.84:4.6,6.27);
      at(0,-40,s*.48,b,b,()=>{
        oval(0,-40,15,39,'#ffc126','#84511e',1.35);
        for(let j=0;j<10;j++)for(let k=-2;k<=2;k++){
          if((j-5)**2*.042+k*k*.13>1.1)continue;
          oval(k*5.4,-15-6*j,2.6,3.6,grad(0,-15-6*j,5,-9-6*j,'#fff589','#eda10c'),'#a36311',.57);
        }
        for(const a of [-1,1])blade(0,0,a*18,-63,1,14);
        for(let n=-2;n<=2;n++)path('M0 -72q'+(n*2)+' -14 '+7*n+' -17',null,'#c98816',1.25);
      });
    }
  }
  function fruit(i,x,y,b,j,t){
    if(!b)return;
    at(x,y,(i===5?-.2:i===10?-.16:0)+.08*sin(t*6-j)*(1-b),b,b,()=>{
      if(i===5){
        path('M0 0C-19 7 -44 96 -1 98C38 96 28 33 0 0',
          grad(-27,45,28,39,'#301444','#9253b5','#522872','#301438'),'#301a37',1.7);
        path('M-9 24Q-16 39 -15 49',null,'#fff5ffae',4.6);
      }else if(i===8){
        const color=ease(t,5.15+j*.21,6.01+j*.16);
        const skin='rgb('+Math.round(119+128*color)+','+Math.round(160-121*color)+',24)';
        oval(0,24,31,26,grad(-17,6,18,46,color>.5?'#ffbd45':'#edee77',skin,skin,color>.5?'#a12315':'#70872d'),'#84401c',1.48);
        path('M-20 15Q-18 9 -12 8M-8 7L-5 7',null,'#fff6bd',3.5);
      }else{
        path('M0 0C-22 12 -8 71 9 78C20 56 11 7 0 0Z',grad(-9,0,12,0,'#58811d','#bedb27','#6a971f'),ink,1.75);
        for(let k=0;k<5;k++)oval(-2+k*k*.55,15+k*12,6.8,6.8,grad(0,10+k*12,0,21+k*12,'#e3f75b','#78a52a'),'#6d921c',.72);
      }
      path('M0 -7L5 0L17 7L5 5L1 16L-5 4L-16 9L-5 -1Z','#7aab21',ink,1.25);
    });
  }
  function vine(i,t,u){
    const sweet=i===3,pea=i===10,egg=i===5,ht=(sweet?126:egg?162:181)*u;
    const end=sweet?18:0;
    inkLine('M0 0Q-8 '+(-ht*.5)+' '+end+' '+(-ht),ink,'#83a42a',6*u);
    for(let j=0;j<6;j++){
      const s=j%2?1:-1,b=ease(t,2.99+j*.21,4.18+.18*j);
      if(b<.01)continue;
      const h=ht*(.23+.095*j),X=s*(80-6*j)*b,Y=-h-27*b;
      const B=sweet?end*h/ht:0;
      inkLine('M'+B+' '+(-h)+' Q'+(X*.54)+' '+(Y-7)+' '+X+' '+Y,ink,'#8ca937',3*b);
      leaf(X,Y,s*(1.62+.26*sin(j*2)),b*(sweet?44:pea?41:55),sweet?20:18,sweet?'heart':pea?'simple':'broad',j%3===1?2:0);
      leaf(X*.73,Y+5,s*.53,b*(sweet?25:egg?36:43),15,sweet?'heart':pea?'simple':'broad');
      if(pea||sweet)at(X,Y,0,b*s,b,()=>{
        path('M0 0Q25 -34 40 -24C60 -10 66 -41 52 -38Q44 -36 51 -32',null,'#638424',1.85);
      });
    }
    leaf(end,-ht, .6, 15*u,9,"simple");
    const points=sweet?[]:egg?[[37,-112],[-25,-128],[74,-109]]:
      pea?[[37,-118],[66,-139],[90,-149]]:[[47,-136],[-28,-102],[25,-80]];
    points.forEach(([x,y],j)=>{
      const stem=ease(t,3.62+j*.13,4.36+j*.1);
      const b=egg&&j?0:ease(t,4.92+.17*j,5.92+.18*j);
      const f=ease(t,4.01+j*.13,4.46+j*.13)*(1-ease(b,0,.43));
      trace(0,y+28,x*.89,y-46,x,y,stem,ink,lime,3.3);
      bloom(x,y,f,i);fruit(i,x,y,b,j,t);
    });
  }
  function mature(i,t){
    const u=ease(t,2.93,4.92),b=ease(t,4.05,6.3);
    if(!u)return;
    if(i===11)return corn(t,u);
    if([3,5,8,10].includes(i))vine(i,t,u);
    else if(i===0||i===6){
      for(let j=-3;j<=3;j++){
        const a=ease(t,2.97+abs(j)*.24,4.92+abs(j)*.26);
        frill(j*2,i===6?-53*b:-3,a*j*.36,(i===6?108:110)*a,6);
      }
    }else if([1,2,7].includes(i)){
      if(i===2)inkLine('M0 0L0 '+(-81*u),ink,'#badc65',16*u);
      for(let j=-2;j<=2;j++){
        if(j===0&&i===2)continue;
        const a=ease(t,2.97+abs(j)*.26,4.9+abs(j)*.23);
        const len=(i===2?107:141)*a,angle=j*(i===2?.49:.53)*a;
        at(0,i===2?-28*u:-2,angle,1,1,()=>{
          inkLine('M0 0L0 '+(-len*.51),ink,'#b4ca41',5*a);
          leaf(0,-len*.4,0,len*.6,24,'broad',i===2?1:j%2?0:2);
        });
      }
      if(i===2)floret(t,b);
    }else{
      for(let j=-3;j<=3;j++){
        const a=ease(t,2.95+abs(j)*.22,4.7+abs(j)*.32);
        blade(0,8,j*(i===4?36:31),-(i===4?160:178)+abs(j)*17,a,i===4?31:10);
      }
      if(i===4)at(0,0,0,b,b,()=>{
        path('M-17 -80Q-5 -57 19 -82L17 44Q14 64 -2 62Q-19 62 -16 44Z',
          grad(0,-80,0,48,'#75a636','#deec89','#fffbd6','#fff8e0'),'#758025',1.4);
        for(let j=-2;j<=2;j++)path('M'+j*6+' -59v111',null,'#b9a96299',1);
      });
    }
    underground(i,t,b);
  }
  function callout(word,x,y,endX,endY,u){
    if(u<=0)return;
    g.save();g.globalAlpha=u;
    // English labels are shorter, so they are set a little larger.
    const size=lang==='ta'?23:27;
    const d='M'+endX+' '+endY+' Q'+(x-24)+' '+endY+' '+(x-11)+' '+(y+9);
    inkLine(d,'#fffbe6','#624a36',1.52);
    oval(endX,endY,3.7,3.7,'#654829','#fffaea',1.4);
    at(x,y,-.1,1,1,()=>{
      g.font=size+'px Patrick, "Thambi Text", sans-serif';g.textAlign='center';
      g.lineWidth=5;g.strokeStyle='#fffdf2';g.strokeText(word,0,0,104);
      g.fillStyle='#563d26';g.fillText(word,0,0,104);
    });g.restore();
  }
  function draw(i,t){
    const v=twin[i]??i;
    const blend=ease(t,growTime.finish,7.18);
    canvas.style.opacity=String(1-blend);
    pointers.style.opacity=String(ease(t,6.88,7.44));
    if(blend===1)return;
    landscape(v);
    const [x,y]=soil[v],h=293-y,slip=v===3;
    g.save();g.drawImage(bed,0,0,canvas.width,canvas.height);
    g.scale(canvas.width/342,canvas.height/304);g.lineJoin=g.lineCap='round';
    g.translate(x,y);
    const drop=ease(t,.13,1.03),seedY=mix(-y+42,slip?1:16,drop);
    roots(v,t,h);
    shoot(t,v);
    plantStart(g,i,(1-drop)*(-28+9*sin(t*6)),seedY,
      ease(t,.12,.38)*(1-ease(t,slip?2.27:2.4,3.23))*(slip?.97:.97-.4*drop),
      -.23*(1-drop)+.3*sin(t*7)*(1-drop),false);
    mature(v,t);
    // A single hand-lettered pointer follows the part currently developing.
    const show=(a,b)=>ease(t,a,a+.22)*(1-ease(t,b,b+.21));
    callout(slip?say().cutting:say().seed,293-x,57-y,slip?17:14,slip?-18:14,show(.99,1.77));
    callout(say().root,287-x,255-y,1,19+(h-30)*ease(t,1.25,2.97),show(1.86,2.77));
    callout(slip?say().shoot:say().sprout,282-x,53-y,1,14-70*ease(t,1.92,3.15),show(2.78,3.61));
    if([5,8,10].includes(v))callout(say().flower,289-x,31-y,v===8?47:37,v===8?-136:v===10?-118:-112,show(4.34,4.98));
    g.restore();
  }
  return draw;
}
